"""Inserts for a new analysis. The caller owns the transaction and commits.

Completed results are written once and never updated (DATA_MODEL.md); the
database's checks also refuse a failed analysis with a risk level and a
completed one without its versions.
"""

import uuid
from dataclasses import dataclass

from sqlalchemy import text
from sqlalchemy.orm import Session

_FIND_BY_IDEMPOTENCY_KEY = text(
    """
    select id from app.analyses
    where user_id = :user_id and idempotency_key = :idempotency_key
    """
)

_INSERT_ANALYSIS = text(
    """
    insert into app.analyses (
      id, user_id, idempotency_key, status, risk_level, failure_code,
      model_version, rule_set_version, preprocessing_version,
      image_object_key, image_mime_type, image_size_bytes, image_sha256,
      completed_at
    ) values (
      :id, :user_id, :idempotency_key, :status, :risk_level, :failure_code,
      :model_version, :rule_set_version, :preprocessing_version,
      :image_object_key, :image_mime_type, :image_size_bytes, :image_sha256,
      case when :status = 'completed' then now() end
    )
    """
)

_INSERT_INTAKE = text(
    """
    insert into app.intake_responses (
      analysis_id, age_range, sex_at_birth, body_location, duration_range,
      rapid_change, bleeding, itching, pain, family_history
    ) values (
      :analysis_id, :age_range, :sex_at_birth, :body_location, :duration_range,
      :rapid_change, :bleeding, :itching, :pain, :family_history
    )
    """
)

_INSERT_PREDICTION = text(
    """
    insert into app.predictions (analysis_id, label, rank, probability)
    values (:analysis_id, :label, :rank, :probability)
    """
)

_INSERT_EXPERT_RESULT = text(
    """
    insert into app.expert_results (
      analysis_id, primary_result, high_risk_cf, moderate_risk_cf, low_risk_cf,
      clinician_review_cf, reasoning_trace
    ) values (
      :analysis_id, :primary_result, :high_risk_cf, :moderate_risk_cf,
      :low_risk_cf, :clinician_review_cf, cast(:reasoning_trace as jsonb)
    )
    """
)


@dataclass(frozen=True)
class NewAnalysis:
    id: uuid.UUID
    user_id: uuid.UUID
    idempotency_key: uuid.UUID
    status: str
    risk_level: str | None
    failure_code: str | None
    model_version: str | None
    rule_set_version: str | None
    preprocessing_version: str | None
    image_object_key: str | None
    image_mime_type: str
    image_size_bytes: int
    image_sha256: str


def find_by_idempotency_key(
    session: Session, user_id: uuid.UUID, idempotency_key: uuid.UUID
) -> uuid.UUID | None:
    row = session.execute(
        _FIND_BY_IDEMPOTENCY_KEY,
        {"user_id": user_id, "idempotency_key": idempotency_key},
    ).one_or_none()
    return None if row is None else row.id


def insert_analysis(session: Session, analysis: NewAnalysis) -> None:
    session.execute(_INSERT_ANALYSIS, analysis.__dict__)


def insert_intake(session: Session, analysis_id: uuid.UUID, answers: dict) -> None:
    session.execute(_INSERT_INTAKE, {"analysis_id": analysis_id, **answers})


def insert_predictions(
    session: Session, analysis_id: uuid.UUID, ranked: list[tuple[str, float]]
) -> None:
    """All seven classes, most probable first (rank 1)."""
    session.execute(
        _INSERT_PREDICTION,
        [
            {"analysis_id": analysis_id, "label": label, "rank": rank, "probability": p}
            for rank, (label, p) in enumerate(ranked, start=1)
        ],
    )


def insert_expert_result(session: Session, analysis_id: uuid.UUID, row: dict) -> None:
    session.execute(_INSERT_EXPERT_RESULT, {"analysis_id": analysis_id, **row})
