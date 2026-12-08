from datetime import date, datetime

from pydantic import BaseModel


class PrivacySection(BaseModel):
    id: str
    title: str
    summary: str
    points: list[str]


class PrivacyNotice(BaseModel):
    """Plain-language data notice. `version` changes whenever the content does."""

    version: str
    updated_on: date
    applies_to: str
    at_a_glance: list[str]
    sections: list[PrivacySection]


class ProfileInventory(BaseModel):
    has_first_name: bool
    has_last_name: bool


class AnalysesInventory(BaseModel):
    total: int
    completed: int
    photos_stored: int
    questionnaires: int


class MyDataInventory(BaseModel):
    """What SkinAI holds about the signed-in user: facts and counts, no content."""

    account_created_at: datetime
    role: str
    profile: ProfileInventory
    analyses: AnalysesInventory
    held_by_sign_in_provider: list[str]
    deleted_data_purged_within_days: int
