import hashlib
import io

import pytest
from PIL import Image

from app.core.exceptions import (
    ImageTooLargeError,
    InvalidImageError,
    UnsupportedImageTypeError,
)
from app.services import upload_validation
from app.services.upload_validation import (
    MAX_IMAGE_BYTES,
    MIN_IMAGE_SIDE,
    validate_upload,
)


def encode(size: tuple[int, int], image_format: str) -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", size, (120, 80, 60)).save(buffer, format=image_format)
    return buffer.getvalue()


@pytest.mark.parametrize(
    ("image_format", "mime_type"), [("JPEG", "image/jpeg"), ("PNG", "image/png")]
)
def test_accepts_jpeg_and_png(image_format: str, mime_type: str) -> None:
    data = encode((300, 200), image_format)
    image = validate_upload(data)
    assert image.mime_type == mime_type
    assert (image.width, image.height) == (300, 200)
    assert image.size_bytes == len(data)
    assert image.sha256 == hashlib.sha256(data).hexdigest()


def test_type_comes_from_the_bytes_not_the_client() -> None:
    # A GIF, whatever the client calls it, is refused.
    with pytest.raises(UnsupportedImageTypeError):
        validate_upload(encode((300, 200), "GIF"))


@pytest.mark.parametrize("data", [b"", b"%PDF-1.7 not a photo", b"GIF89a...."])
def test_non_images_are_unsupported(data: bytes) -> None:
    with pytest.raises(UnsupportedImageTypeError):
        validate_upload(data)


def test_over_10_mb_is_refused_before_anything_else() -> None:
    with pytest.raises(ImageTooLargeError):
        validate_upload(b"\xff\xd8\xff" + b"\x00" * MAX_IMAGE_BYTES)


def test_jpeg_signature_with_garbage_is_invalid() -> None:
    with pytest.raises(InvalidImageError):
        validate_upload(b"\xff\xd8\xff" + b"\x00" * 100)


@pytest.mark.parametrize("size", [(MIN_IMAGE_SIDE - 1, 300), (300, MIN_IMAGE_SIDE - 1)])
def test_too_small_is_invalid(size: tuple[int, int]) -> None:
    with pytest.raises(InvalidImageError):
        validate_upload(encode(size, "PNG"))


def test_exactly_the_minimum_side_is_accepted() -> None:
    assert validate_upload(encode((MIN_IMAGE_SIDE, MIN_IMAGE_SIDE), "PNG"))


def test_too_many_pixels_is_invalid(monkeypatch: pytest.MonkeyPatch) -> None:
    # A real 50 MP image is slow to build, so lower the cap instead: this
    # image is valid in every other way, so only the pixel cap can reject it.
    monkeypatch.setattr(upload_validation, "MAX_IMAGE_PIXELS", 300 * 200 - 1)
    with pytest.raises(InvalidImageError):
        validate_upload(encode((300, 200), "PNG"))
    monkeypatch.setattr(upload_validation, "MAX_IMAGE_PIXELS", 300 * 200)
    assert validate_upload(encode((300, 200), "PNG"))
