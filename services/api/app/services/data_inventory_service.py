from sqlalchemy.orm import Session

from app.db.models.user import User
from app.repositories import data_inventory_repository, user_repository
from app.schemas.privacy import AnalysesInventory, MyDataInventory, ProfileInventory
from app.services.privacy_notice import PURGE_WITHIN_DAYS

# Held by Supabase Auth, not SkinAI's database (ADR 0004).
SIGN_IN_PROVIDER_DATA = ["Email address", "Password (stored only as a secure hash)"]


def get_my_data(session: Session, user: User) -> MyDataInventory:
    """What SkinAI holds about this user, as facts and counts."""
    profile = user_repository.get_profile(session, user.id)
    counts = data_inventory_repository.count_analyses(session, user.id)

    return MyDataInventory(
        account_created_at=user.created_at,
        role=user.role,
        profile=ProfileInventory(
            has_first_name=bool(profile and profile.first_name),
            has_last_name=bool(profile and profile.last_name),
        ),
        analyses=AnalysesInventory(
            total=counts.total,
            completed=counts.completed,
            photos_stored=counts.photos_stored,
            questionnaires=counts.questionnaires,
        ),
        held_by_sign_in_provider=SIGN_IN_PROVIDER_DATA,
        deleted_data_purged_within_days=PURGE_WITHIN_DAYS,
    )
