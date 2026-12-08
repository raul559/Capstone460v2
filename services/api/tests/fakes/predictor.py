"""Stand-in for intelligence.ml's Predictor: fixed probabilities, no TensorFlow."""

import numpy as np

from intelligence.ml import PREPROCESSING_VERSION, ModelOutput

# A melanoma-leaning output: with "yes" to rapid change it gives
# clinician_review in cf-rules-v1 (V1's own demo case).
MEL_LEANING = (0.0, 0.0, 0.11, 0.0, 0.62, 0.27, 0.0)


class FakePredictor:
    model_version = "fake-model"

    def __init__(
        self,
        probabilities: tuple[float, ...] = MEL_LEANING,
        error: Exception | None = None,
    ) -> None:
        self.probabilities = probabilities
        self.error = error
        self.calls = 0

    def predict(self, pixels: np.ndarray) -> ModelOutput:
        self.calls += 1
        assert pixels.shape == (224, 224, 3)
        if self.error is not None:
            raise self.error
        return ModelOutput(
            self.probabilities, self.model_version, PREPROCESSING_VERSION
        )
