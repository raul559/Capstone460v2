"""Image preprocessing and model inference for SkinAI V2 (see README.md)."""

from intelligence.ml.exceptions import (
    InvalidImageError,
    ModelArtifactError,
    ModelOutputError,
)
from intelligence.ml.labels import CLASS_LABELS
from intelligence.ml.model_registry import ModelManifest, load_manifest
from intelligence.ml.predictor import Predictor, load_predictor
from intelligence.ml.preprocessing import PREPROCESSING_VERSION, preprocess_image
from intelligence.ml.types import ClassProbability, ModelOutput

__all__ = [
    "CLASS_LABELS",
    "PREPROCESSING_VERSION",
    "ClassProbability",
    "InvalidImageError",
    "ModelArtifactError",
    "ModelManifest",
    "ModelOutput",
    "ModelOutputError",
    "Predictor",
    "load_manifest",
    "load_predictor",
    "preprocess_image",
]
