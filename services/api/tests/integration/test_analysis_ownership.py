"""Ownership is enforced by the real query, as the least-privileged API role.

Skipped unless DATABASE_URL is set. Everything is inserted inside one
transaction that is rolled back, so no test rows are left in the database and
no invented result is ever visible to the app.
"""

import hashlib
import uuid
from collections.abc import Iterator
from types import SimpleNamespace

import pytest
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.exceptions import AnalysisNotFoundError
from app.db.session import get_engine
from app.services import analysis_service

pytestmark = pytest.mark.skipif(
    get_settings().database_url is None, reason="DATABASE_URL is not configured"
)


@pytest.fixture
def session() -> Iterator[Session]:
    with get_engine().connect() as connection:
        transaction = connection.begin()
        session = Session(bind=connection, join_transaction_mode="create_savepoint")
        try:
            yield session
        finally:
            session.close()
            transaction.rollback()


def insert_user(session: Session) -> SimpleNamespace:
    user_id = session.execute(
        text("insert into app.users (identity_subject) values (:s) returning id"),
        {"s": f"test-{uuid.uuid4()}"},
    ).scalar_one()
    return SimpleNamespace(id=user_id)


def insert_completed_analysis(session: Session, owner_id: uuid.UUID) -> uuid.UUID:
    analysis_id = uuid.uuid4()
    session.execute(
        text(
            """
            insert into app.analyses (
              id, user_id, idempotency_key, status, risk_level, model_version,
              rule_set_version, preprocessing_version, image_object_key,
              image_mime_type, image_size_bytes, image_sha256, completed_at)
            values (
              :id, :owner, :key, 'completed', 'clinician_review', 'test-model',
              'test-rules', 'test-pre', :object_key,
              'image/jpeg', 1, :sha, now())
            """
        ),
        {
            "id": analysis_id,
            "owner": owner_id,
            "key": uuid.uuid4(),
            "object_key": f"analyses/{analysis_id}/original.jpg",
            "sha": hashlib.sha256(b"test").hexdigest(),
        },
    )
    session.execute(
        text(
            "insert into app.predictions (analysis_id, label, rank, probability) "
            "values (:id, 'nv', 1, 0.7), (:id, 'mel', 2, 0.2)"
        ),
        {"id": analysis_id},
    )
    return analysis_id


def test_owner_can_read_their_analysis(session: Session) -> None:
    owner = insert_user(session)
    analysis_id = insert_completed_analysis(session, owner.id)

    detail = analysis_service.get_analysis(session, owner, analysis_id)

    assert detail.id == analysis_id
    assert [p.label for p in detail.predictions] == ["nv", "mel"]


def test_another_user_cannot_read_it_and_learns_nothing(session: Session) -> None:
    owner, other = insert_user(session), insert_user(session)
    analysis_id = insert_completed_analysis(session, owner.id)

    with pytest.raises(AnalysisNotFoundError) as someone_elses:
        analysis_service.get_analysis(session, other, analysis_id)
    with pytest.raises(AnalysisNotFoundError) as nonexistent:
        analysis_service.get_analysis(session, other, uuid.uuid4())

    # Identical outcome: the error cannot be used to probe for other users' IDs.
    assert type(someone_elses.value) is type(nonexistent.value)


def test_a_deleted_analysis_reads_as_missing_even_for_its_owner(
    session: Session,
) -> None:
    owner = insert_user(session)
    analysis_id = insert_completed_analysis(session, owner.id)
    session.execute(
        text(
            "update app.analyses set status = 'deleted', deleted_at = now() "
            "where id = :id"
        ),
        {"id": analysis_id},
    )

    with pytest.raises(AnalysisNotFoundError):
        analysis_service.get_analysis(session, owner, analysis_id)
