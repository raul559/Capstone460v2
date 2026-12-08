from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.exceptions import AuthenticationError, ServiceUnavailableError
from app.core.security import TokenVerifier, jwks_signing_key_resolver
from app.db.models.user import User
from app.db.session import get_session
from app.services import user_service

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


CurrentUser = Annotated[User, Depends(get_current_user)]
DbSession = Annotated[Session, Depends(get_session)]
