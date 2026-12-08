"""The context the assistant is given: built from the saved result, never re-judged."""

import uuid
from datetime import UTC, datetime

from app.schemas.analysis import AnalysisDetail, Prediction
from app.services.assistant_prompt import (
    PROMPT_VERSION,
    SYSTEM_RULES,
    describe_analysis,
    describe_condition,
    system_instruction,
)

COMPLETED = AnalysisDetail(
    id=uuid.uuid4(),
    status="completed",
    created_at=datetime(2026, 12, 8, tzinfo=UTC),
    completed_at=datetime(2026, 12, 8, tzinfo=UTC),
    risk_level="clinician_review",
    failure_code=None,
    model_version="resnet50-v4",
    rule_set_version="cf-rules-v1",
    preprocessing_version="preproc-v1",
    predictions=[
        Prediction(label="bkl", rank=3, probability=0.04),
        Prediction(label="mel", rank=1, probability=0.82),
        Prediction(label="vasc", rank=4, probability=0.01),
        Prediction(label="nv", rank=2, probability=0.10),
    ],
)


def test_a_completed_result_gives_its_risk_and_top_three_matches_in_rank_order() -> (
    None
):
    context = describe_analysis(COMPLETED)

    assert "Clinician review recommended" in context
    assert "cf-rules-v1" in context
    assert "resnet50-v4" in context
    assert (
        "Melanoma 82.0%; Melanocytic nevus (common mole) 10.0%; Benign keratosis"
        in context
    )
    assert "Vascular lesion" not in context  # only the top three
    assert "not a diagnosis" in context


def test_a_failed_analysis_gives_no_finding_or_risk_to_interpret() -> None:
    failed = COMPLETED.model_copy(
        update={
            "status": "failed",
            "risk_level": None,
            "failure_code": "x",
            "predictions": [],
        }
    )

    context = describe_analysis(failed)

    assert "did NOT produce a result" in context
    assert "Clinician review" not in context
    assert "Melanoma" not in context


def test_a_condition_never_implies_the_user_has_it() -> None:
    context = describe_condition("bcc")

    assert "Basal cell carcinoma" in context
    assert "do not imply the user has it" in context


def test_rules_make_the_server_context_final_and_forbid_diagnosis() -> None:
    assert "is final" in SYSTEM_RULES
    assert "Never change, raise, lower, re-estimate, or contradict" in SYSTEM_RULES
    assert "Never diagnose" in SYSTEM_RULES
    assert system_instruction("CTX").endswith("CONTEXT (from the SkinAI server):\nCTX")
    assert PROMPT_VERSION == "assistant-v1"
