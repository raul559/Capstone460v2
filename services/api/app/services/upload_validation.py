"""Checks an uploaded photo before anything is stored or analyzed.

The type comes from the file's own bytes, never from the client's filename or
Content-Type. Full decoding happens later in preprocessing; here only the
header is read, which is enough to reject non-images and unusable sizes.
"""

import hashlib
import io
from dataclasses import dataclass

from PIL import Image, UnidentifiedImageError

from app.core.exceptions import (
    ImageTooLargeError,
    InvalidImageError,
    UnsupportedImageTypeError,
)

# Matches the lesion-images bucket limit (sql/0002_storage_buckets.sql).
MAX_IMAGE_BYTES = 10 * 1024 * 1024
# Smaller than this has too little detail to analyze; the model input is 224 px.
MIN_IMAGE_SIDE = 64
# Above current phone cameras (48 MP) and below Pillow's decompression-bomb limit.
MAX_IMAGE_PIXELS = 50_000_000

_SIGNATURES = {
    b"\xff\xd8\xff": ("image/jpeg", "JPEG"),
    b"\x89PNG\r\n\x1a\n": ("image/png", "PNG"),
}


@dataclass(frozen=True)
class ValidatedImage:
    data: bytes
    mime_type: str
    size_bytes: int
    sha256: str
    width: int
    height: int


def validate_upload(data: bytes) -> ValidatedImage:
    if len(data) > MAX_IMAGE_BYTES:
        raise ImageTooLargeError
    mime_type, pillow_format = _sniff_type(data)
    width, height = _read_dimensions(data, pillow_format)
    if min(width, height) < MIN_IMAGE_SIDE or width * height > MAX_IMAGE_PIXELS:
        raise InvalidImageError
    return ValidatedImage(
        data=data,
        mime_type=mime_type,
        size_bytes=len(data),
        sha256=hashlib.sha256(data).hexdigest(),
        width=width,
        height=height,
    )


def _sniff_type(data: bytes) -> tuple[str, str]:
    for signature, kind in _SIGNATURES.items():
        if data.startswith(signature):
            return kind
    raise UnsupportedImageTypeError


def _read_dimensions(data: bytes, pillow_format: str) -> tuple[int, int]:
    try:
        with Image.open(io.BytesIO(data), formats=[pillow_format]) as image:
            return image.size
    except (
        UnidentifiedImageError,
        Image.DecompressionBombError,
        OSError,
        SyntaxError,
    ) as error:
        raise InvalidImageError from error
