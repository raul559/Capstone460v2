from collections.abc import Callable
from functools import lru_cache

import jwt
from jwt import PyJWKClient, PyJWKClientConnectionError

from app.core.exceptions import AuthenticationError, ServiceUnavailableError

# Supabase asymmetric signing keys (ADR 0004). HS256 is deliberately absent, so
# a token signed with a shared secret can never be accepted (algorithm confusion).
ALLOWED_ALGORITHMS = ["ES256", "RS256"]
# Supabase caches its key set for 10 minutes; caching longer would delay key revocation.
JWKS_CACHE_SECONDS = 600

SigningKeyResolver = Callable[[str], object]


class TokenVerifier:
    """Verifies a Supabase Auth access token and returns the user's ID (`sub`)."""

    def __init__(
        self, issuer: str, audience: str, resolve_signing_key: SigningKeyResolver
    ) -> None:
        self._issuer = issuer
        self._audience = audience
        self._resolve_signing_key = resolve_signing_key

    def verify(self, token: str) -> str:
        try:
            key = self._resolve_signing_key(token)
            claims = jwt.decode(
                token,
                key,
                algorithms=ALLOWED_ALGORITHMS,
                audience=self._audience,
                issuer=self._issuer,
                options={"require": ["exp", "iss", "aud", "sub"]},
            )
        except PyJWKClientConnectionError as error:
            raise ServiceUnavailableError from error
        except jwt.PyJWTError as error:
            raise AuthenticationError from error

        subject = claims.get("sub")
        if not isinstance(subject, str) or not subject:
            raise AuthenticationError
        return subject


@lru_cache
def jwks_signing_key_resolver(issuer: str) -> SigningKeyResolver:
    """Resolves the signing key for a token from the issuer's published key set."""
    client = PyJWKClient(
        f"{issuer}/.well-known/jwks.json", cache_keys=True, lifespan=JWKS_CACHE_SECONDS
    )
    return lambda token: client.get_signing_key_from_jwt(token).key
