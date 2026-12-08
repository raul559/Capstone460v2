from fastapi import APIRouter

from app.schemas.privacy import PrivacyNotice
from app.services.privacy_notice import get_privacy_notice

router = APIRouter(prefix="/privacy", tags=["privacy"])


@router.get("")
def read_privacy_notice() -> PrivacyNotice:
    """Public, versioned data notice; readable before signing up."""
    return get_privacy_notice()
