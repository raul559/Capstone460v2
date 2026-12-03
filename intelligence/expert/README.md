# intelligence/expert

Deterministic certainty-factor (CF) expert system for SkinAI V2, rule-set
`cf-rules-v1` ([ADR 0005](../../docs/architecture/decisions/0005-v1-expert-system-port.md)).

```python
from intelligence.expert import IntakeAnswers, Prediction, evaluate

result = evaluate(
    [Prediction("mel", 0.62), Prediction("nv", 0.27), Prediction("bkl", 0.11)],
    IntakeAnswers(rapid_change="yes", bleeding="no", itching="yes", pain="not_sure"),
)
result.risk_level        # "clinician_review"
result.rule_set_version  # "cf-rules-v1"
```

| File | Role |
|---|---|
| `engine.py` | `evaluate()` and the risk selector: the only entry point |
| `evidence.py` | predictions (top 3) and intake answers to CF facts; rejects invalid input |
| `evaluator.py` | runs the rules in order and records a trace |
| `certainty_factors.py` | MYCIN CF arithmetic |
| `rules.py` | the 13 rules, symptom CFs, threshold, and `RULE_SET_VERSION` |
| `types.py`, `exceptions.py` | data shapes and the two input errors |

Pure Python, no I/O: no model, database, or generative AI (dependency rules in
`docs/architecture/REPOSITORY_STRUCTURE.md`). No predictions raise
`NoPredictionsError`; the caller marks the analysis failed, never low risk.

Verified by `pytest tests/regression` against the V1 reference in
`tests/regression/expert/`. Any change to rules, CFs, or the selector is a new
rule-set version with new fixtures (ADR 0005).
