"""cf-rules-v1: V1's 13 rules, unchanged (ADR 0005).

Rule CFs were set against the v4 model's probabilities and have no documented
clinical source; rule-set v2 must justify each one. Order matters: rules are
evaluated top to bottom, and the review rule reads flags set above it.
"""

from intelligence.expert.types import Rule

RULE_SET_VERSION = "cf-rules-v1"

# Evidence CF for a "yes" answer. "no" and "not_sure" give 0.0 (ADR 0005).
SYMPTOM_CF = {"rapid_change": 0.7, "bleeding": 0.6, "itching": 0.3, "pain": 0.4}

# Selector threshold: needs_clinician_review must be strictly greater.
CLINICIAN_REVIEW_THRESHOLD = 0.5

# Only the top 3 predictions become evidence (ADR 0005; all 7 are still stored).
EVIDENCE_TOP_K = 3

HIGH, MODERATE, LOW = "high_risk_flag", "moderate_risk_flag", "low_risk_flag"
REVIEW = "needs_clinician_review"

CF_RULES_V1: tuple[Rule, ...] = (
    Rule("R_MEL_RAPID", ("img_mel", "rapid_change"), "AND", 0.85, HIGH),
    Rule("R_MEL_BLEED", ("img_mel", "bleeding"), "AND", 0.9, HIGH),
    Rule("R_MEL_ALONE", ("img_mel",), "AND", 0.75, HIGH),
    Rule("R_BCC_AKIEC", ("img_bcc", "img_akiec"), "OR", 0.65, MODERATE),
    Rule("R_BCC_ALONE", ("img_bcc",), "AND", 0.6, MODERATE),
    Rule("R_AKIEC_ALONE", ("img_akiec",), "AND", 0.58, MODERATE),
    Rule("R_NV_RAPID", ("img_nv", "rapid_change"), "AND", 0.55, MODERATE),
    Rule("R_NV_BLEED", ("img_nv", "bleeding"), "AND", 0.65, MODERATE),
    Rule("R_NV_STABLE", ("img_nv",), "AND", 0.6, LOW),
    Rule("R_BKL_ALONE", ("img_bkl",), "AND", 0.65, LOW),
    Rule("R_VASC_ALONE", ("img_vasc",), "AND", 0.7, LOW),
    Rule("R_DF_ALONE", ("img_df",), "AND", 0.75, LOW),
    Rule("R_NEEDS_REVIEW", (HIGH, MODERATE), "OR", 0.75, REVIEW),
)
