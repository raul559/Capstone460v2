"""preproc-v1 must equal V1's preprocessing pixel for pixel, except EXIF rotation.

V1's preprocessed tensors are recorded as SHA-256 digests in
fixtures/v1_model_reference.json, so this runs without TensorFlow.
"""

import hashlib
import io
import json

import numpy as np
import pytest
from PIL import Image

from intelligence.ml import PREPROCESSING_VERSION, InvalidImageError, preprocess_image
from tests.regression.ml.v1_model_reference import FIXTURE_PATH, TEST_IMAGE_DIR

REFERENCE = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
IMAGES = REFERENCE["images"]
EXIF_ORIENTATION_TAG = 274
# EXIF orientation -> how a camera stores an upright scene's pixels for that
# tag (Pillow's ROTATE_90 is counter-clockwise). The tag tells viewers to undo it.
STORED_FOR_ORIENTATION = {
    3: Image.Transpose.ROTATE_180,
    6: Image.Transpose.ROTATE_90,  # viewer must turn it 90 degrees clockwise
    8: Image.Transpose.ROTATE_270,  # viewer must turn it 90 degrees counter-clockwise
}


@pytest.mark.parametrize("image", IMAGES, ids=[i["file"] for i in IMAGES])
def test_matches_v1_pixel_for_pixel(image: dict) -> None:
    pixels = preprocess_image((TEST_IMAGE_DIR / image["file"]).read_bytes())
    expected = image["v1_preprocessed"]
    assert list(pixels.shape) == expected["shape"]
    assert str(pixels.dtype) == expected["dtype"]
    assert hashlib.sha256(pixels.tobytes()).hexdigest() == expected["sha256"]


def _photo_with_orientation(upright: Image.Image, orientation: int) -> bytes:
    """Encode `upright` as a phone would: stored turned, with an EXIF tag."""
    stored = upright.transpose(STORED_FOR_ORIENTATION[orientation])
    exif = Image.Exif()
    exif[EXIF_ORIENTATION_TAG] = orientation
    buffer = io.BytesIO()
    stored.save(buffer, format="PNG", exif=exif)  # lossless, so pixels compare exactly
    return buffer.getvalue()


def _asymmetric_image() -> Image.Image:
    """Tall image with a bright top-left corner, so any rotation is visible."""
    pixels = np.zeros((120, 80, 3), dtype=np.uint8)
    pixels[:30, :20] = (250, 40, 40)
    pixels[90:, 60:] = (40, 40, 250)
    return Image.fromarray(pixels)


def _png_bytes(image: Image.Image) -> bytes:
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


@pytest.mark.parametrize("orientation", sorted(STORED_FOR_ORIENTATION))
def test_rotates_exif_tagged_photos_upright(orientation: int) -> None:
    """Intentional change from V1 (ADR 0005): V1 ignored EXIF orientation."""
    upright = _asymmetric_image()
    tagged = _photo_with_orientation(upright, orientation)
    expected = preprocess_image(_png_bytes(upright))
    assert np.array_equal(preprocess_image(tagged), expected)


def test_drops_alpha_like_v1() -> None:
    """V1 behavior kept in preproc-v1: transparent pixels keep their RGB values."""
    rgba = np.zeros((10, 10, 4), dtype=np.uint8)
    rgba[..., :3] = (200, 100, 50)  # fully transparent, colour still stored
    pixels = preprocess_image(_png_bytes(Image.fromarray(rgba, mode="RGBA")))
    assert np.allclose(pixels, (200.0, 100.0, 50.0))


@pytest.mark.parametrize(
    "data",
    [b"", b"not an image", b"\x89PNG\r\n\x1a\n" + b"\x00" * 40],
    ids=["empty", "text", "png-header-only"],
)
def test_undecodable_bytes_raise_invalid_image(data: bytes) -> None:
    with pytest.raises(InvalidImageError):
        preprocess_image(data)


def test_truncated_jpeg_raises_invalid_image() -> None:
    data = (TEST_IMAGE_DIR / "Severe_Bcc.jpg").read_bytes()
    with pytest.raises(InvalidImageError):
        preprocess_image(data[: len(data) // 2])


def test_version_is_recorded() -> None:
    assert PREPROCESSING_VERSION == "preproc-v1"
