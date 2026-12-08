"""The saved V1 reference is exactly what V1's code produces today.

If this fails after a change to legacy/v1-flask, V1 behavior changed: find out
why before regenerating. If it fails after editing the cases, regenerate with
`python tests/regression/expert/v1_reference.py` and review the diff.
"""

import json
import math
from typing import Any

import pytest

from tests.regression.expert.v1_reference import FIXTURE_PATH, capture

ABS_TOLERANCE = 1e-12


def assert_same(expected: Any, actual: Any, path: str = "$") -> None:
    """Deep equality; floats compared with a tight tolerance for cross-platform math."""
    if isinstance(expected, float) or isinstance(actual, float):
        assert math.isclose(expected, actual, abs_tol=ABS_TOLERANCE), path
    elif isinstance(expected, dict):
        assert expected.keys() == actual.keys(), path
        for key in expected:
            assert_same(expected[key], actual[key], f"{path}.{key}")
    elif isinstance(expected, list):
        assert len(expected) == len(actual), path
        for index, (exp, act) in enumerate(zip(expected, actual, strict=True)):
            assert_same(exp, act, f"{path}[{index}]")
    else:
        assert expected == actual, path


@pytest.fixture(scope="module")
def saved() -> dict[str, Any]:
    return json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))


def test_saved_reference_matches_v1_today(saved: dict[str, Any]) -> None:
    assert_same(saved, json.loads(json.dumps(capture())))


def test_case_names_are_unique(saved: dict[str, Any]) -> None:
    names = [c["name"] for c in saved["analyzer_cases"] + saved["pipeline_cases"]]
    assert len(names) == len(set(names))


@pytest.mark.parametrize(
    ("case_name", "expected"),
    [
        # The documented V1 behaviors V2 must decide about (README, KI-1..KI-3).
        ("mel05_third_nv_dominant", "high_risk"),
        ("mel90_with_nv_bkl", "clinician_review"),
        ("mel90_with_bkl_df", "high_risk"),
        ("empty_predictions", "low_risk"),
    ],
)
def test_known_v1_behaviors_are_captured(
    saved: dict[str, Any], case_name: str, expected: str
) -> None:
    case = next(c for c in saved["analyzer_cases"] if c["name"] == case_name)
    assert case["v1"]["primary_result"] == expected
