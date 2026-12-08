import pytest

from app.core.exceptions import InvalidImageError
from app.schemas.analysis_request import IntakeForm
from app.services.analysis_pipeline import (
    EXPERT_ERROR,
    MODEL_ERROR,
    run_pipeline,
)
from tests.fakes.photos import make_photo
from tests.fakes.predictor import FakePredictor

ALARM = IntakeForm(rapid_change="yes", bleeding="no", itching="yes", pain="no")
CALM = IntakeForm(rapid_change="no", bleeding="no", itching="no", pain="no")


def test_completed_outcome_carries_the_expert_result_and_model_output() -> None:
    outcome = run_pipeline(make_photo(), ALARM, FakePredictor())
    assert outcome.failure_code is None
    assert outcome.expert_result is not None
    # V1's demo case (mel 0.62, nv 0.27, bkl 0.11 with rapid change).
    assert outcome.expert_result.risk_level == "clinician_review"
    assert outcome.expert_result.rule_set_version == "cf-rules-v1"
    assert outcome.model_output.model_version == "fake-model"


def test_not_sure_counts_like_no_for_the_cf_result() -> None:
    unsure = IntakeForm(rapid_change="not_sure", bleeding="no", itching="no", pain="no")
    a = run_pipeline(make_photo(), unsure, FakePredictor()).expert_result
    b = run_pipeline(make_photo(), CALM, FakePredictor()).expert_result
    assert a.risk_level == b.risk_level
    assert a.facts == b.facts


def test_model_failure_is_a_failed_outcome_never_a_result() -> None:
    outcome = run_pipeline(make_photo(), ALARM, FakePredictor(error=RuntimeError()))
    assert outcome.failure_code == MODEL_ERROR
    assert outcome.expert_result is None
    assert outcome.model_output is None


def test_output_the_expert_system_refuses_is_a_failed_outcome() -> None:
    bad = FakePredictor(probabilities=(1.5, 0, 0, 0, 0, 0, 0))
    outcome = run_pipeline(make_photo(), ALARM, bad)
    assert outcome.failure_code == EXPERT_ERROR
    assert outcome.expert_result is None


def test_undecodable_photo_is_a_client_error_and_the_model_never_runs() -> None:
    predictor = FakePredictor()
    truncated = make_photo()[:200]
    with pytest.raises(InvalidImageError):
        run_pipeline(truncated, ALARM, predictor)
    assert predictor.calls == 0
