from sqlalchemy.orm import Session

from app.db.models.user import User
from app.repositories import user_repository
from app.schemas.me import MeResponse, ProfileUpdate


def resolve_user(session: Session, identity_subject: str) -> User:
    """Find or create the user for a verified token's subject, and commit."""
    user = user_repository.get_or_create_by_subject(session, identity_subject)
    session.commit()
    return user


def get_me(session: Session, user: User) -> MeResponse:
    profile = user_repository.get_profile(session, user.id)
    return MeResponse(
        id=user.id,
        role=user.role,
        first_name=profile.first_name if profile else None,
        last_name=profile.last_name if profile else None,
    )


def update_profile(session: Session, user: User, update: ProfileUpdate) -> MeResponse:
    user_repository.upsert_profile(
        session, user.id, update.first_name, update.last_name
    )
    session.commit()
    return get_me(session, user)
