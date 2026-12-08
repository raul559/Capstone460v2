"""Creating an analysis (Milestone 3): photo and intake in, saved result out.

Order matters:
1. A repeated Idempotency-Key returns the existing analysis; nothing reruns.
2. The upload is checked; a bad photo is a client error and nothing is saved.
3. The pipeline runs in memory. A failure after a valid upload is saved as a
   failed analysis with a failure code and no risk level, and no photo.
4. Only a completed analysis's photo is stored, then every row is written in
   one transaction. If that fails, the stored photo is removed again.
"""

import json
import logging
import uuid
from dataclasses import asdict, dataclass

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.models.user import User
from app.integrations.storage.image_storage import (
    ImageStorage,
    StorageError,
    image_object_key,
)
from app.repositories import analysis_writes
from app.repositories.analysis_writes import NewAnalysis
from app.schemas.analysis import AnalysisDetail
from app.schemas.analysis_request import IntakeForm
from app.services.analysis_pipeline import ImagePredictor, PipelineOutcome, run_pipeline
from app.services.analysis_service import get_analysis
from app.services.upload_validation import ValidatedImage, validate_upload
from intelligence.expert import RULE_SET_VERSION
from intelligence.expert.rules import HIGH, LOW, MODERATE, REVIEW
from intelligence.ml import PREPROCESSING_VERSION

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class Submission:
    """What the client sent: the photo's bytes, the intake answers, and the key."""

    image_bytes: bytes
    intake: IntakeForm
    idempotency_key: uuid.UUID


def create_analysis(
    session: Session,
    user: User,
    submission: Submission,
    *,
    predictor: ImagePredictor,
    storage: ImageStorage,
) -> tuple[AnalysisDetail, bool]:
    """Return (analysis, created). created is False for a repeated submission."""
    existing = analysis_writes.find_by_idempotency_key(
        session, user.id, submission.idempotency_key
    )
    if existing is not None:
        return get_analysis(session, user, existing), False

    image = validate_upload(submission.image_bytes)
    outcome = run_pipeline(image.data, submission.intake, predictor)
    new = _new_analysis(user, submission, image, outcome, predictor.model_version)
    if new.image_object_key is not None:
        storage.put(new.image_object_key, image.data, image.mime_type)  # 503 on error

    try:
        _save(session, new, submission.intake, outcome)
        session.commit()
    except IntegrityError as error:
        session.rollback()
        _discard_photo(storage, new)
        return _existing_after_race(session, user, submission, error), False
    except Exception:
        session.rollback()
        _discard_photo(storage, new)
        raise
    return get_analysis(session, user, new.id), True


def _existing_after_race(
    session: Session, user: User, submission: Submission, error: IntegrityError
) -> AnalysisDetail:
    """Two identical submissions raced and the other one was saved first.

    If no analysis with this key exists, the error was something else, and it
    is raised as it is.
    """
    winner = analysis_writes.find_by_idempotency_key(
        session, user.id, submission.idempotency_key
    )
    if winner is None:
        raise error
    return get_analysis(session, user, winner)


def _new_analysis(
    user: User,
    submission: Submission,
    image: ValidatedImage,
    outcome: PipelineOutcome,
    model_version: str,
) -> NewAnalysis:
    analysis_id = uuid.uuid4()
    result = outcome.expert_result
    return NewAnalysis(
        id=analysis_id,
        user_id=user.id,
        idempotency_key=submission.idempotency_key,
        status="completed" if result else "failed",
        risk_level=result.risk_level if result else None,
        failure_code=outcome.failure_code,
        # Recorded for failures too, so they are traceable.
        model_version=model_version,
        rule_set_version=RULE_SET_VERSION,
        preprocessing_version=PREPROCESSING_VERSION,
        # Only a completed analysis keeps its photo.
        image_object_key=image_object_key(analysis_id, image.mime_type)
        if result
        else None,
        image_mime_type=image.mime_type,
        image_size_bytes=image.size_bytes,
        image_sha256=image.sha256,
    )


def _save(
    session: Session, new: NewAnalysis, intake: IntakeForm, outcome: PipelineOutcome
) -> None:
    analysis_writes.insert_analysis(session, new)
    analysis_writes.insert_intake(session, new.id, intake.model_dump())
    if outcome.model_output is not None:
        ranked = [(c.label, c.probability) for c in outcome.model_output.ranked()]
        analysis_writes.insert_predictions(session, new.id, ranked)
    result = outcome.expert_result
    if result is None:
        return
    # An absent fact means no rule concluded it: CF 0, as the selector reads it.
    facts = result.facts
    analysis_writes.insert_expert_result(
        session,
        new.id,
        {
            "primary_result": result.risk_level,
            "high_risk_cf": facts.get(HIGH, 0.0),
            "moderate_risk_cf": facts.get(MODERATE, 0.0),
            "low_risk_cf": facts.get(LOW, 0.0),
            "clinician_review_cf": facts.get(REVIEW, 0.0),
            "reasoning_trace": json.dumps([asdict(step) for step in result.trace]),
        },
    )


def _discard_photo(storage: ImageStorage, new: NewAnalysis) -> None:
    if new.image_object_key is None:
        return
    try:
        storage.delete(new.image_object_key)
    except StorageError:
        # Only the ID: an unsaved analysis's photo may need manual cleanup.
        logger.warning("Could not remove photo of unsaved analysis %s", new.id)
