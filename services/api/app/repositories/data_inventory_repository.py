import uuid
from dataclasses import dataclass

from sqlalchemy import text
from sqlalchemy.orm import Session

# Counts only; no row content leaves the database. Deleted analyses are
# excluded because they are awaiting purge (DATA_MODEL.md, D5).
_ANALYSIS_COUNTS = text(
    """
    select
      count(*) filter (where a.status <> 'deleted') as total,
      count(*) filter (where a.status = 'completed') as completed,
      count(*) filter (
        where a.status <> 'deleted' and a.image_object_key is not null
      ) as photos_stored,
      count(ir.analysis_id) filter (where a.status <> 'deleted') as questionnaires
    from app.analyses a
    left join app.intake_responses ir on ir.analysis_id = a.id
    where a.user_id = :user_id
    """
)


@dataclass(frozen=True)
class AnalysisCounts:
    total: int
    completed: int
    photos_stored: int
    questionnaires: int


def count_analyses(session: Session, user_id: uuid.UUID) -> AnalysisCounts:
    """Counts for one user only; the caller passes the verified user's ID."""
    row = session.execute(_ANALYSIS_COUNTS, {"user_id": user_id}).one()
    return AnalysisCounts(
        total=row.total,
        completed=row.completed,
        photos_stored=row.photos_stored,
        questionnaires=row.questionnaires,
    )
