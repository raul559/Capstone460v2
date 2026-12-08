"""Shared integration fixtures: a real database session that is always rolled back.

Integration tests skip unless DATABASE_URL is set. Everything runs inside one
transaction that is rolled back, so no test rows are left behind and no
invented result is ever visible to the app.
"""

import uuid
from collections.abc import Iterator
from types import SimpleNamespace

import pytest
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import get_engine


@pytest.fixture
def session() -> Iterator[Session]:
    # create_savepoint: code under test may commit or roll back; only the
    # savepoint is affected, and the outer transaction is rolled back here.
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
