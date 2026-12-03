import uuid
from collections.abc import Iterator
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from app.api.dependencies import get_token_verifier
from app.db.session import get_session
from app.main import app
from app.schemas.me import MeResponse
from app.services import user_service
from tests.token_helpers import SUBJECT, make_token, make_verifier

USER = SimpleNamespace(id=uuid.UUID("11111111-1111-4111-8111-111111111111"))


@pytest.fixture
def services(monkeypatch: pytest.MonkeyPatch) -> SimpleNamespace:
    """Real token verification; user_service and the database are stubbed."""
    fakes = SimpleNamespace(
        resolve_user=MagicMock(return_value=USER),
        get_me=MagicMock(side_effect=lambda _s, user: _me(user)),
        update_profile=MagicMock(
            side_effect=lambda _s, user, update: _me(
                user, update.first_name, update.last_name
            )
        ),
    )
    for name in ("resolve_user", "get_me", "update_profile"):
        monkeypatch.setattr(user_service, name, getattr(fakes, name))
    return fakes


@pytest.fixture
def client(services: SimpleNamespace) -> Iterator[TestClient]:
    app.dependency_overrides[get_token_verifier] = make_verifier
    app.dependency_overrides[get_session] = lambda: iter([MagicMock()])
    yield TestClient(app)
    app.dependency_overrides.clear()


def _me(user: SimpleNamespace, first: str | None = None, last: str | None = None):
    return MeResponse(id=user.id, role="patient", first_name=first, last_name=last)


def _auth(token: str | None = None) -> dict[str, str]:
    return {"Authorization": f"Bearer {token or make_token()}"}


def test_missing_token_is_401_with_structured_error(
    client: TestClient, services: SimpleNamespace
) -> None:
    response = client.get("/api/v2/me")

    assert response.status_code == 401
    assert response.headers["WWW-Authenticate"] == "Bearer"
    assert response.json() == {
        "error": {"code": "unauthorized", "message": "Sign in again to continue."}
    }
    services.resolve_user.assert_not_called()


def test_invalid_token_is_rejected_before_any_database_work(
    client: TestClient, services: SimpleNamespace
) -> None:
    response = client.get("/api/v2/me", headers=_auth("forged.token.value"))

    assert response.status_code == 401
    services.resolve_user.assert_not_called()


def test_me_uses_the_subject_from_the_verified_token(
    client: TestClient, services: SimpleNamespace
) -> None:
    response = client.get("/api/v2/me", headers=_auth())

    assert response.status_code == 200
    assert response.json()["id"] == str(USER.id)
    assert services.resolve_user.call_args.args[1] == SUBJECT


def test_profile_update_trims_and_clears_blank_names(
    client: TestClient, services: SimpleNamespace
) -> None:
    response = client.put(
        "/api/v2/me/profile",
        headers=_auth(),
        json={"first_name": "  Ada ", "last_name": "   "},
    )

    assert response.status_code == 200
    update = services.update_profile.call_args.args[2]
    assert (update.first_name, update.last_name) == ("Ada", None)


@pytest.mark.parametrize(
    "body",
    [
        {"first_name": "x" * 101},
        {"first_name": "Ada", "role": "admin"},
        {"first_name": "Ada", "user_id": str(uuid.uuid4())},
    ],
    ids=["name too long", "cannot set role", "cannot choose user"],
)
def test_profile_update_rejects_invalid_or_privileged_fields(
    client: TestClient, services: SimpleNamespace, body: dict[str, str]
) -> None:
    response = client.put("/api/v2/me/profile", headers=_auth(), json=body)

    assert response.status_code == 422
    services.update_profile.assert_not_called()
