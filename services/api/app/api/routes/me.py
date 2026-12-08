from fastapi import APIRouter

from app.api.dependencies import CurrentUser, DbSession
from app.schemas.me import MeResponse, ProfileUpdate
from app.services import user_service

router = APIRouter(prefix="/me", tags=["account"])


@router.get("")
def read_me(user: CurrentUser, session: DbSession) -> MeResponse:
    """The signed-in user's account, created on first call after sign-up."""
    return user_service.get_me(session, user)


@router.put("/profile")
def update_my_profile(
    update: ProfileUpdate, user: CurrentUser, session: DbSession
) -> MeResponse:
    """Replace the signed-in user's first and last name."""
    return user_service.update_profile(session, user, update)
