"""HTTP contract of POST /api/v2/analyses; the use case itself is stubbed."""

import uuid
from collections.abc import Iterator
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from app.api.dependencies import (
    get_current_user,
    get_image_storage,
    get_predictor,
)
from app.db.session import get_session
from app.main import app
from app.schemas.analysis import AnalysisDetail
from app.services import analysis_creation
from tests.fakes.image_storage import FakeImageStorage
from tests.fakes.photos import make_photo
from tests.fakes.predictor import FakePredictor

USER = SimpleNamespace(id=uuid.UUID("11111111-1111-4111-8111-111111111111"))
SYMPTOMS = {"rapid_change": "yes", "bleeding": "no", "itching": "no", "pain": "no"}
KEY = str(uuid.uuid4())


def detail() -> AnalysisDetail:
    return AnalysisDetail(
        id=uuid.uuid4(), status="failed", created_at="2026-12-03T12:00:00Z",
        completed_at=None, risk_level=None, failure_code="model_error",
        model_version="fake-model", rule_set_version="cf-rules-v1",
        preprocessing_version="preproc-v1", predictions=[],
    )  # fmt: skip


@pytest.fixture
def create(monkeypatch: pytest.MonkeyPatch) -> MagicMock:
    stub = MagicMock(return_value=(detail(), True))
    monkeypatch.setattr(analysis_creation, "create_analysis", stub)
    return stub


# Overrides are functions, not the fake classes: FastAPI would read a class's
# constructor arguments as request parameters.
def fake_session() -> MagicMock:
    return MagicMock()


def fake_storage() -> FakeImageStorage:
    return FakeImageStorage()


def fake_predictor() -> FakePredictor:
    return FakePredictor()


@pytest.fixture
def client(create: MagicMock) -> Iterator[TestClient]:
    app.dependency_overrides[get_current_user] = lambda: USER
    app.dependency_overrides[get_session] = fake_session
    app.dependency_overrides[get_image_storage] = fake_storage
    app.dependency_overrides[get_predictor] = fake_predictor
    yield TestClient(app)
    app.dependency_overrides.clear()


def post(client: TestClient, data: dict | None = None, headers: dict | None = None):
    return client.post(
        "/api/v2/analyses",
        data=SYMPTOMS if data is None else data,
        files={"image": ("spot.jpg", make_photo(), "image/jpeg")},
        headers={"Idempotency-Key": KEY} if headers is None else headers,
    )


def test_new_analysis_is_201_and_passes_bytes_intake_and_key(
    client: TestClient, create: MagicMock
) -> None:
    response = post(client)
    assert response.status_code == 201
    assert response.headers["Cache-Control"] == "no-store"
    submission = create.call_args.args[2]
    assert submission.image_bytes == make_photo()
    assert submission.intake.rapid_change == "yes"
    assert str(submission.idempotency_key) == KEY


def test_repeated_submission_is_200(client: TestClient, create: MagicMock) -> None:
    create.return_value = (detail(), False)
    assert post(client).status_code == 200


def test_missing_symptom_is_a_structured_422(client: TestClient, create) -> None:
    response = post(client, data={k: v for k, v in SYMPTOMS.items() if k != "pain"})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"
    assert "pain" in response.json()["error"]["message"]
    create.assert_not_called()


def test_unknown_form_field_is_dropped(client: TestClient, create) -> None:
    response = post(client, data={**SYMPTOMS, "notes": "free text"})
    assert response.status_code == 201
    assert "notes" not in create.call_args.args[2].intake.model_dump()


@pytest.mark.parametrize("headers", [{}, {"Idempotency-Key": "not-a-uuid"}])
def test_idempotency_key_is_required(client: TestClient, create, headers) -> None:
    assert post(client, headers=headers).status_code == 422
    create.assert_not_called()


def test_no_model_loaded_is_503_model_unavailable(client: TestClient, create) -> None:
    del app.dependency_overrides[get_predictor]
    response = post(client)
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "model_unavailable"
    create.assert_not_called()


def test_upload_needs_sign_in(create: MagicMock) -> None:
    response = TestClient(app).post(
        "/api/v2/analyses",
        data=SYMPTOMS,
        files={"image": ("spot.jpg", make_photo(), "image/jpeg")},
        headers={"Idempotency-Key": KEY},
    )
    assert response.status_code in {401, 503}  # 503 when auth is not configured
    create.assert_not_called()
