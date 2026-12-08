# ADR 0005: Porting the V1 expert system and model (rule-set v1)

File: `docs/architecture/decisions/0005-v1-expert-system-port.md`

- **Status:** Accepted
- **Date:** 2026-12-03
- **Decided by:** the student lead, item by item (Milestone 2, decision record)
- **Evidence:** [`tests/regression/expert/`](../../../tests/regression/expert/README.md)
  (`fixtures/v1_cf_reference.json`, known behaviors KI-1 to KI-7)

## Context

Milestone 2 moves V1's ResNet50 and certainty-factor (CF) expert system into
`intelligence/`. Running V1's own code on controlled inputs showed behaviors
that a faithful port would copy (KI-1 to KI-7 in the README above). Some of
them conflict with `CLAUDE.md`'s safety rules; others are logic problems that
err toward escalation.

The approach is to port V1 faithfully first, then improve the rules and the
model in later, separately versioned steps. Every analysis already stores its
model, rule-set, and preprocessing versions, so results from each version stay
traceable.

## Decision

V2's first version matches V1's fixtures except for the changes marked
**Change** below.

| Item | V1 behavior | V2 version 1 |
|---|---|---|
| KI-3 empty predictions | `low_risk` | **Change:** the analysis is `failed` with a failure code and no risk level; the CF engine does not run |
| KI-7 missing symptoms | silently "no" | **Change:** the intake form requires yes / no / not sure. "Not sure" contributes CF 0.0, like "no", but is stored as `not_sure` and never shown as "no". V1 fixtures still match for the CF result |
| LLM-parsed evidence | V1 chat answers parsed by Gemini feed the CF engine | **Change:** evidence comes only from the structured intake form. The LLM explains results and never supplies evidence or changes risk (`CLAUDE.md`) |
| EXIF orientation | ignored on the analysis path | **Change:** photos are rotated upright before resizing (recorded in the preprocessing version) |
| Invalid model output | unknown labels ignored; probabilities clamped to [0, 1] | **Change:** refused (`ExpertInputError`, `ModelOutputError`): an output that is not seven finite probabilities summing to 1 means the wrong model or a broken runtime, never a result |
| Undecodable image | exception text returned | **Change:** `InvalidImageError`; the analysis fails with a safe message |
| Transparent images (alpha) | `convert("RGB")` drops alpha without compositing | Keep in `preproc-v1` (pixel-exact with V1) |
| Top 3 of 7 probabilities | only the top 3 become evidence | Keep. All 7 probabilities are still stored for later rule-sets |
| KI-1 selector ignores low | any melanoma in the top 3 gives `high_risk` unless moderate is larger | Keep; fix in rule-set v2 |
| KI-2 review depends on other classes | review computed only when a moderate fact exists | Keep; fix in rule-set v2 |
| KI-4 OR rules need every premise | BCC alone skips the BCC-or-AKIEC rule | Keep; fix in rule-set v2 |
| KI-6 symptoms only with mel/nv | bleeding alone does nothing | Keep; fix in rule-set v2 |
| KI-5 flat predictions; ties toward lower risk | 34/33/33% gives `low_risk` | Keep; fix in rule-set v2. The clinical notice is shown with every result |

Kept behaviors either escalate (KI-1, KI-2) or are documented limitations that
every result's clinical notice covers. None presents a failure as a result.

Not ported: V1's chat "fusion" expert system and ABCDE rules (out of V2 scope),
the PyTorch prototype in `src/main.py`, and the unused OpenAI wrapper.

Engineering changes that do not change results: load the model once at
startup, not per request; remove debug prints and the `_debug` response field;
never return exception text to clients.

## Version identifiers

| Component | Identifier | Meaning |
|---|---|---|
| Rule set | `cf-rules-v1` | V1's 13 rules, CF math, and selector, plus the changes above |
| Preprocessing | `preproc-v1` | EXIF upright, RGB, 224×224 resize, raw 0-255 float32 (`preprocess_input` is inside the model) |
| Model | `resnet50-v4`, from `models/manifest.json` | the v4 `.keras` model, pinned by SHA-256 (GitHub release `model-resnet50-v4`) |

## Consequences

- The V2 engine's regression tests compare against
  `tests/regression/expert/fixtures/v1_cf_reference.json`; the only allowed
  differences are the **Change** rows above, each with its own test.
- Rule-set v2 (KI-1, KI-2, KI-4, KI-5, KI-6) is a separate change with new
  fixtures. It needs a stated clinical or design rationale for each rule and
  threshold, and a comparison of outcomes against `cf-rules-v1` on the same
  inputs.
- The rule CFs were set against the v4 model's probabilities. A retrained
  model (ADR 0001) is evaluated against the same fixtures and may need
  recalibrated rules, which is a new rule-set version.
