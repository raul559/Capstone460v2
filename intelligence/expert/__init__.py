"""Deterministic certainty-factor (CF) expert system (ADR 0005, cf-rules-v1).

Pure Python, no I/O: takes the model's top predictions and the intake answers,
returns a risk level with the facts and trace that justify it. It never calls a
model, a database, or a generative AI service.
"""

from intelligence.expert.engine import evaluate
from intelligence.expert.exceptions import ExpertInputError, NoPredictionsError
from intelligence.expert.rules import RULE_SET_VERSION
from intelligence.expert.types import ExpertResult, IntakeAnswers, Prediction

__all__ = [
    "RULE_SET_VERSION",
    "ExpertInputError",
    "ExpertResult",
    "IntakeAnswers",
    "NoPredictionsError",
    "Prediction",
    "evaluate",
]
