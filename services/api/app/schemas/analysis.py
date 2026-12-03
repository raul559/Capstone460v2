"""External contract for a saved analysis. Built from rows; never an ORM entity."""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel

AnalysisStatus = Literal["pending", "processing", "completed", "failed"]
RiskLevel = Literal["high_risk", "moderate_risk", "low_risk", "clinician_review"]
LesionLabel = Literal["akiec", "bcc", "bkl", "df", "mel", "nv", "vasc"]


class Prediction(BaseModel):
    label: LesionLabel
    rank: int
    probability: float


class AnalysisDetail(BaseModel):
    """One analysis owned by the signed-in user.

    Storage internals (owner ID, object key, hash, idempotency key) are never
    included. The photo is fetched separately through a short-lived signed link.
    """

    id: uuid.UUID
    status: AnalysisStatus
    created_at: datetime
    completed_at: datetime | None
    # Set only when status is "completed"; the database enforces this.
    risk_level: RiskLevel | None
    # Set only when status is "failed": a failure is never shown as a result.
    failure_code: str | None
    model_version: str | None
    rule_set_version: str | None
    preprocessing_version: str | None
    predictions: list[Prediction]
