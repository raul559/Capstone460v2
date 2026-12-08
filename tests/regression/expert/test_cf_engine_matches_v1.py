"""V2's engine (intelligence/expert, cf-rules-v1) against the V1 reference.

Every V1 case must match exactly, except the intentional changes in ADR 0005,
which are asserted explicitly below so a change of behavior is never silent.
"""

import json
import math
from dataclasses import asdict
from typing import Any

import pytest

from intelligence.expert import (
    RULE_SET_VERSION,
    ExpertInputError,
    IntakeAnswers,
    NoPredictionsError,
    Prediction,
    evaluate,
)
from intelligence.expert import certainty_factors as cf
from intelligence.expert.engine import select_risk_level
from intelligence.expert.evidence import top_predictions
from intelligence.expert.rules import CF_RULES_V1
from tests.regression.expert.test_v1_reference import assert_same
from tests.regression.expert.v1_reference import FIXTURE_PATH

REFERENCE = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
# ADR 0005: V2 refuses these instead of reasoning about them.
NO_PREDICTION_CASES = {"empty_predictions", "empty_predictions_bleeding"}
INVALID_INPUT_CASES = {"label_outside_seven_classes_ignored"}


def answers_from(v1_intake: dict[str, bool]) -> IntakeAnswers:
    """V1 booleans as V2 answers. V2 has no "missing": every symptom is answered."""
    symptoms = ("rapid_change", "bleeding", "itching", "pain")
    return IntakeAnswers(
        **{name: "yes" if v1_intake.get(name) else "no" for name in symptoms}
    )


def predictions_from(topk: list[dict[str, Any]]) -> list[Prediction]:
    return [Prediction(item["label"], item["prob"]) for item in topk]


def case_id(case: dict[str, Any]) -> str:
    return case["name"]


MATCHING_CASES = [
    case
    for case in REFERENCE["analyzer_cases"]
    if case["name"] not in NO_PREDICTION_CASES | INVALID_INPUT_CASES
]


@pytest.mark.parametrize("case", MATCHING_CASES, ids=case_id)
def test_matches_v1_risk_facts_and_trace(case: dict[str, Any]) -> None:
    result = evaluate(predictions_from(case["topk"]), answers_from(case["intake"]))

    assert result.risk_level == case["v1"]["primary_result"]
    assert_same(case["v1"]["facts"], result.facts)
    assert_same(case["v1"]["trace"], [asdict(step) for step in result.trace])
    assert result.rule_set_version == RULE_SET_VERSION == "cf-rules-v1"


def test_rules_are_v1_rules_in_v1_order() -> None:
    assert_same(
        REFERENCE["rules"],
        [{**asdict(rule), "premises": list(rule.premises)} for rule in CF_RULES_V1],
    )


@pytest.mark.parametrize("case", REFERENCE["cf_math"]["combine"])
def test_cf_combine_matches_v1(case: dict[str, float]) -> None:
    assert math.isclose(cf.cf_combine(case["a"], case["b"]), case["result"])


def test_and_or_clamp_and_apply_rule_match_v1() -> None:
    math_cases = REFERENCE["cf_math"]
    for case in math_cases["and"]:
        assert cf.cf_and(case["cfs"]) == case["result"]
    for case in math_cases["or"]:
        assert cf.cf_or(case["cfs"]) == case["result"]
    for case in math_cases["clamp"]:
        assert cf.clamp_cf(case["x"]) == case["result"]
    for case in math_cases["apply_rule"]:
        if "raises" in case:
            with pytest.raises(ValueError):
                cf.apply_rule(case["evidence"], case["rule_cf"])
        else:
            assert math.isclose(
                cf.apply_rule(case["evidence"], case["rule_cf"]), case["result"]
            )


# Exact boundaries no fixture can reach with real probabilities. V1's selector
# (legacy/v1-flask/src/skinai_analyzer.py, lines 49-56) uses strict ">" at
# every step, so equality falls through to the next, lower-risk branch.
@pytest.mark.parametrize(
    ("facts", "expected"),
    [
        ({"needs_clinician_review": 0.5, "high_risk_flag": 0.6}, "high_risk"),
        ({"needs_clinician_review": 0.5000001}, "clinician_review"),
        # A three-way tie falls all the way to low_risk (KI-5).
        (
            {"high_risk_flag": 0.4, "moderate_risk_flag": 0.4, "low_risk_flag": 0.4},
            "low_risk",
        ),
        (
            {"high_risk_flag": 0.4, "moderate_risk_flag": 0.4, "low_risk_flag": 0.1},
            "moderate_risk",
        ),
        ({"moderate_risk_flag": 0.3, "low_risk_flag": 0.3}, "low_risk"),
        ({}, "low_risk"),
    ],
)
def test_selector_boundaries_are_strict_like_v1(
    facts: dict[str, float], expected: str
) -> None:
    assert select_risk_level(facts) == expected


# --- Intentional changes (ADR 0005) -------------------------------------------


@pytest.mark.parametrize("name", sorted(NO_PREDICTION_CASES))
def test_no_predictions_is_a_failure_not_low_risk(name: str) -> None:
    """KI-3: V1 said low_risk; V2 refuses, and the caller marks it failed."""
    case = next(c for c in REFERENCE["analyzer_cases"] if c["name"] == name)
    assert case["v1"]["primary_result"] == "low_risk"

    with pytest.raises(NoPredictionsError):
        evaluate([], answers_from(case["intake"]))


def test_not_sure_counts_as_no_evidence_but_is_not_assumed() -> None:
    """KI-7: "not_sure" contributes CF 0.0, so it gives the same result as "no"."""
    predictions = [Prediction("mel", 0.62), Prediction("nv", 0.27)]
    unsure = IntakeAnswers("not_sure", "not_sure", "not_sure", "not_sure")
    said_no = IntakeAnswers("no", "no", "no", "no")

    assert evaluate(predictions, unsure) == evaluate(predictions, said_no)


@pytest.mark.parametrize(
    "bad",
    [
        Prediction("scc", 0.7),  # not one of the seven classes
        Prediction("mel", 1.2),  # V1 clamped this to 1.0
        Prediction("nv", -0.1),  # V1 clamped this to 0.0
        Prediction("mel", float("nan")),
    ],
)
def test_invalid_model_output_is_refused_not_repaired(bad: Prediction) -> None:
    with pytest.raises(ExpertInputError):
        evaluate([bad], IntakeAnswers("no", "no", "no", "no"))


def test_only_the_top_three_of_seven_become_evidence() -> None:
    seven = [
        Prediction("akiec", 0.02),
        Prediction("bcc", 0.03),
        Prediction("bkl", 0.10),
        Prediction("df", 0.05),
        Prediction("mel", 0.08),
        Prediction("nv", 0.70),
        Prediction("vasc", 0.02),
    ]

    result = evaluate(seven, IntakeAnswers("no", "no", "no", "no"))

    assert {k for k in result.facts if k.startswith("img_")} == {
        "img_nv",
        "img_bkl",
        "img_mel",
    }


def test_ties_go_to_the_higher_class_index_like_v1_argsort() -> None:
    tied = [
        Prediction("bkl", 0.3),
        Prediction("nv", 0.3),
        Prediction("df", 0.3),
        Prediction("mel", 0.1),
    ]

    assert [p.label for p in top_predictions(tied)] == ["nv", "df", "bkl"]
