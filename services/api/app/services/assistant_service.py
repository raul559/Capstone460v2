"""Use case: answer one chat message about a result, a condition, or skin health.

The deterministic result is read from the database under the caller's account
and passed to the model as context; the model only explains it (ADR 0003,
CLAUDE.md). Nothing is stored: chat text is health information, and keeping it
needs its own approval. Only provider, model, prompt version and timing are
logged, never message text.
"""

import logging
import time

from sqlalchemy.orm import Session

from app.core.exceptions import AssistantUnavailableError
from app.db.models.user import User
from app.integrations.assistant.assistant_model import (
    AssistantBlockedError,
    AssistantModel,
    AssistantModelError,
    ModelTurn,
)
from app.schemas.assistant import AssistantReply, AssistantRequest, ChatTurn
from app.services import analysis_service
from app.services.assistant_prompt import (
    GENERAL_CONTEXT,
    PROMPT_VERSION,
    describe_analysis,
    describe_condition,
    system_instruction,
)

logger = logging.getLogger(__name__)

# Shown when the provider's safety filters decline; never a partial answer.
DECLINED_REPLY = (
    "I can't help with that one. For questions about your own health, please "
    "talk to a dermatologist or another qualified clinician."
)


def reply(
    session: Session, user: User, request: AssistantRequest, model: AssistantModel
) -> AssistantReply:
    context = context_for(session, user, request)
    turns = to_model_turns(request.history, request.message)
    started = time.perf_counter()
    try:
        text = model.generate(system_instruction(context), turns)
    except AssistantBlockedError:
        text = DECLINED_REPLY
    except AssistantModelError as error:
        logger.warning(
            "Assistant unavailable (%s, %s): %s", model.provider, model.model, error
        )
        raise AssistantUnavailableError from None
    logger.info(
        "Assistant replied (%s, %s, %s) in %.1f s",
        model.provider,
        model.model,
        PROMPT_VERSION,
        time.perf_counter() - started,
    )
    return AssistantReply(
        reply=text,
        provider=model.provider,
        model=model.model,
        prompt_version=PROMPT_VERSION,
    )


def context_for(session: Session, user: User, request: AssistantRequest) -> str:
    """What the chat is about, always built from server data."""
    if request.analysis_id is not None:
        # Ownership-checked: another user's or a deleted analysis raises 404.
        analysis = analysis_service.get_analysis(session, user, request.analysis_id)
        return describe_analysis(analysis)
    if request.condition is not None:
        return describe_condition(request.condition)
    return GENERAL_CONTEXT


def to_model_turns(history: list[ChatTurn], message: str) -> list[ModelTurn]:
    """The conversation in the provider's shape: starts with the user, roles alternate.

    The app's opening message comes from the assistant and the context already
    covers it, so leading assistant turns are dropped. Consecutive turns from
    the same side are joined.
    """
    turns: list[ModelTurn] = []
    for turn in [*history, ChatTurn(role="user", text=message)]:
        role = "user" if turn.role == "user" else "model"
        if not turns and role == "model":
            continue
        if turns and turns[-1].role == role:
            turns[-1] = ModelTurn(role, f"{turns[-1].text}\n\n{turn.text}")
        else:
            turns.append(ModelTurn(role, turn.text))
    return turns
