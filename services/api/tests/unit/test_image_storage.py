"""Supabase Storage adapter: request shape, key safety, and error mapping."""

import json
import uuid

import httpx2 as httpx
import pytest

from app.api.dependencies import get_image_storage
from app.core.config import Settings
from app.core.exceptions import ServiceUnavailableError
from app.integrations.storage.image_storage import (
    StorageError,
    image_object_key,
    require_valid_key,
)
from app.integrations.storage.supabase_storage import SupabaseImageStorage

SUPABASE_URL = "https://example.supabase.co"
SECRET_KEY = "sb_secret_test_only"  # noqa: S105  (fake value, never sent anywhere)
ANALYSIS_ID = uuid.UUID("3f1c2a4e-8b7d-4e6f-9a1b-2c3d4e5f6a7b")
KEY = f"analyses/{ANALYSIS_ID}/original.jpg"


def storage_with(handler) -> SupabaseImageStorage:
    client = httpx.Client(transport=httpx.MockTransport(handler))
    return SupabaseImageStorage(SUPABASE_URL, SECRET_KEY, "lesion-images", client)


def test_object_key_is_built_only_from_the_analysis_id():
    assert image_object_key(ANALYSIS_ID, "image/jpeg") == KEY
    assert image_object_key(ANALYSIS_ID, "image/png").endswith("/original.png")


def test_unsupported_image_type_is_rejected():
    with pytest.raises(ValueError):
        image_object_key(ANALYSIS_ID, "image/gif")


@pytest.mark.parametrize(
    "bad_key",
    [
        "analyses/../secrets.txt",
        f"other/{ANALYSIS_ID}/original.jpg",
        f"analyses/{ANALYSIS_ID}/original.jpg/../x",
        f"/analyses/{ANALYSIS_ID}/original.jpg",
        "analyses/not-a-uuid/original.jpg",
    ],
)
def test_keys_outside_the_one_allowed_shape_never_reach_the_provider(bad_key):
    storage = storage_with(lambda request: pytest.fail("no request expected"))
    with pytest.raises(ValueError):
        require_valid_key(bad_key)
    with pytest.raises(ValueError):
        storage.signed_read_url(bad_key, 60)


def test_put_uploads_without_overwrite_and_authenticates_with_the_secret_key():
    seen: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(200, json={"Key": f"lesion-images/{KEY}"})

    storage_with(handler).put(KEY, b"jpeg-bytes", "image/jpeg")

    request = seen[0]
    assert request.method == "POST"
    assert str(request.url) == f"{SUPABASE_URL}/storage/v1/object/lesion-images/{KEY}"
    assert request.headers["x-upsert"] == "false"
    assert request.headers["content-type"] == "image/jpeg"
    assert request.headers["apikey"] == SECRET_KEY
    assert request.headers["authorization"] == f"Bearer {SECRET_KEY}"
    assert request.content == b"jpeg-bytes"


def test_delete_removes_exactly_one_key():
    seen: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(200, json=[])

    storage_with(handler).delete(KEY)

    assert seen[0].method == "DELETE"
    assert json.loads(seen[0].content) == {"prefixes": [KEY]}


def test_signed_read_url_is_short_lived_and_absolute():
    def handler(request: httpx.Request) -> httpx.Response:
        assert json.loads(request.content) == {"expiresIn": 600}
        return httpx.Response(
            200, json={"signedURL": f"/object/sign/lesion-images/{KEY}?token=abc"}
        )

    url = storage_with(handler).signed_read_url(KEY, 600)

    assert url == f"{SUPABASE_URL}/storage/v1/object/sign/lesion-images/{KEY}?token=abc"


@pytest.mark.parametrize("status", [400, 404, 409, 500])
def test_provider_errors_become_a_503_without_echoing_the_provider_body(status):
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(status, json={"message": f"detail {SECRET_KEY}"})

    with pytest.raises(StorageError) as raised:
        storage_with(handler).put(KEY, b"x", "image/jpeg")

    assert raised.value.status_code == 503
    assert SECRET_KEY not in str(raised.value)


def test_network_failure_becomes_a_storage_error():
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("unreachable", request=request)

    with pytest.raises(StorageError):
        storage_with(handler).delete(KEY)


def test_missing_signed_url_in_the_response_is_an_error():
    with pytest.raises(StorageError):
        storage_with(lambda request: httpx.Response(200, json={})).signed_read_url(
            KEY, 60
        )


@pytest.mark.parametrize("key", [None, ""])
def test_storage_is_unavailable_until_the_secret_key_is_configured(key):
    # "" is what an empty SUPABASE_SERVICE_ROLE_KEY= line in .env produces.
    settings = Settings(
        _env_file=None, supabase_url=SUPABASE_URL, supabase_service_role_key=key
    )
    with pytest.raises(ServiceUnavailableError):
        get_image_storage(settings)
