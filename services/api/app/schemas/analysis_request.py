"""Intake answers sent with a new analysis (multipart form fields).

Field names and values match app.intake_responses (sql/0001, sql/0003). The
four symptoms are required: an unanswered symptom must never silently become
"no" (ADR 0005, KI-7). The rest are optional and stored as null when skipped;
cf-rules-v1 does not use them.
"""

from typing import Literal

from pydantic import BaseModel, ConfigDict

SymptomAnswer = Literal["yes", "no", "not_sure"]


class IntakeForm(BaseModel):
    # "ignore", not "forbid": the photo arrives in the same multipart form, and
    # FastAPI hands every form field to this model. Only the fields below are
    # ever read or stored, so anything else is dropped, never kept.
    model_config = ConfigDict(extra="ignore")

    rapid_change: SymptomAnswer
    bleeding: SymptomAnswer
    itching: SymptomAnswer
    pain: SymptomAnswer
    family_history: SymptomAnswer | None = None
    age_range: (
        Literal["under_30", "30_49", "50_69", "70_plus", "prefer_not_to_say"] | None
    ) = None
    sex_at_birth: Literal["female", "male", "prefer_not_to_say"] | None = None
    body_location: (
        Literal["head_neck", "trunk", "upper_extremity", "lower_extremity", "other"]
        | None
    ) = None
    duration_range: (
        Literal["under_1_month", "1_to_12_months", "over_1_year", "not_sure"] | None
    ) = None
