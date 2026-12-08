"""Records what the V1 model pipeline outputs on V1's test images, by running V1.

The output (fixtures/v1_model_reference.json) is the reference the V2 port in
intelligence/ml/ must match: V1's preprocessed pixels (as a SHA-256, so V2
preprocessing can be checked without TensorFlow) and the model's seven
probabilities per image. V1's KerasResNetPredictor is imported read-only from
legacy/v1-flask/src; only its model path is pointed at the pinned local copy.

Needs TensorFlow and the model file (models/README.md). Regenerate with:

    intelligence/.venv/Scripts/python tests/regression/ml/v1_model_reference.py
"""

import contextlib
import hashlib
import io
import json
import platform
import sys
from pathlib import Path
from types import ModuleType
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[3]
V1_SRC = REPO_ROOT / "legacy" / "v1-flask" / "src"
TEST_IMAGE_DIR = REPO_ROOT / "legacy" / "v1-flask" / "tests" / "test_images"
MANIFEST_PATH = REPO_ROOT / "models" / "manifest.json"
FIXTURE_PATH = Path(__file__).parent / "fixtures" / "v1_model_reference.json"
EXIF_ORIENTATION_TAG = 274
V1_TOP_K = 3


def load_manifest() -> dict[str, Any]:
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def reference_image_paths() -> list[Path]:
    return sorted(p for p in TEST_IMAGE_DIR.iterdir() if p.suffix in {".jpg", ".png"})


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def load_v1_predictor(model_path: Path) -> Any:  # V1 class, untyped
    """V1's predictor, imported the way V1 imports it, reading the pinned model."""
    if str(V1_SRC) not in sys.path:
        sys.path.insert(0, str(V1_SRC))
    import keras_predictor  # noqa: PLC0415

    module: ModuleType = keras_predictor
    module.MODEL_PATH = model_path  # V1 hard-codes a path from its old layout
    with contextlib.redirect_stdout(io.StringIO()):  # V1 prints debug lines
        return module.KerasResNetPredictor()


def image_record(predictor: Any, path: Path) -> dict[str, Any]:
    """What V1 does with one image: its preprocessed tensor and predictions."""
    from PIL import Image  # noqa: PLC0415

    image_bytes = path.read_bytes()
    with Image.open(io.BytesIO(image_bytes)) as image:
        source = {
            "format": image.format,
            "mode": image.mode,
            "size": list(image.size),
            "exif_orientation": image.getexif().get(EXIF_ORIENTATION_TAG),
        }
    pixels = predictor._preprocess_one(image_bytes)  # V1 internals
    batch = predictor._preprocess_batch([image_bytes])
    probabilities = predictor.model.predict(batch, verbose=0)[0]
    with contextlib.redirect_stdout(io.StringIO()):
        top_k = predictor.predict_topk(image_bytes, k=V1_TOP_K)
    return {
        "file": path.name,
        "file_sha256": sha256_hex(image_bytes),
        "source": source,
        "v1_preprocessed": {
            "shape": list(pixels.shape),
            "dtype": str(pixels.dtype),
            "sha256": sha256_hex(pixels.tobytes()),
            "mean": float(pixels.mean()),
        },
        "probabilities": [float(p) for p in probabilities],
        "v1_top_k": top_k,
    }


def environment() -> dict[str, str]:
    import keras  # noqa: PLC0415
    import numpy  # noqa: PLC0415
    import PIL  # noqa: PLC0415
    import tensorflow  # noqa: PLC0415

    return {
        "python": platform.python_version(),
        "platform": platform.platform(terse=True),
        "tensorflow": tensorflow.__version__,
        "keras": keras.__version__,
        "numpy": numpy.__version__,
        "pillow": PIL.__version__,
    }


def capture() -> dict[str, Any]:
    manifest = load_manifest()
    artifact = manifest["artifact"]
    model_path = REPO_ROOT / artifact["local_path"]
    if sha256_hex(model_path.read_bytes()) != artifact["sha256"]:
        raise SystemExit("Model file does not match models/manifest.json")
    predictor = load_v1_predictor(model_path)
    return {
        "description": "V1 model pipeline outputs on V1's test images",
        "model_version": manifest["model_version"],
        "model_sha256": artifact["sha256"],
        "classes": manifest["output"]["classes"],
        "environment": environment(),
        "images": [image_record(predictor, p) for p in reference_image_paths()],
    }


def main() -> None:
    FIXTURE_PATH.parent.mkdir(exist_ok=True)
    FIXTURE_PATH.write_text(
        json.dumps(capture(), indent=2) + "\n", encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    main()
