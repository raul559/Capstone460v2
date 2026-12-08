"""List, photo link, and delete: HTTP contract with faked repository and storage."""

import uuid
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from app.api.dependencies import get_image_storage, get_token_verifier
from app.db.session import get_session
from app.main import app
from app.repositories import analysis_repository
from app.repositories.analysis_repository import DeletedAnalysis, SummaryRow
from app.services import user_service
from tests.fakes.image_storage import FakeImageStorage
from tests.token_helpers import make_token, make_verifier

USER = SimpleNamespace(id=uuid.UUID("11111111-1111-4111-8111-111111111111"))
ANALYSIS_ID = uuid.UUID("22222222-2222-4222-8222-222222222222")
OBJECT_KEY = f"analyses/{ANALYSIS_ID}/original.jpg"
NOW = datetime(2026, 12, 3, 18, 0, tzinfo=UTC)


def summary(minutes_ago: int) -> SummaryRow:
    return SummaryRow(
        id=uuid.uuid4(),
        status="completed",
        created_at=NOW - timedelta(minutes=minutes_ago),
        completed_at=NOW - timedelta(minutes=minutes_ago),
        risk_level="low_risk",
        has_image=True,
    )


@pytest.fixture
def storage() -> FakeImageStorage:
    return FakeImageStorage()


@pytest.fixture
def db() -> MagicMock:
    return MagicMock()


@pytest.fixture
def client(
    monkeypatch: pytest.MonkeyPatch, storage: FakeImageStorage, db: MagicMock
) -> Iterator[TestClient]:
    monkeypatch.setattr(user_service, "resolve_user", MagicMock(return_value=USER))
    app.dependency_overrides[get_token_verifier] = make_verifier

    def session_override() -> Iterator[MagicMock]:
        yield db

    app.dependency_overrides[get_session] = session_override
    app.dependency_overrides[get_image_storage] = lambda: storage
    yield TestClient(app)
    app.dependency_overrides.clear()


def auth() -> dict[str, str]:
    return {"Authorization": f"Bearer {make_token()}"}


# --- list ---------------------------------------------------------------------


@pytest.mark.parametrize("path", ["", f"/{ANALYSIS_ID}/image"])
def test_endpoints_require_sign_in(client: TestClient, path: str) -> None:
    assert client.get(f"/api/v2/analyses{path}").status_code == 401
    assert client.delete(f"/api/v2/analyses/{ANALYSIS_ID}").status_code == 401


def test_list_returns_a_page_and_a_cursor_when_more_exist(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    lookup = MagicMock(return_value=[summary(1), summary(2), summary(3)])
    monkeypatch.setattr(analysis_repository, "list_owned_analyses", lookup)

    response = client.get("/api/v2/analyses?limit=2", headers=auth())

    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    body = response.json()
    assert len(body["items"]) == 2
    assert body["next_cursor"]
    _, user_id, after, limit = lookup.call_args.args
    assert (user_id, after, limit) == (USER.id, None, 3)  # one extra row to peek


def test_last_page_has_no_cursor(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(
        analysis_repository, "list_owned_analyses", MagicMock(return_value=[summary(1)])
    )

    body = client.get("/api/v2/analyses?limit=2", headers=auth()).json()

    assert body["next_cursor"] is None


@pytest.mark.parametrize("limit", [0, 51])
def test_page_size_is_bounded(client: TestClient, limit: int) -> None:
    assert (
        client.get(f"/api/v2/analyses?limit={limit}", headers=auth()).status_code == 422
    )


def test_a_bad_cursor_is_a_structured_400(client: TestClient) -> None:
    response = client.get("/api/v2/analyses?cursor=garbage", headers=auth())

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_cursor"


# --- photo link ----------------------------------------------------------------


def test_photo_link_is_signed_only_after_the_ownership_check(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, storage: FakeImageStorage
) -> None:
    lookup = MagicMock(return_value=(True, OBJECT_KEY))
    monkeypatch.setattr(analysis_repository, "get_owned_image_key", lookup)

    response = client.get(f"/api/v2/analyses/{ANALYSIS_ID}/image", headers=auth())

    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    assert lookup.call_args.args[1:] == (USER.id, ANALYSIS_ID)
    assert storage.signed == [(OBJECT_KEY, 600)]
    assert OBJECT_KEY in response.json()["url"]


def test_someone_elses_photo_is_not_found_and_never_signed(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, storage: FakeImageStorage
) -> None:
    monkeypatch.setattr(
        analysis_repository,
        "get_owned_image_key",
        MagicMock(return_value=(False, None)),
    )

    response = client.get(f"/api/v2/analyses/{ANALYSIS_ID}/image", headers=auth())

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "analysis_not_found"
    assert storage.signed == []


def test_an_analysis_without_a_stored_photo_says_so(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(
        analysis_repository, "get_owned_image_key", MagicMock(return_value=(True, None))
    )

    response = client.get(f"/api/v2/analyses/{ANALYSIS_ID}/image", headers=auth())

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "image_not_found"


# --- delete --------------------------------------------------------------------


def test_delete_commits_then_removes_the_photo(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    storage: FakeImageStorage,
    db: MagicMock,
) -> None:
    mark = MagicMock(return_value=DeletedAnalysis(OBJECT_KEY))
    monkeypatch.setattr(analysis_repository, "mark_deleted", mark)

    response = client.delete(f"/api/v2/analyses/{ANALYSIS_ID}", headers=auth())

    assert response.status_code == 204
    assert mark.call_args.args[1:] == (USER.id, ANALYSIS_ID)
    db.commit.assert_called_once()
    assert storage.deleted == [OBJECT_KEY]


def test_delete_still_succeeds_when_photo_removal_fails(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, db: MagicMock
) -> None:
    app.dependency_overrides[get_image_storage] = lambda: FakeImageStorage(fail=True)
    monkeypatch.setattr(
        analysis_repository,
        "mark_deleted",
        MagicMock(return_value=DeletedAnalysis(OBJECT_KEY)),
    )

    response = client.delete(f"/api/v2/analyses/{ANALYSIS_ID}", headers=auth())

    # The user's delete took effect; the purge job retries the photo (D5).
    assert response.status_code == 204
    db.commit.assert_called_once()


def test_deleting_someone_elses_analysis_is_not_found_and_touches_nothing(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    storage: FakeImageStorage,
    db: MagicMock,
) -> None:
    monkeypatch.setattr(
        analysis_repository, "mark_deleted", MagicMock(return_value=None)
    )

    response = client.delete(f"/api/v2/analyses/{ANALYSIS_ID}", headers=auth())

    assert response.status_code == 404
    db.commit.assert_not_called()
    assert storage.deleted == []
