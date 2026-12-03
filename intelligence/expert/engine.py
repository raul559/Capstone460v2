"""The expert system's single entry point: evidence -> rules -> risk level."""

from collections.abc import Mapping, Sequence

from intelligence.expert.evaluator import evaluate_rules
from intelligence.expert.evidence import evidence_from_intake, evidence_from_predictions
from intelligence.expert.rules import (
    CF_RULES_V1,
    CLINICIAN_REVIEW_THRESHOLD,
    HIGH,
    LOW,
    MODERATE,
    REVIEW,
    RULE_SET_VERSION,
)
from intelligence.expert.types import ExpertResult, IntakeAnswers, Prediction, RiskLevel


def evaluate(predictions: Sequence[Prediction], answers: IntakeAnswers) -> ExpertResult:
    """Deterministic risk level for one analysis.

    Raises NoPredictionsError when there are no predictions: the caller must
    mark the analysis failed, never low risk (ADR 0005, KI-3).
    """
    evidence = {
        **evidence_from_predictions(predictions),
        **evidence_from_intake(answers),
    }
    facts, trace = evaluate_rules(evidence, CF_RULES_V1)
    return ExpertResult(
        risk_level=select_risk_level(facts),
        facts=facts,
        trace=trace,
        rule_set_version=RULE_SET_VERSION,
    )


def select_risk_level(facts: Mapping[str, float]) -> RiskLevel:
    """V1's selector, unchanged in cf-rules-v1.

    Known limits kept on purpose (ADR 0005): high is compared with moderate but
    never with low (KI-1), and ties fall to the lower risk (KI-5).
    """
    if facts.get(REVIEW, 0.0) > CLINICIAN_REVIEW_THRESHOLD:
        return "clinician_review"
    if facts.get(HIGH, 0.0) > facts.get(MODERATE, 0.0):
        return "high_risk"
    if facts.get(MODERATE, 0.0) > facts.get(LOW, 0.0):
        return "moderate_risk"
    return "low_risk"
