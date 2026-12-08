"""In-memory ImageStorage for tests (ADR 0002): same interface, no network."""

from app.integrations.storage.image_storage import StorageError, require_valid_key


class FakeImageStorage:
    def __init__(self, fail: bool = False) -> None:
        self.objects: dict[str, bytes] = {}
        self.deleted: list[str] = []
        self.signed: list[tuple[str, int]] = []
        self.fail = fail

    def put(self, object_key: str, data: bytes, mime_type: str) -> None:
        self._check(object_key)
        self.objects[object_key] = data

    def delete(self, object_key: str) -> None:
        self._check(object_key)
        self.objects.pop(object_key, None)
        self.deleted.append(object_key)

    def signed_read_url(self, object_key: str, expires_in_seconds: int) -> str:
        self._check(object_key)
        self.signed.append((object_key, expires_in_seconds))
        return f"https://storage.test/signed/{object_key}?expires={expires_in_seconds}"

    def _check(self, object_key: str) -> None:
        require_valid_key(object_key)
        if self.fail:
            raise StorageError("fake storage failure")
