"""Locally generated ES256 keys and tokens, so tests never call Supabase."""

import time
from typing import Any

import jwt
from cryptography.hazmat.primitives.asymmetric import ec

from app.core.security import TokenVerifier

ISSUER = "https://example-project.supabase.co/auth/v1"
AUDIENCE = "authenticated"
SUBJECT = "4f9b2c1e-0000-4000-8000-000000000001"

SIGNING_KEY = ec.generate_private_key(ec.SECP256R1())
OTHER_KEY = ec.generate_private_key(ec.SECP256R1())


def make_token(
    key: Any = SIGNING_KEY, algorithm: str = "ES256", **overrides: Any
) -> str:
    claims = {
        "iss": ISSUER,
        "aud": AUDIENCE,
        "sub": SUBJECT,
        "exp": int(time.time()) + 300,
    }
    claims.update(overrides)
    claims = {name: value for name, value in claims.items() if value is not None}
    return jwt.encode(claims, key, algorithm=algorithm)


def make_verifier() -> TokenVerifier:
    return TokenVerifier(ISSUER, AUDIENCE, lambda _token: SIGNING_KEY.public_key())
