"""Turns uploaded image bytes into the model's input (preprocessing version preproc-v1).

Behavior-sensitive. preproc-v1 is V1's preprocessing plus one intentional
change (ADR 0005): photos are rotated upright from their EXIF orientation
before resizing. Otherwise it matches V1 pixel for pixel: RGB (an alpha
channel is dropped, not composited, as V1 does), 224x224 bicubic resize, raw
0-255 float32. ResNet50 preprocess_input is inside the model, so it is not
applied here. Any change needs a new PREPROCESSING_VERSION and new fixtures.
"""

import io

import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError

from intelligence.ml.exceptions import InvalidImageError

PREPROCESSING_VERSION = "preproc-v1"
INPUT_SIZE = (224, 224)  # (width, height), from models/manifest.json
INPUT_DTYPE = np.float32

_DECODE_ERRORS = (
    UnidentifiedImageError,
    Image.DecompressionBombError,
    OSError,  # truncated or corrupt data
    SyntaxError,  # malformed headers in some Pillow decoders
)


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """Return a (224, 224, 3) float32 RGB array with values in 0..255."""
    try:
        with Image.open(io.BytesIO(image_bytes)) as image:
            image.load()  # decode now so corrupt data fails here, not later
            upright = ImageOps.exif_transpose(image)
            rgb = upright.convert("RGB")
    except _DECODE_ERRORS as error:
        raise InvalidImageError("Could not decode the image") from error
    resized = rgb.resize(INPUT_SIZE, resample=Image.Resampling.BICUBIC)
    return np.asarray(resized, dtype=INPUT_DTYPE)
