"""Photo and intake to a deterministic result: preprocessing, model, expert system.

The only API code that calls intelligence/. It never invents a result: an
undecodable photo is a client error (no analysis is saved), and any failure
after that becomes a failure code, saved as a failed analysis with no risk level.
"""

import logging
from dataclasses import dataclass
from typing import Protocol

import numpy as np

from app.core.exceptions import InvalidImageError
from app.schemas.analysis_request import IntakeForm
from intelligence.expert import (
    ExpertInputError,
    ExpertResult,
    IntakeAnswers,
    NoPredictionsError,
    evaluate,
)
from intelligence.expert import Prediction as Evidence
from intelligence.ml import CLASS_LABELS, ModelOutput, preprocess_image
from intelligence.ml import InvalidImageError as UndecodableImageError

logger = logging.getLogger(__name__)

MODEL_ERROR = "model_error"
NO_PREDICTIONS = "no_predictions"
EXPERT_ERROR = "expert_error"


class ImagePredictor(Protocol):
    model_version: str

    def predict(self, pixels: np.ndarray) -> ModelOutput: ...


@dataclass(frozen=True)
class PipelineOutcome:
    """Either expert_result is set, or failure_code is. Never both."""

    model_output: ModelOutput | None
    expert_result: ExpertResult | None
    failure_code: str | None


def run_pipeline(
    image_bytes: bytes, intake: IntakeForm, predictor: ImagePredictor
) -> PipelineOutcome:
    try:
        pixels = preprocess_image(image_bytes)
    except UndecodableImageError as error:
        raise InvalidImageError from error

    try:
        model_output = predictor.predict(pixels)
    # Any model or runtime failure is a failed analysis, never a result.
    except Exception:
        logger.exception("Model inference failed")
        return PipelineOutcome(None, None, MODEL_ERROR)

    try:
        expert_result = evaluate(_evidence(model_output), _answers(intake))
    except NoPredictionsError:
        return PipelineOutcome(model_output, None, NO_PREDICTIONS)
    except ExpertInputError:
        logger.exception("Expert system refused the model output")
        return PipelineOutcome(model_output, None, EXPERT_ERROR)
    return PipelineOutcome(model_output, expert_result, None)


def _evidence(output: ModelOutput) -> list[Evidence]:
    # All seven; the expert system itself keeps the top 3 (ADR 0005).
    return [
        Evidence(label, probability)
        for label, probability in zip(CLASS_LABELS, output.probabilities, strict=True)
    ]


def _answers(intake: IntakeForm) -> IntakeAnswers:
    return IntakeAnswers(
        rapid_change=intake.rapid_change,
        bleeding=intake.bleeding,
        itching=intake.itching,
        pain=intake.pain,
    )
