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
from app.services import data_inventory_service, user_service
from app.services.privacy_notice import NOTICE_VERSION, PURGE_WITHIN_DAYS
from tests.token_helpers import make_token, make_verifier

USER = SimpleNamespace(
    id=uuid.UUID("11111111-1111-4111-8111-111111111111"),
    role="patient",
    created_at=datetime(2026, 12, 3, tzinfo=UTC),
)


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setattr(user_service, "resolve_user", MagicMock(return_value=USER))
    app.dependency_overrides[get_token_verifier] = make_verifier
    app.dependency_overrides[get_session] = lambda: iter([MagicMock()])
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_privacy_notice_is_public_and_versioned(client: TestClient) -> None:
    response = client.get("/api/v2/privacy")

    assert response.status_code == 200
    body = response.json()
    assert body["version"] == NOTICE_VERSION
    assert body["applies_to"] == "SkinAI V2"
    assert body["at_a_glance"]
    assert {section["id"] for section in body["sections"]} >= {
        "collect",
        "not_collected",
        "storage",
        "access",
        "ai",
        "keep_delete",
        "choices",
    }


def test_privacy_notice_keeps_its_core_promises(client: TestClient) -> None:
    text = str(client.get("/api/v2/privacy").json()).lower()

    assert "does not diagnose" in text
    assert "cannot change the result" in text
    assert f"within {PURGE_WITHIN_DAYS} days" in text


def test_my_data_requires_sign_in(client: TestClient) -> None:
    response = client.get("/api/v2/me/data")

    assert response.status_code == 401


def test_my_data_returns_counts_for_the_verified_user(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    get_my_data = MagicMock(wraps=data_inventory_service.get_my_data)
    monkeypatch.setattr(data_inventory_service, "get_my_data", get_my_data)
    monkeypatch.setattr(
        "app.repositories.user_repository.get_profile",
        MagicMock(return_value=SimpleNamespace(first_name="Ada", last_name=None)),
    )
    monkeypatch.setattr(
        "app.repositories.data_inventory_repository.count_analyses",
        MagicMock(
            return_value=SimpleNamespace(
                total=3, completed=2, photos_stored=2, questionnaires=1
            )
        ),
    )

    response = client.get(
        "/api/v2/me/data", headers={"Authorization": f"Bearer {make_token()}"}
    )

    assert response.status_code == 200
    body = response.json()
    assert body["profile"] == {"has_first_name": True, "has_last_name": False}
    assert body["analyses"] == {
        "total": 3,
        "completed": 2,
        "photos_stored": 2,
        "questionnaires": 1,
    }
    assert body["deleted_data_purged_within_days"] == PURGE_WITHIN_DAYS
    assert "Ada" not in response.text
    assert get_my_data.call_args.args[1] is USER
