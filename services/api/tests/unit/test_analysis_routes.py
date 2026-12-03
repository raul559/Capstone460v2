"""GET /api/v2/analyses/{id}: contract, sign-in, and the shape of "not found"."""

import uuid
from collections.abc import Iterator
from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from app.api.dependencies import get_token_verifier
from app.db.session import get_session
from app.main import app
from app.repositories import analysis_repository
from app.repositories.analysis_repository import AnalysisRow, PredictionRow
from app.services import user_service
from tests.token_helpers import make_token, make_verifier

USER = SimpleNamespace(id=uuid.UUID("11111111-1111-4111-8111-111111111111"))
ANALYSIS_ID = uuid.UUID("22222222-2222-4222-8222-222222222222")
COMPLETED = AnalysisRow(
    id=ANALYSIS_ID,
    status="completed",
    created_at=datetime(2026, 12, 3, 18, 0, tzinfo=UTC),
    completed_at=datetime(2026, 12, 3, 18, 0, 5, tzinfo=UTC),
    risk_level="clinician_review",
    failure_code=None,
    model_version="resnet50-v1",
    rule_set_version="cf-rules-v1",
    preprocessing_version="pre-v1",
)


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setattr(user_service, "resolve_user", MagicMock(return_value=USER))
    app.dependency_overrides[get_token_verifier] = make_verifier
    app.dependency_overrides[get_session] = lambda: iter([MagicMock()])
    yield TestClient(app)
    app.dependency_overrides.clear()


def auth() -> dict[str, str]:
    return {"Authorization": f"Bearer {make_token()}"}


def test_requires_sign_in(client: TestClient) -> None:
    assert client.get(f"/api/v2/analyses/{ANALYSIS_ID}").status_code == 401


def test_rejects_an_id_that_is_not_a_uuid_before_any_database_work(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    lookup = MagicMock()
    monkeypatch.setattr(analysis_repository, "get_owned_analysis", lookup)

    response = client.get("/api/v2/analyses/1 or 1=1", headers=auth())

    assert response.status_code == 422
    lookup.assert_not_called()


def test_looks_up_with_the_verified_user_and_returns_the_contract(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    lookup = MagicMock(return_value=COMPLETED)
    monkeypatch.setattr(analysis_repository, "get_owned_analysis", lookup)
    monkeypatch.setattr(
        analysis_repository,
        "list_predictions",
        MagicMock(
            return_value=[PredictionRow("mel", 1, 0.61), PredictionRow("nv", 2, 0.3)]
        ),
    )

    response = client.get(f"/api/v2/analyses/{ANALYSIS_ID}", headers=auth())

    assert response.status_code == 200
    _, user_id, analysis_id = lookup.call_args.args
    assert (user_id, analysis_id) == (USER.id, ANALYSIS_ID)
    body = response.json()
    assert body["risk_level"] == "clinician_review"
    assert [p["label"] for p in body["predictions"]] == ["mel", "nv"]
    # Storage internals never cross the API boundary.
    assert (
        not {"user_id", "image_object_key", "image_sha256", "idempotency_key"}
        & body.keys()
    )


def test_not_found_is_a_structured_404(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(
        analysis_repository, "get_owned_analysis", MagicMock(return_value=None)
    )

    response = client.get(f"/api/v2/analyses/{ANALYSIS_ID}", headers=auth())

    assert response.status_code == 404
    assert response.json() == {
        "error": {
            "code": "analysis_not_found",
            "message": "That analysis was not found.",
        }
    }
