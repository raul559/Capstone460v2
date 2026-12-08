"""Turns model predictions and intake answers into CF evidence facts."""

import math
from collections.abc import Sequence
from dataclasses import fields

from intelligence.expert.exceptions import ExpertInputError, NoPredictionsError
from intelligence.expert.rules import EVIDENCE_TOP_K, SYMPTOM_CF
from intelligence.expert.types import LESION_LABELS, IntakeAnswers, Prediction


def top_predictions(predictions: Sequence[Prediction]) -> list[Prediction]:
    """The EVIDENCE_TOP_K most probable classes, highest first.

    Ties go to the higher class index, as V1's argsort-based selection did.
    """
    ranked = sorted(
        predictions,
        key=lambda p: (p.probability, LESION_LABELS.index(p.label)),
        reverse=True,
    )
    return ranked[:EVIDENCE_TOP_K]


def evidence_from_predictions(predictions: Sequence[Prediction]) -> dict[str, float]:
    """img_<label> facts from the model's predictions; refuses invalid input.

    V1 clamped out-of-range probabilities and accepted unknown labels; V2 rejects
    both, since valid model output never contains them (ADR 0005, input rows).
    """
    if not predictions:
        raise NoPredictionsError("No model predictions to reason about.")
    for prediction in predictions:
        _validate(prediction)
    return {f"img_{p.label}": p.probability for p in top_predictions(predictions)}


def evidence_from_intake(answers: IntakeAnswers) -> dict[str, float]:
    """Symptom facts: the symptom's CF for "yes", 0.0 for "no" or "not_sure"."""
    return {
        field.name: SYMPTOM_CF[field.name]
        if getattr(answers, field.name) == "yes"
        else 0.0
        for field in fields(answers)
    }


def _validate(prediction: Prediction) -> None:
    if prediction.label not in LESION_LABELS:
        raise ExpertInputError(f"Unknown lesion label: {prediction.label!r}")
    probability = prediction.probability
    if not (math.isfinite(probability) and 0.0 <= probability <= 1.0):
        raise ExpertInputError(f"Probability out of range: {probability!r}")
