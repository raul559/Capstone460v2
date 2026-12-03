import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response, status

from app.api.dependencies import CurrentUser, DbSession, ImageStore
from app.core.config import Settings, get_settings
from app.schemas.analysis import AnalysisDetail, AnalysisPage, ImageLink
from app.services import analysis_service

DEFAULT_PAGE_SIZE = 20
MAX_PAGE_SIZE = 50


def no_store(response: Response) -> None:
    # Health data and signed links must not be kept by browsers or proxies.
    response.headers["Cache-Control"] = "no-store"


router = APIRouter(
    prefix="/analyses", tags=["analyses"], dependencies=[Depends(no_store)]
)


@router.get("")
def list_analyses(
    user: CurrentUser,
    session: DbSession,
    limit: Annotated[int, Query(ge=1, le=MAX_PAGE_SIZE)] = DEFAULT_PAGE_SIZE,
    cursor: Annotated[str | None, Query(max_length=200)] = None,
) -> AnalysisPage:
    """The signed-in user's analyses, newest first, one page at a time."""
    return analysis_service.list_analyses(session, user, cursor, limit)


@router.get("/{analysis_id}")
def read_analysis(
    analysis_id: uuid.UUID, user: CurrentUser, session: DbSession
) -> AnalysisDetail:
    """One of the signed-in user's analyses. Anyone else's reads as not found."""
    return analysis_service.get_analysis(session, user, analysis_id)


@router.get("/{analysis_id}/image")
def read_analysis_image(
    analysis_id: uuid.UUID,
    user: CurrentUser,
    session: DbSession,
    storage: ImageStore,
    settings: Annotated[Settings, Depends(get_settings)],
) -> ImageLink:
    """A short-lived link to the photo of one of the user's own analyses."""
    return analysis_service.get_image_link(
        session, user, analysis_id, storage, settings.signed_url_ttl_seconds
    )


@router.delete("/{analysis_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_analysis(
    analysis_id: uuid.UUID, user: CurrentUser, session: DbSession, storage: ImageStore
) -> None:
    """Delete one of the user's analyses: gone from history and its photo removed."""
    analysis_service.delete_analysis(session, user, analysis_id, storage)
