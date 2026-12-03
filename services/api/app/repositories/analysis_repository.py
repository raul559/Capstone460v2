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


# Keyset pagination on analyses_user_history_idx (DATA_MODEL.md, Scalability):
# the row comparison matches the index order, so every page is an index range
# scan, however long the history grows. Offset paging would not be.
_OWNED_PAGE = text(
    """
    select id, status, created_at, completed_at, risk_level,
           image_object_key is not null as has_image
    from app.analyses
    where user_id = :user_id
      and status <> 'deleted'
      and (cast(:after_created_at as timestamptz) is null
           or (created_at, id) < (:after_created_at, :after_id))
    order by created_at desc, id desc
    limit :limit
    """
)

_OWNED_IMAGE_KEY = text(
    """
    select image_object_key
    from app.analyses
    where id = :analysis_id
      and user_id = :user_id
      and status <> 'deleted'
    """
)

# Ownership check and state change in one statement: nothing can change between
# "is it yours?" and "delete it". The object key is returned so the photo can be
# removed; it stays on the row so the purge job can retry if that removal fails.
_MARK_DELETED = text(
    """
    update app.analyses
    set status = 'deleted', deleted_at = now()
    where id = :analysis_id
      and user_id = :user_id
      and status <> 'deleted'
    returning image_object_key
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
class SummaryRow:
    id: uuid.UUID
    status: str
    created_at: datetime
    completed_at: datetime | None
    risk_level: str | None
    has_image: bool


@dataclass(frozen=True)
class PageAfter:
    """The last row of the previous page: where the next page starts."""

    created_at: datetime
    id: uuid.UUID


@dataclass(frozen=True)
class DeletedAnalysis:
    image_object_key: str | None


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


def list_owned_analyses(
    session: Session, user_id: uuid.UUID, after: PageAfter | None, limit: int
) -> list[SummaryRow]:
    """Newest first, one page, only user_id's analyses that are not deleted."""
    rows = session.execute(
        _OWNED_PAGE,
        {
            "user_id": user_id,
            "after_created_at": after.created_at if after else None,
            "after_id": after.id if after else None,
            "limit": limit,
        },
    ).mappings()
    return [SummaryRow(**row) for row in rows]


def get_owned_image_key(
    session: Session, user_id: uuid.UUID, analysis_id: uuid.UUID
) -> tuple[bool, str | None]:
    """(found, object key). Not found covers missing, deleted, and not yours."""
    row = session.execute(
        _OWNED_IMAGE_KEY, {"analysis_id": analysis_id, "user_id": user_id}
    ).one_or_none()
    return (False, None) if row is None else (True, row.image_object_key)


def mark_deleted(
    session: Session, user_id: uuid.UUID, analysis_id: uuid.UUID
) -> DeletedAnalysis | None:
    """Soft-delete user_id's analysis; None if it was not theirs or not there."""
    row = session.execute(
        _MARK_DELETED, {"analysis_id": analysis_id, "user_id": user_id}
    ).one_or_none()
    return None if row is None else DeletedAnalysis(row.image_object_key)
