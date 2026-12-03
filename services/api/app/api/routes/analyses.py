import uuid

from fastapi import APIRouter

from app.api.dependencies import CurrentUser, DbSession
from app.schemas.analysis import AnalysisDetail
from app.services import analysis_service

router = APIRouter(prefix="/analyses", tags=["analyses"])


@router.get("/{analysis_id}")
def read_analysis(
    analysis_id: uuid.UUID, user: CurrentUser, session: DbSession
) -> AnalysisDetail:
    """One of the signed-in user's analyses. Anyone else's reads as not found."""
    return analysis_service.get_analysis(session, user, analysis_id)
