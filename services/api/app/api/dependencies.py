from functools import lru_cache
from typing import Annotated

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.exceptions import (
    AssistantUnavailableError,
    AuthenticationError,
    ModelUnavailableError,
    ServiceUnavailableError,
)
from app.core.security import TokenVerifier, jwks_signing_key_resolver
from app.db.models.user import User
from app.db.session import get_session
from app.integrations.assistant.assistant_model import AssistantModel
from app.integrations.assistant.gemini import GeminiAssistantModel
from app.integrations.storage.image_storage import ImageStorage
from app.integrations.storage.supabase_storage import SupabaseImageStorage
from app.services import user_service
from app.services.analysis_pipeline import ImagePredictor

# auto_error=False: a missing token gets the app's structured 401,
# not FastAPI's default error.
_bearer_scheme = HTTPBearer(auto_error=False)


def get_token_verifier(
    settings: Annotated[Settings, Depends(get_settings)],
) -> TokenVerifier:
    issuer = settings.auth_issuer
    if issuer is None:
        raise ServiceUnavailableError
    return TokenVerifier(
        issuer, settings.jwt_audience, jwks_signing_key_resolver(issuer)
    )


def get_verified_subject(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(_bearer_scheme)
    ],
    verifier: Annotated[TokenVerifier, Depends(get_token_verifier)],
) -> str:
    """The identity provider's user ID, taken only from a verified token.

    Never from a client-supplied field.
    """
    if credentials is None:
        raise AuthenticationError
    return verifier.verify(credentials.credentials)


def get_current_user(
    subject: Annotated[str, Depends(get_verified_subject)],
    session: Annotated[Session, Depends(get_session)],
) -> User:
    # Declared after get_verified_subject, so an invalid token is rejected
    # before any database work happens.
    return user_service.resolve_user(session, subject)


@lru_cache
def _supabase_image_storage(
    supabase_url: str, secret_key: str, bucket: str
) -> SupabaseImageStorage:
    # One adapter (and HTTP connection pool) per configuration, reused across requests.
    return SupabaseImageStorage(supabase_url, secret_key, bucket)


def get_image_storage(
    settings: Annotated[Settings, Depends(get_settings)],
) -> ImageStorage:
    """The private image store. Overridden with a fake in tests."""
    # An empty value in .env ("SUPABASE_SERVICE_ROLE_KEY=") counts as not configured.
    key = settings.supabase_service_role_key
    secret = key.get_secret_value() if key is not None else ""
    if not settings.supabase_url or not secret:
        raise ServiceUnavailableError
    return _supabase_image_storage(
        settings.supabase_url, secret, settings.supabase_storage_bucket
    )


def get_predictor(request: Request) -> ImagePredictor:
    """The model loaded once at startup (app.main). Overridden with a fake in tests."""
    predictor = getattr(request.app.state, "predictor", None)
    if predictor is None:
        raise ModelUnavailableError
    return predictor


@lru_cache
def _gemini_model(
    api_key: str, model: str, timeout_seconds: float
) -> GeminiAssistantModel:
    # One adapter (and HTTP connection pool) per configuration, reused across requests.
    return GeminiAssistantModel(api_key, model, timeout_seconds)


def get_assistant_model(
    settings: Annotated[Settings, Depends(get_settings)],
) -> AssistantModel:
    """The language model behind the assistant. Overridden with a fake in tests."""
    key = settings.gemini_api_key
    secret = key.get_secret_value() if key is not None else ""
    if not secret:
        raise AssistantUnavailableError
    return _gemini_model(
        secret, settings.gemini_model, settings.assistant_timeout_seconds
    )


CurrentUser = Annotated[User, Depends(get_current_user)]
DbSession = Annotated[Session, Depends(get_session)]
ImageStore = Annotated[ImageStorage, Depends(get_image_storage)]
LoadedPredictor = Annotated[ImagePredictor, Depends(get_predictor)]
