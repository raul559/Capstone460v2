"""Prediction types returned by intelligence.ml."""

from dataclasses import dataclass

from intelligence.ml.labels import CLASS_LABELS


@dataclass(frozen=True)
class ClassProbability:
    label: str
    probability: float


@dataclass(frozen=True)
class ModelOutput:
    """All seven probabilities, in CLASS_LABELS order, and what produced them."""

    probabilities: tuple[float, ...]
    model_version: str
    preprocessing_version: str

    def ranked(self) -> list[ClassProbability]:
        """Every class, most probable first; ties keep class order."""
        pairs = zip(CLASS_LABELS, self.probabilities, strict=True)
        ranked = sorted(pairs, key=lambda pair: -pair[1])
        return [ClassProbability(label, p) for label, p in ranked]
