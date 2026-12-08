# tests/regression/expert

Regression tests for the certainty-factor (CF) expert system: CF math, evidence
mapping, rule execution, and risk selection.

## The V1 reference

`fixtures/v1_cf_reference.json` records what V1's expert system
(`legacy/v1-flask/src`) returns for a fixed set of inputs. It is produced by
running V1's own code, not written by hand:

```
python tests/regression/expert/v1_reference.py   # regenerate
pytest tests/regression                          # verify it still matches V1
```

It contains V1's 13 rules, 24 CF-math cases (combine, AND, OR, rule application,
clamping), 44 analyzer cases (hand-picked probes, each class as the top
prediction with and without alarm symptoms, and all 16 symptom combinations),
and 4 pipeline cases showing how V1 turns form values into evidence.

The V2 engine in `intelligence/expert/` must reproduce these results, except
where [ADR 0005](../../../docs/architecture/decisions/0005-v1-expert-system-port.md)
lists an intentional change (KI-3 and KI-7 change; the others are kept in
`cf-rules-v1` and revisited in rule-set v2). The
reference records V1 as it is, including the behaviors below; it does not
endorse them.

## Known V1 behaviors (for the decision record)

Cases tagged with `known_issue` in the fixture show each one.

| ID | V1 behavior | Example case |
|---|---|---|
| KI-1 | The selector compares high against moderate, never against low: any melanoma in the top 3 gives `high_risk` unless a moderate signal is larger | `mel05_third_nv_dominant` (melanoma 5%, low-risk CF 0.53 → `high_risk`) |
| KI-2 | `needs_clinician_review` is computed only when a moderate-risk fact exists, so the same melanoma probability gives different results depending on the other top-3 classes | `mel90_with_nv_bkl` → `clinician_review`; `mel90_with_bkl_df` → `high_risk` |
| KI-3 | No predictions (a model failure) give `low_risk`, even with bleeding reported | `empty_predictions`, `empty_predictions_bleeding` |
| KI-4 | A rule fires only when every premise is present, even an OR rule, so BCC alone does not trigger the BCC-or-AKIEC rule | `bcc_without_akiec_or_rule` |
| KI-5 | No handling of uncertain (flat) predictions | `flat_uncertain` → `low_risk` |
| KI-6 | Symptoms count only together with melanoma or nevus predictions | `symptoms_only_with_benign_image` → `low_risk` |
| KI-7 | Missing symptom answers become "no" | `missing_flags_become_false` |

Also: only the top 3 of 7 probabilities become evidence; ties resolve toward
the lower risk; the rule CFs have no documented source.

Not covered here: the model's probabilities on test images (needs the v4
`.keras` model; see `tests/regression/ml/`, added with the model manifest), and
V1's chat "fusion" expert system, which is out of V2 scope.
