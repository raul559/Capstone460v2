"""The interface AssistantService uses to reach a language model.

The service depends on this, not on a provider: tests use a fake, and a
provider swap touches only the adapter (ADR 0003).
"""

from dataclasses import dataclass
from typing import Literal, Protocol


@dataclass(frozen=True)
class ModelTurn:
    role: Literal["user", "model"]
    text: str


class AssistantModelError(Exception):
    """The provider failed, timed out, or returned nothing usable."""


class AssistantBlockedError(Exception):
    """The provider declined to answer (its safety filters)."""


class AssistantModel(Protocol):
    provider: str
    model: str

    def generate(self, system_instruction: str, turns: list[ModelTurn]) -> str:
        """Reply text for the conversation; raises the errors above."""
        ...
