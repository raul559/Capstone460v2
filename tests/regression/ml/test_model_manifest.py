"""The model manifest must agree with the code that reads the model's output.

A class-order mismatch would silently relabel every prediction, so the
manifest and intelligence.expert's label order are checked against each other
and against V1's CLASS_NAMES.
"""

import json
import re
from pathlib import Path

from intelligence.expert.types import LESION_LABELS

REPO_ROOT = Path(__file__).resolve().parents[3]
MANIFEST = json.loads(
    (REPO_ROOT / "models" / "manifest.json").read_text(encoding="utf-8")
)
V1_PREDICTOR = REPO_ROOT / "legacy" / "v1-flask" / "src" / "keras_predictor.py"


def test_manifest_class_order_matches_the_expert_system() -> None:
    assert tuple(MANIFEST["output"]["classes"]) == tuple(LESION_LABELS)


def test_manifest_class_order_matches_v1() -> None:
    match = re.search(
        r"CLASS_NAMES = (\[.*?\])", V1_PREDICTOR.read_text(encoding="utf-8")
    )
    assert match is not None
    assert MANIFEST["output"]["classes"] == json.loads(match.group(1))


def test_manifest_pins_the_artifact() -> None:
    artifact = MANIFEST["artifact"]
    assert re.fullmatch(r"[0-9a-f]{64}", artifact["sha256"])
    assert artifact["local_path"].startswith("models/artifacts/")
    assert MANIFEST["model_version"] == "resnet50-v4"
    assert artifact["download_url"].startswith("https://github.com/")
    assert artifact["download_url"].endswith("/" + artifact["file_name"])


def test_manifest_input_matches_v1_preprocessing() -> None:
    model_input = MANIFEST["input"]
    assert model_input["shape"] == [None, 224, 224, 3]
    assert model_input["dtype"] == "float32"
    assert model_input["value_range"] == [0, 255]
