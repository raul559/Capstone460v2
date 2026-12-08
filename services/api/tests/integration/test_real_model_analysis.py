"""Milestone 3 definition of done: a real photo and intake go through the whole
backend (upload checks, preproc-v1, the pinned resnet50-v4 model, cf-rules-v1,
saving) and come back as a typed analysis.

Skips unless TensorFlow and the checksum-verified model are installed
(DEVELOPMENT.md, "To run real analyses"). The HTTP test also needs
DATABASE_URL; its rows are rolled back. Storage is the in-memory fake.
"""

import importlib.util
import json
import math
import uuid
from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.api.dependencies import (
    get_current_user,
    get_image_storage,
    get_predictor,
    get_session,
)
from app.core.config import get_settings
from app.main import app
from app.schemas.analysis import AnalysisDetail
from app.schemas.analysis_request import IntakeForm
from app.services.analysis_pipeline import run_pipeline
from intelligence.ml import Predictor, load_manifest, load_predictor
from tests.fakes.image_storage import FakeImageStorage
from tests.integration.conftest import insert_user

REPO_ROOT = Path(__file__).resolve().parents[4]
TEST_IMAGES = REPO_ROOT / "legacy" / "v1-flask" / "tests" / "test_images"
V1_REFERENCE = REPO_ROOT / "tests" / "regression" / "ml" / "fixtures"
IMAGE = "Mild_Mel.jpg"
V1_TOLERANCE = 1e-5

pytestmark = pytest.mark.skipif(
    importlib.util.find_spec("tensorflow") is None
    or not load_manifest().artifact_path.exists(),
    reason="TensorFlow or the pinned model is not installed",
)

SYMPTOMS = {"rapid_change": "yes", "bleeding": "no", "itching": "no", "pain": "no"}


@pytest.fixture(scope="module")
def predictor() -> Predictor:
    # Verifies the checksum and loads once for the module (a few seconds).
    return load_predictor()


def v1_probabilities(file_name: str) -> list[float]:
    reference = json.loads((V1_REFERENCE / "v1_model_reference.json").read_text())
    images = reference["images"]
    return next(i["probabilities"] for i in images if i["file"] == file_name)


def test_pipeline_with_the_real_model_matches_v1(predictor: Predictor) -> None:
    outcome = run_pipeline(
        (TEST_IMAGES / IMAGE).read_bytes(), IntakeForm(**SYMPTOMS), predictor
    )
    assert outcome.failure_code is None
    assert outcome.expert_result is not None
    assert outcome.model_output is not None
    assert outcome.model_output.model_version == "resnet50-v4"
    for actual, expected in zip(
        outcome.model_output.probabilities, v1_probabilities(IMAGE), strict=True
    ):
        assert math.isclose(actual, expected, abs_tol=V1_TOLERANCE)


@pytest.fixture
def client(session: Session, predictor: Predictor) -> Iterator[TestClient]:
    user = insert_user(session)
    storage = FakeImageStorage()
    app.dependency_overrides[get_current_user] = lambda: user
    app.dependency_overrides[get_session] = lambda: session
    app.dependency_overrides[get_image_storage] = lambda: storage
    app.dependency_overrides[get_predictor] = lambda: predictor
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.mark.skipif(
    get_settings().database_url is None, reason="DATABASE_URL is not configured"
)
def test_upload_returns_a_traceable_result_from_the_real_model(
    client: TestClient,
) -> None:
    response = client.post(
        "/api/v2/analyses",
        data=SYMPTOMS,
        files={"image": (IMAGE, (TEST_IMAGES / IMAGE).read_bytes(), "image/jpeg")},
        headers={"Idempotency-Key": str(uuid.uuid4())},
    )
    assert response.status_code == 201
    result = AnalysisDetail.model_validate(response.json())
    assert result.status == "completed"
    assert result.risk_level is not None
    assert result.failure_code is None
    assert (result.model_version, result.rule_set_version) == (
        "resnet50-v4",
        "cf-rules-v1",
    )
    assert result.preprocessing_version == "preproc-v1"
    assert len(result.predictions) == 7  # the seven lesion classes
