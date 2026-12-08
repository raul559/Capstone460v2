"""Small generated photos for tests: no real lesion images in the repository."""

import io

from PIL import Image


def make_photo(image_format: str = "JPEG", size: tuple[int, int] = (300, 200)) -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", size, (150, 90, 70)).save(buffer, format=image_format)
    return buffer.getvalue()
