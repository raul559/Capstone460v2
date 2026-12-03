import uuid
from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, StringConstraints

# Matches the app.user_profiles check constraint (DATA_MODEL.md).
NAME_MAX_LENGTH = 100


def _blank_to_none(value: object) -> object:
    if isinstance(value, str):
        stripped = value.strip()
        return stripped or None
    return value


# The length limit applies to text only; blank input becomes None first.
NameText = Annotated[str, StringConstraints(max_length=NAME_MAX_LENGTH)]
OptionalName = Annotated[
    NameText | None,
    BeforeValidator(_blank_to_none),
    Field(default=None),
]


class MeResponse(BaseModel):
    """The signed-in user's own account. Email stays with the identity provider."""

    id: uuid.UUID
    role: Literal["patient", "clinician", "admin"]
    first_name: str | None
    last_name: str | None


class ProfileUpdate(BaseModel):
    """Replaces both names; omitted or blank names are cleared."""

    model_config = ConfigDict(extra="forbid")

    first_name: OptionalName
    last_name: OptionalName
