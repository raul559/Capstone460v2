"""Supabase Storage adapter: the only code that calls the Storage REST API."""

import httpx2 as httpx

from app.integrations.storage.image_storage import StorageError, require_valid_key

DEFAULT_TIMEOUT_SECONDS = 15.0


class SupabaseImageStorage:
    """Implements ImageStorage against one private Supabase bucket.

    Authenticates with the project's secret (service-role) key, sent the way the
    Supabase SDKs send it: `apikey` plus `Authorization: Bearer`. The key is
    server-only (ADR 0002) and never appears in errors or logs.
    """

    def __init__(
        self,
        supabase_url: str,
        secret_key: str,
        bucket: str,
        client: httpx.Client | None = None,
    ) -> None:
        self._storage_url = f"{supabase_url.rstrip('/')}/storage/v1"
        self._bucket = bucket
        self._client = client or httpx.Client(timeout=DEFAULT_TIMEOUT_SECONDS)
        self._headers = {"apikey": secret_key, "Authorization": f"Bearer {secret_key}"}

    def put(self, object_key: str, data: bytes, mime_type: str) -> None:
        key = require_valid_key(object_key)
        self._send(
            "POST",
            f"/object/{self._bucket}/{key}",
            content=data,
            # x-upsert false: a key collision is an error, never a silent overwrite.
            headers={"Content-Type": mime_type, "x-upsert": "false"},
        )

    def delete(self, object_key: str) -> None:
        key = require_valid_key(object_key)
        self._send("DELETE", f"/object/{self._bucket}", json={"prefixes": [key]})

    def signed_read_url(self, object_key: str, expires_in_seconds: int) -> str:
        key = require_valid_key(object_key)
        response = self._send(
            "POST",
            f"/object/sign/{self._bucket}/{key}",
            json={"expiresIn": expires_in_seconds},
        )
        signed_path = response.json().get("signedURL")
        if not isinstance(signed_path, str) or not signed_path.startswith("/"):
            raise StorageError("Storage returned no signed URL")
        return f"{self._storage_url}{signed_path}"

    def _send(
        self,
        method: str,
        path: str,
        headers: dict[str, str] | None = None,
        content: bytes | None = None,
        json: object | None = None,
    ) -> httpx.Response:
        try:
            response = self._client.request(
                method,
                f"{self._storage_url}{path}",
                headers={**self._headers, **(headers or {})},
                content=content,
                json=json,
            )
        except httpx.HTTPError as error:
            raise StorageError("Storage request failed") from error
        if response.is_error:
            # Status only: the provider's body could echo request details.
            raise StorageError(f"Storage returned HTTP {response.status_code}")
        return response
