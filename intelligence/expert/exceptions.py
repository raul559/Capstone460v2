class ExpertInputError(ValueError):
    """The engine was given input it must not reason about (bad label or value)."""


class NoPredictionsError(ExpertInputError):
    """No model predictions: the analysis has failed and must not get a risk level.

    V1 returned low_risk here (KI-3). ADR 0005: the caller marks the analysis
    failed instead, so a model failure can never read as a low-risk result.
    """
