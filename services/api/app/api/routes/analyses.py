import uuid
from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    Header,
    Query,
    Response,
    UploadFile,
    status,
)

from app.api.dependencies import CurrentUser, DbSession, ImageStore, LoadedPredictor
from app.core.config import Settings, get_settings
from app.schemas.analysis import AnalysisDetail, AnalysisPage, ImageLink
from app.schemas.analysis_request import IntakeForm
from app.services import analysis_creation, analysis_service
from app.services.upload_validation import MAX_IMAGE_BYTES

DEFAULT_PAGE_SIZE = 20
MAX_PAGE_SIZE = 50


def no_store(response: Response) -> None:
    # Health data and signed links must not be kept by browsers or proxies.
    response.headers["Cache-Control"] = "no-store"


router = APIRouter(
    prefix="/analyses", tags=["analyses"], dependencies=[Depends(no_store)]
)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_analysis(  # noqa: PLR0913 (FastAPI injects each part separately)
    *,
    response: Response,
    image: Annotated[UploadFile, File(description="JPG or PNG, up to 10 MB")],
    intake: Annotated[IntakeForm, Form()],
    idempotency_key: Annotated[uuid.UUID, Header(alias="Idempotency-Key")],
    user: CurrentUser,
    session: DbSession,
    storage: ImageStore,
    predictor: LoadedPredictor,
) -> AnalysisDetail:
    """Analyze a photo with the intake answers and save the result.

    201 with the new analysis; 200 with the existing one when the same
    Idempotency-Key is sent again (a retried upload never runs twice).
    """
    # One byte over the limit is enough to know it is too large.
    image_bytes = image.file.read(MAX_IMAGE_BYTES + 1)
    submission = analysis_creation.Submission(image_bytes, intake, idempotency_key)
    analysis, created = analysis_creation.create_analysis(
        session, user, submission, predictor=predictor, storage=storage
    )
    if not created:
        response.status_code = status.HTTP_200_OK
    return analysis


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
