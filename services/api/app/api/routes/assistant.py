from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.dependencies import CurrentUser, DbSession, get_assistant_model
from app.api.routes.analyses import no_store
from app.integrations.assistant.assistant_model import AssistantModel
from app.schemas.assistant import AssistantReply, AssistantRequest
from app.services import assistant_service

router = APIRouter(
    prefix="/assistant", tags=["assistant"], dependencies=[Depends(no_store)]
)


@router.post("/messages")
def send_message(
    request: AssistantRequest,
    user: CurrentUser,
    session: DbSession,
    model: Annotated[AssistantModel, Depends(get_assistant_model)],
) -> AssistantReply:
    """Answer one chat message. Explains a saved result; never changes it."""
    return assistant_service.reply(session, user, request, model)
