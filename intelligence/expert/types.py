from dataclasses import dataclass
from typing import Literal

# Class order is fixed by the trained model (CLAUDE.md); never reorder.
LESION_LABELS = ("akiec", "bcc", "bkl", "df", "mel", "nv", "vasc")

LesionLabel = Literal["akiec", "bcc", "bkl", "df", "mel", "nv", "vasc"]
Answer = Literal["yes", "no", "not_sure"]
RiskLevel = Literal["high_risk", "moderate_risk", "low_risk", "clinician_review"]


@dataclass(frozen=True)
class Prediction:
    label: str
    probability: float


@dataclass(frozen=True)
class IntakeAnswers:
    """Every symptom is answered; nothing is assumed (ADR 0005, KI-7)."""

    rapid_change: Answer
    bleeding: Answer
    itching: Answer
    pain: Answer


@dataclass(frozen=True)
class Rule:
    id: str
    premises: tuple[str, ...]
    operator: Literal["AND", "OR"]
    rule_cf: float
    conclusion: str


@dataclass(frozen=True)
class TraceStep:
    """One fired rule, with every number needed to recompute it by hand."""

    rule_id: str
    premise_cf: float
    contrib_cf: float
    previous_conclusion_cf: float | None
    new_conclusion_cf: float


@dataclass(frozen=True)
class ExpertResult:
    risk_level: RiskLevel
    facts: dict[str, float]
    trace: tuple[TraceStep, ...]
    rule_set_version: str
