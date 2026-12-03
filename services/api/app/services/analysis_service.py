"""Use cases for saved analyses (Milestone 5, read side)."""

import uuid

from sqlalchemy.orm import Session

from app.core.exceptions import AnalysisNotFoundError
from app.db.models.user import User
from app.repositories import analysis_repository
from app.schemas.analysis import AnalysisDetail, Prediction


def get_analysis(
    session: Session, user: User, analysis_id: uuid.UUID
) -> AnalysisDetail:
    """One of the user's own analyses, or 404.

    Missing, deleted, and someone else's analyses all raise the same error, so
    the response never reveals whether another user's ID exists.
    """
    analysis = analysis_repository.get_owned_analysis(session, user.id, analysis_id)
    if analysis is None:
        raise AnalysisNotFoundError

    predictions = analysis_repository.list_predictions(session, analysis.id)
    return AnalysisDetail(
        id=analysis.id,
        status=analysis.status,
        created_at=analysis.created_at,
        completed_at=analysis.completed_at,
        risk_level=analysis.risk_level,
        failure_code=analysis.failure_code,
        model_version=analysis.model_version,
        rule_set_version=analysis.rule_set_version,
        preprocessing_version=analysis.preprocessing_version,
        predictions=[
            Prediction(label=p.label, rank=p.rank, probability=p.probability)
            for p in predictions
        ],
    )
