"""Records how the V1 certainty-factor expert system behaves, by running V1 itself.

The output (fixtures/v1_cf_reference.json) is the reference the V2 port in
intelligence/expert/ must match, except for intentional changes listed in the
Milestone 2 decision record. V1 is imported read-only from legacy/v1-flask/src;
nothing here changes V1. Regenerate with:

    python tests/regression/expert/v1_reference.py
"""

import json
import sys
from itertools import product
from pathlib import Path
from types import ModuleType
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[3]
V1_SRC = REPO_ROOT / "legacy" / "v1-flask" / "src"
FIXTURE_PATH = Path(__file__).parent / "fixtures" / "v1_cf_reference.json"
SYMPTOMS = ("rapid_change", "bleeding", "itching", "pain")

TopK = list[dict[str, Any]]


def load_v1() -> tuple[ModuleType, ModuleType, ModuleType]:
    """V1's CF module, analyzer, and pipeline, imported the way V1 imports them."""
    if str(V1_SRC) not in sys.path:
        sys.path.insert(0, str(V1_SRC))
    import certainty_factors  # noqa: PLC0415
    import expert_pipeline  # noqa: PLC0415
    import skinai_analyzer  # noqa: PLC0415

    return certainty_factors, skinai_analyzer, expert_pipeline


def _topk(*pairs: tuple[str, float]) -> TopK:
    return [{"label": label, "prob": prob} for label, prob in pairs]


DEMO = _topk(("mel", 0.62), ("nv", 0.27), ("bkl", 0.11))
LABEL_ORDER = ("akiec", "bcc", "bkl", "df", "mel", "nv", "vasc")

# Hand-picked cases. `known_issue` points at tests/regression/expert/README.md.
PROBE_CASES: list[dict[str, Any]] = [
    {
        "name": "v1_demo_rapid_itch",
        "topk": DEMO,
        "intake": {"rapid_change": True, "itching": True},
    },
    {
        "name": "mel90_with_nv_bkl",
        "known_issue": "KI-2",
        "topk": _topk(("mel", 0.90), ("nv", 0.06), ("bkl", 0.04)),
        "intake": {},
    },
    {
        "name": "mel90_with_bkl_df",
        "known_issue": "KI-2",
        "topk": _topk(("mel", 0.90), ("bkl", 0.06), ("df", 0.04)),
        "intake": {},
    },
    {
        "name": "mel05_third_nv_dominant",
        "known_issue": "KI-1",
        "topk": _topk(("nv", 0.80), ("bkl", 0.15), ("mel", 0.05)),
        "intake": {},
    },
    {
        "name": "benign_no_mel",
        "topk": _topk(("nv", 0.80), ("bkl", 0.15), ("df", 0.05)),
        "intake": {},
    },
    {"name": "empty_predictions", "known_issue": "KI-3", "topk": [], "intake": {}},
    {
        "name": "empty_predictions_bleeding",
        "known_issue": "KI-3",
        "topk": [],
        "intake": {"bleeding": True},
    },
    {
        "name": "bcc_akiec_nv",
        "topk": _topk(("bcc", 0.40), ("akiec", 0.35), ("nv", 0.25)),
        "intake": {},
    },
    {
        "name": "bcc_without_akiec_or_rule",
        "known_issue": "KI-4",
        "topk": _topk(("bcc", 0.40), ("nv", 0.35), ("bkl", 0.25)),
        "intake": {},
    },
    {
        "name": "flat_uncertain",
        "known_issue": "KI-5",
        "topk": _topk(("nv", 0.34), ("bkl", 0.33), ("df", 0.33)),
        "intake": {},
    },
    # needs_clinician_review > 0.5 is strict: with nv present it flips near 0.8889.
    {
        "name": "review_threshold_below",
        "topk": _topk(("mel", 0.888), ("nv", 0.07), ("bkl", 0.042)),
        "intake": {},
    },
    {
        "name": "review_threshold_above",
        "topk": _topk(("mel", 0.89), ("nv", 0.07), ("bkl", 0.04)),
        "intake": {},
    },
    {
        "name": "label_outside_seven_classes_ignored",
        "topk": _topk(("scc", 0.70), ("nv", 0.20), ("bkl", 0.10)),
        "intake": {},
    },
    {
        "name": "symptoms_only_with_benign_image",
        "known_issue": "KI-6",
        "topk": _topk(("bkl", 0.60), ("df", 0.25), ("vasc", 0.15)),
        "intake": {"rapid_change": True, "bleeding": True, "pain": True},
    },
]


def _sweep_cases() -> list[dict[str, Any]]:
    """Each class as the top prediction (0.70), without and with alarm symptoms."""
    cases = []
    for label in LABEL_ORDER:
        fillers = [other for other in LABEL_ORDER if other != label][:2]
        topk = _topk((label, 0.70), (fillers[0], 0.20), (fillers[1], 0.10))
        for alarm in (False, True):
            cases.append(
                {
                    "name": f"top_{label}_{'alarm' if alarm else 'quiet'}",
                    "topk": topk,
                    "intake": {"rapid_change": alarm, "bleeding": alarm},
                }
            )
    return cases


def _symptom_cases() -> list[dict[str, Any]]:
    """All 16 symptom combinations on the V1 demo predictions."""
    cases = []
    for flags in product((False, True), repeat=len(SYMPTOMS)):
        intake = dict(zip(SYMPTOMS, flags, strict=True))
        on = [name for name, value in intake.items() if value] or ["none"]
        cases.append(
            {"name": f"demo_symptoms_{'_'.join(on)}", "topk": DEMO, "intake": intake}
        )
    return cases


# How V1's pipeline turns raw form values into evidence (normalize_intake and
# normalize_topk), run through run_expert_pipeline with a fixed predictor.
PIPELINE_CASES: list[dict[str, Any]] = [
    {
        "name": "form_strings_truthy",
        "topk": DEMO,
        "chat_flags": {
            "rapid_change": "true",
            "bleeding": "yes",
            "itching": "on",
            "pain": "1",
        },
    },
    {
        "name": "form_strings_falsy",
        "topk": DEMO,
        "chat_flags": {
            "rapid_change": "false",
            "bleeding": "",
            "itching": "no",
            "pain": None,
        },
    },
    {
        "name": "missing_flags_become_false",
        "known_issue": "KI-7",
        "topk": DEMO,
        "chat_flags": {},
    },
    {
        "name": "out_of_range_probabilities_clamped",
        "chat_flags": {},
        "topk": _topk(("mel", 1.2), ("nv", -0.1), ("bkl", 0.3)),
    },
]


class _FixedPredictor:
    """Stands in for V1's Keras predictor: returns the case's top-k unchanged."""

    def __init__(self, topk: TopK) -> None:
        self._topk = topk

    def predict_topk(self, image_bytes: bytes, k: int = 3) -> TopK:
        return self._topk


def _reasoning_record(result: dict[str, Any]) -> dict[str, Any]:
    return {
        "primary_result": result["primary_result"],
        "facts": dict(sorted(result["facts"].items())),
        "trace": [
            {
                key: step[key]
                for key in (
                    "rule_id",
                    "premise_cf",
                    "contrib_cf",
                    "previous_conclusion_cf",
                    "new_conclusion_cf",
                )
            }
            for step in result["trace"]
        ],
    }


def _cf_math(cf: ModuleType) -> dict[str, Any]:
    combine_pairs = [
        (0.5, 0.5),
        (-0.5, -0.5),
        (0.6, -0.4),
        (-0.6, 0.4),
        (1.0, -1.0),
        (0.0, 0.0),
        (0.3, 0.0),
        (1.0, 0.5),
        (-1.0, -0.5),
        (0.9, -0.9),
    ]
    rule_cases = [(0.62, 0.85), (-0.5, 0.5), (1.0, 1.0), (0.4, 1.2)]

    def apply(evidence: float, rule_cf: float) -> dict[str, Any]:
        try:
            return {
                "evidence": evidence,
                "rule_cf": rule_cf,
                "result": cf.apply_rule(evidence, rule_cf),
            }
        except ValueError:
            return {"evidence": evidence, "rule_cf": rule_cf, "raises": "ValueError"}

    lists = [[], [0.2, 0.7], [-0.3, 0.4]]
    return {
        "combine": [
            {"a": a, "b": b, "result": cf.cf_combine(a, b)} for a, b in combine_pairs
        ],
        "and": [{"cfs": cfs, "result": cf.cf_and(cfs)} for cfs in lists],
        "or": [{"cfs": cfs, "result": cf.cf_or(cfs)} for cfs in lists],
        "apply_rule": [apply(evidence, rule_cf) for evidence, rule_cf in rule_cases],
        "clamp": [{"x": x, "result": cf.clamp_cf(x)} for x in (-1.5, -1.0, 0.25, 1.7)],
    }


def _rules(cf: ModuleType) -> list[dict[str, Any]]:
    return [
        {
            "id": r.id,
            "premises": r.premises,
            "operator": r.operator,
            "rule_cf": r.rule_cf,
            "conclusion": r.conclusion,
        }
        for r in cf.get_skinai_rules()
    ]


def capture() -> dict[str, Any]:
    """Runs V1 on every case and returns the JSON-ready reference."""
    cf, analyzer, pipeline = load_v1()
    analyzer_cases = [*PROBE_CASES, *_sweep_cases(), *_symptom_cases()]
    return {
        "source": "legacy/v1-flask/src (certainty_factors, skinai_analyzer, "
        "expert_pipeline)",
        "rules": _rules(cf),
        "cf_math": _cf_math(cf),
        "analyzer_cases": [
            {
                **case,
                "v1": _reasoning_record(
                    analyzer.analyze_skin_lesion(case["topk"], case["intake"])
                ),
            }
            for case in analyzer_cases
        ],
        "pipeline_cases": [
            {**case, "v1": _pipeline_record(pipeline, case)} for case in PIPELINE_CASES
        ],
    }


def _pipeline_record(pipeline: ModuleType, case: dict[str, Any]) -> dict[str, Any]:
    out = pipeline.run_expert_pipeline(
        image_bytes=b"",
        upload_fields={},
        chat_flags=case["chat_flags"],
        predictor=_FixedPredictor(case["topk"]),
    )
    return {
        "intake": out["intake"],
        "topk": out["ml"]["topK"],
        **_reasoning_record(out["reasoning"]),
    }


def main() -> None:
    FIXTURE_PATH.write_text(
        json.dumps(capture(), indent=2) + "\n", encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    main()
