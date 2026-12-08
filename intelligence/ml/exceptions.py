"""Errors raised by intelligence.ml. None of them is a low-risk result."""


class InvalidImageError(ValueError):
    """The bytes are not an image this pipeline can decode."""


class ModelArtifactError(RuntimeError):
    """The model file is missing, altered, or does not match the manifest."""


class ModelOutputError(RuntimeError):
    """The model returned something other than seven finite probabilities."""
