"""The storage interface the rest of the API depends on (ADR 0002).

Services call `ImageStorage`; only the adapter in this package talks to the
provider, so tests use a fake and the provider can change without touching
services or routes.
"""

import re
import uuid
from typing import Protocol

from app.core.exceptions import ServiceUnavailableError

# Matches the lesion-images bucket limits and the analyses.image_mime_type
# check constraint (services/api/sql/0001_initial_schema.sql).
EXTENSION_BY_MIME_TYPE = {"image/jpeg": "jpg", "image/png": "png"}

# The only key shape the API ever writes or reads. Anything else (other
# folders, "..", extra slashes) is rejected before it reaches the provider.
_OBJECT_KEY_PATTERN = re.compile(
    r"^analyses/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"
    r"/original\.(jpg|png)$"
)


class StorageError(ServiceUnavailableError):
    """A storage operation failed. Reaches the client as the standard 503 body;
    the detail in the exception message is for logs only."""


def image_object_key(analysis_id: uuid.UUID, mime_type: str) -> str:
    """Object key for an analysis photo: derived from its UUID only, no user data."""
    extension = EXTENSION_BY_MIME_TYPE.get(mime_type)
    if extension is None:
        raise ValueError(f"Unsupported image type: {mime_type}")
    return f"analyses/{analysis_id}/original.{extension}"


def require_valid_key(object_key: str) -> str:
    if not _OBJECT_KEY_PATTERN.fullmatch(object_key):
        raise ValueError("Invalid image object key")
    return object_key


class ImageStorage(Protocol):
    """Private image storage. Never creates public objects or public URLs."""

    def put(self, object_key: str, data: bytes, mime_type: str) -> None:
        """Store a new object; fails rather than overwrite an existing one."""
        ...

    def delete(self, object_key: str) -> None:
        """Remove an object; deleting a missing object is not an error."""
        ...

    def signed_read_url(self, object_key: str, expires_in_seconds: int) -> str:
        """A short-lived URL to read one object. Call only after an ownership check."""
        ...
