"""Load the pinned model once when the API starts (Milestone 3).

Called from the lifespan in app.main. A model that cannot be loaded never stops
the API: accounts, history and the privacy notice keep working, and
POST /api/v2/analyses answers 503 model_unavailable (get_predictor) instead of
guessing a result.
"""

import logging

from app.core.config import Settings
from intelligence.ml import ModelArtifactError, Predictor, load_predictor

logger = logging.getLogger(__name__)

# What a failed load raises: ModelArtifactError for a missing file, a checksum
# mismatch, or no TensorFlow; OSError and ValueError from Keras for a file it
# cannot read. Anything else is a bug and should stop startup loudly.
_LOAD_ERRORS = (ModelArtifactError, OSError, ValueError)


def load_predictor_at_startup(settings: Settings) -> Predictor | None:
    """The verified, loaded model, or None when it is switched off or unusable."""
    if not settings.load_model:
        logger.info("LOAD_MODEL is off: analyses will answer 503 model_unavailable")
        return None
    try:
        predictor = load_predictor()
    except _LOAD_ERRORS as error:
        # The message names the missing file or package; it holds no secrets and
        # goes only to the server log, never to a client.
        logger.warning(
            "Model not loaded (%s: %s): analyses will answer 503 model_unavailable",
            type(error).__name__,
            error,
        )
        return None
    logger.info("Model %s loaded: analyses are available", predictor.model_version)
    return predictor
