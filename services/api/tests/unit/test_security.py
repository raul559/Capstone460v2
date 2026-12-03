import time

import pytest

from app.core.exceptions import AuthenticationError
from tests.token_helpers import OTHER_KEY, SUBJECT, make_token, make_verifier


def test_valid_token_returns_subject() -> None:
    assert make_verifier().verify(make_token()) == SUBJECT


@pytest.mark.parametrize(
    ("description", "token"),
    [
        ("expired", make_token(exp=int(time.time()) - 10)),
        ("wrong audience", make_token(aud="anon")),
        ("wrong issuer", make_token(iss="https://attacker.example/auth/v1")),
        ("signed by another key", make_token(key=OTHER_KEY)),
        ("missing subject", make_token(sub=None)),
        ("missing expiry", make_token(exp=None)),
        ("shared-secret HS256 token", make_token(key="k" * 32, algorithm="HS256")),
        ("not a JWT", "not-a-token"),
    ],
)
def test_invalid_tokens_are_rejected(description: str, token: str) -> None:
    with pytest.raises(AuthenticationError):
        make_verifier().verify(token)
