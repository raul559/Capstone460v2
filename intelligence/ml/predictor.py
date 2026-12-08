"""Runs the pinned model on a preprocessed image.

Load once (load_predictor verifies the checksum and reads the 217 MB file),
then call predict for each image. TensorFlow is imported only when loading,
so the rest of intelligence.ml works without it.
"""

import math
from pathlib import Path
from typing import Protocol

import numpy as np

from intelligence.ml.exceptions import ModelArtifactError, ModelOutputError
from intelligence.ml.labels import CLASS_LABELS
from intelligence.ml.model_registry import ModelManifest, load_manifest, verify_artifact
from intelligence.ml.preprocessing import INPUT_DTYPE, INPUT_SIZE, PREPROCESSING_VERSION
from intelligence.ml.types import ModelOutput

# Softmax outputs in float32 sum to 1 within rounding; anything further off
# means the wrong model or a broken runtime, not a result to show.
_SUM_TOLERANCE = 1e-3
_INPUT_SHAPE = (INPUT_SIZE[1], INPUT_SIZE[0], 3)


class KerasModel(Protocol):
    def predict(self, batch: np.ndarray, verbose: int = ...) -> np.ndarray: ...


class Predictor:
    def __init__(self, model: KerasModel, model_version: str) -> None:
        self._model = model
        self.model_version = model_version

    def predict(self, pixels: np.ndarray) -> ModelOutput:
        """Probabilities for one image from preprocess_image."""
        if pixels.shape != _INPUT_SHAPE or pixels.dtype != INPUT_DTYPE:
            message = f"Expected {_INPUT_SHAPE} {INPUT_DTYPE}, got {pixels.shape}"
            raise ValueError(message)
        raw = self._model.predict(pixels[np.newaxis, ...], verbose=0)
        return ModelOutput(
            probabilities=_checked_probabilities(raw),
            model_version=self.model_version,
            preprocessing_version=PREPROCESSING_VERSION,
        )


def _checked_probabilities(raw: np.ndarray) -> tuple[float, ...]:
    values = np.asarray(raw)
    if values.shape != (1, len(CLASS_LABELS)):
        message = f"Expected 1x{len(CLASS_LABELS)} outputs, got {values.shape}"
        raise ModelOutputError(message)
    probabilities = tuple(float(p) for p in values[0])
    if not all(math.isfinite(p) and 0.0 <= p <= 1.0 for p in probabilities):
        raise ModelOutputError("Model output is not a probability")
    if not math.isclose(sum(probabilities), 1.0, abs_tol=_SUM_TOLERANCE):
        raise ModelOutputError("Model outputs do not sum to 1")
    return probabilities


def load_predictor(
    manifest: ModelManifest | None = None, artifact_path: Path | None = None
) -> Predictor:
    """Verify the pinned model file and load it. Slow: call once at startup."""
    manifest = manifest or load_manifest()
    path = verify_artifact(manifest, artifact_path)
    try:
        import keras  # noqa: PLC0415 (TensorFlow is optional for the rest of ml)
    except ImportError as error:
        raise ModelArtifactError("Keras/TensorFlow is not installed") from error
    model = keras.models.load_model(path, compile=False)
    return Predictor(model, manifest.model_version)
