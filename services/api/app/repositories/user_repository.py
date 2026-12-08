import uuid

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.db.models.user import User
from app.db.models.user_profile import UserProfile


def get_or_create_by_subject(session: Session, identity_subject: str) -> User:
    """Return the user for a verified identity, creating it on first sign-in.

    `insert ... on conflict do nothing` keeps two simultaneous first requests
    from creating duplicates or failing. The caller commits.
    """
    session.execute(
        insert(User)
        .values(identity_subject=identity_subject)
        .on_conflict_do_nothing(index_elements=[User.identity_subject])
    )
    return session.scalars(
        select(User).where(User.identity_subject == identity_subject)
    ).one()


def get_profile(session: Session, user_id: uuid.UUID) -> UserProfile | None:
    return session.get(UserProfile, user_id)


def upsert_profile(
    session: Session, user_id: uuid.UUID, first_name: str | None, last_name: str | None
) -> None:
    """Create or replace the user's names. The caller commits."""
    statement = insert(UserProfile).values(
        user_id=user_id, first_name=first_name, last_name=last_name
    )
    session.execute(
        statement.on_conflict_do_update(
            index_elements=[UserProfile.user_id],
            set_={
                "first_name": statement.excluded.first_name,
                "last_name": statement.excluded.last_name,
                "updated_at": func.now(),
            },
        )
    )
