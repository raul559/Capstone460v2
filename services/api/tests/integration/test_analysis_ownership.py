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
from tests.fakes.image_storage import FakeImageStorage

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


def insert_completed_analysis(
    session: Session, owner_id: uuid.UUID, minutes_ago: int = 0
) -> uuid.UUID:
    analysis_id = uuid.uuid4()
    session.execute(
        text(
            """
            insert into app.analyses (
              id, user_id, idempotency_key, status, risk_level, model_version,
              rule_set_version, preprocessing_version, image_object_key,
              image_mime_type, image_size_bytes, image_sha256, completed_at,
              created_at)
            values (
              :id, :owner, :key, 'completed', 'clinician_review', 'test-model',
              'test-rules', 'test-pre', :object_key,
              'image/jpeg', 1, :sha, now(),
              now() - make_interval(mins => :minutes_ago))
            """
        ),
        {
            "id": analysis_id,
            "owner": owner_id,
            "key": uuid.uuid4(),
            "object_key": f"analyses/{analysis_id}/original.jpg",
            "sha": hashlib.sha256(b"test").hexdigest(),
            "minutes_ago": minutes_ago,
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


def test_history_pages_through_only_the_owners_analyses_newest_first(
    session: Session,
) -> None:
    owner, other = insert_user(session), insert_user(session)
    ids = [insert_completed_analysis(session, owner.id, m) for m in (3, 2, 1, 0)]
    insert_completed_analysis(session, other.id)
    deleted = insert_completed_analysis(session, owner.id, 10)
    analysis_service.delete_analysis(session, owner, deleted, FakeImageStorage())

    first = analysis_service.list_analyses(session, owner, None, 3)
    second = analysis_service.list_analyses(session, owner, first.next_cursor, 3)

    newest_first = list(reversed(ids))
    assert [a.id for a in first.items] == newest_first[:3]
    assert [a.id for a in second.items] == newest_first[3:]
    assert second.next_cursor is None
    assert (
        analysis_service.list_analyses(session, other, None, 50).items[0].id not in ids
    )


def test_photo_link_for_another_users_analysis_is_never_signed(
    session: Session,
) -> None:
    owner, other = insert_user(session), insert_user(session)
    analysis_id = insert_completed_analysis(session, owner.id)
    storage = FakeImageStorage()

    with pytest.raises(AnalysisNotFoundError):
        analysis_service.get_image_link(session, other, analysis_id, storage, 60)
    link = analysis_service.get_image_link(session, owner, analysis_id, storage, 60)

    assert storage.signed == [(f"analyses/{analysis_id}/original.jpg", 60)]
    assert str(analysis_id) in link.url


def test_another_user_cannot_delete_it(session: Session) -> None:
    owner, other = insert_user(session), insert_user(session)
    analysis_id = insert_completed_analysis(session, owner.id)
    storage = FakeImageStorage()

    with pytest.raises(AnalysisNotFoundError):
        analysis_service.delete_analysis(session, other, analysis_id, storage)

    assert storage.deleted == []
    assert (
        analysis_service.get_analysis(session, owner, analysis_id).status == "completed"
    )


def test_owner_delete_hides_it_and_removes_the_photo(session: Session) -> None:
    owner = insert_user(session)
    analysis_id = insert_completed_analysis(session, owner.id)
    storage = FakeImageStorage()

    analysis_service.delete_analysis(session, owner, analysis_id, storage)

    assert storage.deleted == [f"analyses/{analysis_id}/original.jpg"]
    with pytest.raises(AnalysisNotFoundError):
        analysis_service.get_analysis(session, owner, analysis_id)
    with pytest.raises(AnalysisNotFoundError):
        analysis_service.delete_analysis(session, owner, analysis_id, storage)
