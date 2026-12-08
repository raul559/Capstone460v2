"""Checks the V1 model reference (fixtures/v1_model_reference.json).

The first tests need only the standard library, so they run in CI: the
fixture belongs to the pinned model and to unchanged test images, and its
numbers are internally consistent. The last test re-runs V1 with TensorFlow
and the model file, and skips when either is missing.
"""

import hashlib
import importlib.util
import json
import math
from pathlib import Path

import pytest

from tests.regression.ml.v1_model_reference import (
    FIXTURE_PATH,
    REPO_ROOT,
    load_manifest,
    reference_image_paths,
)

REFERENCE = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
MANIFEST = load_manifest()
IMAGES = REFERENCE["images"]
IMAGE_IDS = [image["file"] for image in IMAGES]
# CPU float results can differ in the last digits across machines and builds.
PROBABILITY_TOLERANCE = 1e-5


def test_reference_belongs_to_the_pinned_model() -> None:
    assert REFERENCE["model_version"] == MANIFEST["model_version"]
    assert REFERENCE["model_sha256"] == MANIFEST["artifact"]["sha256"]
    assert REFERENCE["classes"] == MANIFEST["output"]["classes"]


def test_reference_covers_every_test_image_unchanged() -> None:
    on_disk = {p.name: p for p in reference_image_paths()}
    assert set(on_disk) == set(IMAGE_IDS)
    for image in IMAGES:
        digest = hashlib.sha256(on_disk[image["file"]].read_bytes()).hexdigest()
        assert digest == image["file_sha256"], image["file"]


@pytest.mark.parametrize("image", IMAGES, ids=IMAGE_IDS)
def test_probabilities_are_a_distribution(image: dict) -> None:
    probabilities = image["probabilities"]
    assert len(probabilities) == len(REFERENCE["classes"])
    assert all(0.0 <= p <= 1.0 for p in probabilities)
    assert math.isclose(sum(probabilities), 1.0, abs_tol=1e-5)


@pytest.mark.parametrize("image", IMAGES, ids=IMAGE_IDS)
def test_v1_top_k_is_the_three_highest_probabilities(image: dict) -> None:
    classes = REFERENCE["classes"]
    ranked = sorted(
        zip(classes, image["probabilities"], strict=True), key=lambda pair: -pair[1]
    )
    expected = [{"label": label, "prob": prob} for label, prob in ranked[:3]]
    assert image["v1_top_k"] == expected


@pytest.mark.parametrize("image", IMAGES, ids=IMAGE_IDS)
def test_v1_preprocessing_matches_the_model_input_contract(image: dict) -> None:
    model_input = MANIFEST["input"]
    assert image["v1_preprocessed"]["shape"] == model_input["shape"][1:]
    assert image["v1_preprocessed"]["dtype"] == model_input["dtype"]
    low, high = model_input["value_range"]
    assert low <= image["v1_preprocessed"]["mean"] <= high


def _model_path() -> Path:
    return REPO_ROOT / MANIFEST["artifact"]["local_path"]


@pytest.mark.skipif(
    importlib.util.find_spec("tensorflow") is None or not _model_path().is_file(),
    reason="needs TensorFlow and the model file (models/README.md)",
)
def test_v1_reproduces_the_reference_in_this_environment() -> None:
    from tests.regression.ml.v1_model_reference import (  # noqa: PLC0415
        image_record,
        load_v1_predictor,
    )

    predictor = load_v1_predictor(_model_path())
    for expected, path in zip(IMAGES, reference_image_paths(), strict=True):
        actual = image_record(predictor, path)
        assert actual["v1_preprocessed"] == expected["v1_preprocessed"], path.name
        for got, want in zip(
            actual["probabilities"], expected["probabilities"], strict=True
        ):
            assert math.isclose(got, want, abs_tol=PROBABILITY_TOLERANCE), path.name
