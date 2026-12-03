"""The only code that reads analyses. Every query is scoped to one owner."""

import uuid
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import text
from sqlalchemy.orm import Session

# Ownership is part of the WHERE clause, not a check after the fetch: another
# user's row never leaves the database, so it cannot leak through a later bug.
# Deleted analyses are awaiting purge (DATA_MODEL.md, D5) and read as missing.
_OWNED_ANALYSIS = text(
    """
    select id, status, created_at, completed_at, risk_level, failure_code,
           model_version, rule_set_version, preprocessing_version
    from app.analyses
    where id = :analysis_id
      and user_id = :user_id
      and status <> 'deleted'
    """
)

_PREDICTIONS = text(
    """
    select label, rank, probability
    from app.predictions
    where analysis_id = :analysis_id
    order by rank
    """
)


@dataclass(frozen=True)
class AnalysisRow:
    id: uuid.UUID
    status: str
    created_at: datetime
    completed_at: datetime | None
    risk_level: str | None
    failure_code: str | None
    model_version: str | None
    rule_set_version: str | None
    preprocessing_version: str | None


@dataclass(frozen=True)
class PredictionRow:
    label: str
    rank: int
    probability: float


def get_owned_analysis(
    session: Session, user_id: uuid.UUID, analysis_id: uuid.UUID
) -> AnalysisRow | None:
    """The analysis if it exists, is not deleted, and belongs to user_id.

    user_id must come from the verified token (CurrentUser), never the client.
    "Not found" and "someone else's" both return None, by design.
    """
    row = (
        session.execute(
            _OWNED_ANALYSIS, {"analysis_id": analysis_id, "user_id": user_id}
        )
        .mappings()
        .one_or_none()
    )
    return AnalysisRow(**row) if row is not None else None


def list_predictions(session: Session, analysis_id: uuid.UUID) -> list[PredictionRow]:
    """Predictions for an analysis the caller has already proven it owns."""
    rows = session.execute(_PREDICTIONS, {"analysis_id": analysis_id}).mappings()
    return [PredictionRow(**row) for row in rows]
