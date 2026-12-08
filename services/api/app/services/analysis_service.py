"""Use cases for saved analyses (Milestone 5, read side)."""

import logging
import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from app.core.exceptions import AnalysisNotFoundError, ImageNotFoundError
from app.db.models.user import User
from app.integrations.storage.image_storage import ImageStorage, StorageError
from app.repositories import analysis_repository
from app.repositories.analysis_repository import PageAfter
from app.schemas.analysis import (
    AnalysisDetail,
    AnalysisPage,
    AnalysisSummary,
    ImageLink,
    Prediction,
)
from app.services.history_cursor import decode_cursor, encode_cursor

logger = logging.getLogger(__name__)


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


def list_analyses(
    session: Session, user: User, cursor: str | None, limit: int
) -> AnalysisPage:
    """One page of the user's history, newest first."""
    after = decode_cursor(cursor) if cursor else None
    # One extra row tells us whether another page exists, without a count query.
    rows = analysis_repository.list_owned_analyses(session, user.id, after, limit + 1)
    page, has_more = rows[:limit], len(rows) > limit
    next_cursor = (
        encode_cursor(PageAfter(page[-1].created_at, page[-1].id)) if has_more else None
    )
    return AnalysisPage(
        items=[
            AnalysisSummary(
                id=row.id,
                status=row.status,
                created_at=row.created_at,
                completed_at=row.completed_at,
                risk_level=row.risk_level,
                has_image=row.has_image,
            )
            for row in page
        ],
        next_cursor=next_cursor,
    )


def get_image_link(
    session: Session,
    user: User,
    analysis_id: uuid.UUID,
    storage: ImageStorage,
    ttl_seconds: int,
) -> ImageLink:
    """A short-lived photo link, issued only after the ownership check."""
    found, object_key = analysis_repository.get_owned_image_key(
        session, user.id, analysis_id
    )
    if not found:
        raise AnalysisNotFoundError
    if object_key is None:
        raise ImageNotFoundError
    url = storage.signed_read_url(object_key, ttl_seconds)
    return ImageLink(
        url=url, expires_at=datetime.now(UTC) + timedelta(seconds=ttl_seconds)
    )


def delete_analysis(
    session: Session, user: User, analysis_id: uuid.UUID, storage: ImageStorage
) -> None:
    """Soft-delete now, remove the photo now; rows are purged later (D5).

    The database change is committed first so the user's delete always takes
    effect. If removing the photo then fails, the analysis is still deleted for
    the user, and the key stays on the row for the purge job to retry.
    """
    deleted = analysis_repository.mark_deleted(session, user.id, analysis_id)
    if deleted is None:
        raise AnalysisNotFoundError
    session.commit()

    if deleted.image_object_key is None:
        return
    try:
        storage.delete(deleted.image_object_key)
    except StorageError:
        # Only the analysis ID: no user data, no key, no provider detail.
        logger.warning("Photo removal deferred to purge for analysis %s", analysis_id)
