"""create_analysis against the real schema, as the least-privileged API role.

Skipped unless DATABASE_URL is set; every test is rolled back. The model and
the photo store are fakes; the expert system and every database check are real.
"""

import uuid

import pytest
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.integrations.storage.image_storage import StorageError
from app.repositories import analysis_writes
from app.schemas.analysis_request import IntakeForm
from app.services import analysis_service
from app.services.analysis_creation import Submission, create_analysis
from tests.fakes.image_storage import FakeImageStorage
from tests.fakes.photos import make_photo
from tests.fakes.predictor import FakePredictor
from tests.integration.conftest import insert_user

pytestmark = pytest.mark.skipif(
    get_settings().database_url is None, reason="DATABASE_URL is not configured"
)

INTAKE = IntakeForm(
    rapid_change="yes", bleeding="no", itching="not_sure", pain="no", age_range="50_69"
)


def submit(key: uuid.UUID | None = None) -> Submission:
    return Submission(make_photo(), INTAKE, key or uuid.uuid4())


def scalar(session: Session, sql: str, **params: object) -> object:
    return session.execute(text(sql), params).scalar_one_or_none()


def test_completed_analysis_saves_a_traceable_result(session: Session) -> None:
    user, storage = insert_user(session), FakeImageStorage()
    analysis, created = create_analysis(
        session, user, submit(), predictor=FakePredictor(), storage=storage
    )
    assert created
    assert analysis.status == "completed"
    assert analysis.risk_level == "clinician_review"
    assert (analysis.model_version, analysis.rule_set_version) == (
        "fake-model",
        "cf-rules-v1",
    )
    assert analysis.preprocessing_version == "preproc-v1"
    assert [p.rank for p in analysis.predictions] == list(range(1, 8))
    assert analysis.predictions[0].label == "mel"
    # The photo is stored under the analysis's own key.
    assert list(storage.objects) == [f"analyses/{analysis.id}/original.jpg"]
    # "Not sure" is stored as not_sure, never as "no" (ADR 0005).
    itching = "select itching from app.intake_responses where analysis_id = :id"
    assert scalar(session, itching, id=analysis.id) == "not_sure"
    trace = "select jsonb_array_length(reasoning_trace) from app.expert_results "
    assert scalar(session, trace + "where analysis_id = :id", id=analysis.id) > 0
    # Readable back through the normal owner-scoped read.
    assert analysis_service.get_analysis(session, user, analysis.id) == analysis


def test_model_failure_is_saved_as_failed_without_photo_or_result(
    session: Session,
) -> None:
    user, storage = insert_user(session), FakeImageStorage()
    analysis, created = create_analysis(
        session,
        user,
        submit(),
        predictor=FakePredictor(error=RuntimeError("boom")),
        storage=storage,
    )
    assert created
    assert analysis.status == "failed"
    assert analysis.failure_code == "model_error"
    assert analysis.risk_level is None
    assert analysis.predictions == []
    assert storage.objects == {}
    expert = "select count(*) from app.expert_results where analysis_id = :id"
    assert scalar(session, expert, id=analysis.id) == 0


def test_repeated_key_returns_the_same_analysis_without_rerunning(
    session: Session,
) -> None:
    user, storage, predictor = insert_user(session), FakeImageStorage(), FakePredictor()
    key = uuid.uuid4()
    first, created_first = create_analysis(
        session, user, submit(key), predictor=predictor, storage=storage
    )
    again, created_again = create_analysis(
        session, user, submit(key), predictor=predictor, storage=storage
    )
    assert (created_first, created_again) == (True, False)
    assert again.id == first.id
    assert predictor.calls == 1
    assert len(storage.objects) == 1


def test_same_key_from_another_user_is_a_separate_analysis(session: Session) -> None:
    key, storage = uuid.uuid4(), FakeImageStorage()
    a, _ = create_analysis(
        session, insert_user(session), submit(key),
        predictor=FakePredictor(), storage=storage,
    )  # fmt: skip
    b, created = create_analysis(
        session, insert_user(session), submit(key),
        predictor=FakePredictor(), storage=storage,
    )  # fmt: skip
    assert created
    assert a.id != b.id


def test_storage_failure_saves_nothing(session: Session) -> None:
    user, key = insert_user(session), uuid.uuid4()
    with pytest.raises(StorageError):
        create_analysis(
            session, user, submit(key),
            predictor=FakePredictor(), storage=FakeImageStorage(fail=True),
        )  # fmt: skip
    rows = "select count(*) from app.analyses where user_id = :u"
    assert scalar(session, rows, u=user.id) == 0


def test_database_failure_removes_the_stored_photo(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    def broken_insert(*_args: object) -> None:
        raise RuntimeError("database write failed")

    monkeypatch.setattr(analysis_writes, "insert_intake", broken_insert)
    user, storage = insert_user(session), FakeImageStorage()
    with pytest.raises(RuntimeError):
        create_analysis(
            session, user, submit(), predictor=FakePredictor(), storage=storage
        )
    assert storage.objects == {}
    assert len(storage.deleted) == 1
    rows = "select count(*) from app.analyses where user_id = :u"
    assert scalar(session, rows, u=user.id) == 0


def test_racing_duplicate_returns_the_saved_one_and_drops_its_photo(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user, storage, key = insert_user(session), FakeImageStorage(), uuid.uuid4()
    winner, _ = create_analysis(
        session, user, submit(key), predictor=FakePredictor(), storage=storage
    )
    # The second request's lookup ran before the winner was saved.
    real_find = analysis_writes.find_by_idempotency_key
    lookups = iter([None])
    monkeypatch.setattr(
        analysis_writes,
        "find_by_idempotency_key",
        lambda *args: next(lookups, real_find(*args)),
    )
    loser, created = create_analysis(
        session, user, submit(key), predictor=FakePredictor(), storage=storage
    )
    assert not created
    assert loser.id == winner.id
    assert list(storage.objects) == [f"analyses/{winner.id}/original.jpg"]


def test_other_integrity_errors_are_not_mistaken_for_a_duplicate(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    # Writing the intake row twice breaks its primary key, not the
    # idempotency key: that is a real error and must surface as one.
    real_insert = analysis_writes.insert_intake

    def insert_twice(*args: object) -> None:
        real_insert(*args)
        real_insert(*args)

    monkeypatch.setattr(analysis_writes, "insert_intake", insert_twice)
    user, storage = insert_user(session), FakeImageStorage()
    with pytest.raises(IntegrityError):
        create_analysis(
            session, user, submit(), predictor=FakePredictor(), storage=storage
        )
    assert storage.objects == {}
