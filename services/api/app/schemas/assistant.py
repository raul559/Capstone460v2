"""Contract for one assistant chat turn (Milestone 7, ADR 0003).

The client sends its question, the recent conversation, and what the chat is
about. It never sends a result: an analysis is referenced by ID and loaded by
the server under the caller's account.
"""

import uuid
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.schemas.analysis import LesionLabel

MAX_MESSAGE_CHARS = 1000
MAX_HISTORY_TURNS = 12
MAX_TURN_CHARS = 2000


class ChatTurn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=MAX_TURN_CHARS)


class AssistantRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: str = Field(min_length=1, max_length=MAX_MESSAGE_CHARS)
    # Earlier turns, oldest first, so replies can follow the conversation.
    history: list[ChatTurn] = Field(default_factory=list, max_length=MAX_HISTORY_TURNS)
    # At most one subject. Both empty: general skin-health questions.
    analysis_id: uuid.UUID | None = None
    condition: LesionLabel | None = None

    @model_validator(mode="after")
    def one_subject_at_most(self) -> "AssistantRequest":
        if self.analysis_id is not None and self.condition is not None:
            msg = "Send analysis_id or condition, not both."
            raise ValueError(msg)
        return self


class AssistantReply(BaseModel):
    """The explanation, with what produced it, so each reply is traceable."""

    reply: str
    provider: str
    model: str
    prompt_version: str
