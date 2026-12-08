"""The predictor's contract: a fake model always, the real one when present."""

import importlib.util
import json
import math
from dataclasses import replace

import numpy as np
import pytest

from intelligence.ml import (
    CLASS_LABELS,
    ModelArtifactError,
    ModelOutputError,
    Predictor,
    load_manifest,
    load_predictor,
    preprocess_image,
)
from intelligence.ml.model_registry import verify_artifact
from tests.regression.ml.v1_model_reference import FIXTURE_PATH, TEST_IMAGE_DIR

REFERENCE = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
MANIFEST = load_manifest()
PIXELS = np.zeros((224, 224, 3), dtype=np.float32)
UNIFORM = [1 / 7] * 7


class FakeModel:
    def __init__(self, output: list) -> None:
        self.output = np.array([output], dtype=np.float32)
        self.batches: list[np.ndarray] = []

    def predict(self, batch: np.ndarray, verbose: int = 0) -> np.ndarray:
        self.batches.append(batch)
        return self.output


def test_predict_returns_all_seven_with_versions() -> None:
    model = FakeModel([0.05, 0.05, 0.1, 0.0, 0.6, 0.2, 0.0])
    output = Predictor(model, "resnet50-v4").predict(PIXELS)
    assert model.batches[0].shape == (1, 224, 224, 3)
    assert len(output.probabilities) == len(CLASS_LABELS)
    assert output.model_version == "resnet50-v4"
    assert output.preprocessing_version == "preproc-v1"
    assert [c.label for c in output.ranked()[:3]] == ["mel", "nv", "bkl"]


def test_ranked_ties_keep_class_order() -> None:
    output = Predictor(FakeModel(UNIFORM), "v").predict(PIXELS)
    assert [c.label for c in output.ranked()] == list(CLASS_LABELS)


@pytest.mark.parametrize(
    "bad_output",
    [
        [0.5, 0.5],  # wrong number of classes
        [math.nan, *UNIFORM[1:]],
        [1.2, -0.2, 0, 0, 0, 0, 0],
        [0.1] * 7,  # sums to 0.7: not a softmax
    ],
    ids=["six-short", "nan", "out-of-range", "not-normalized"],
)
def test_bad_model_output_is_refused(bad_output: list) -> None:
    with pytest.raises(ModelOutputError):
        Predictor(FakeModel(bad_output), "v").predict(PIXELS)


def test_wrong_input_shape_is_refused() -> None:
    with pytest.raises(ValueError):
        Predictor(FakeModel(UNIFORM), "v").predict(PIXELS[:100])


def test_missing_or_altered_model_file_is_refused(tmp_path) -> None:
    with pytest.raises(ModelArtifactError):
        verify_artifact(MANIFEST, tmp_path / "missing.keras")
    altered = tmp_path / "altered.keras"
    altered.write_bytes(b"not the pinned model")
    with pytest.raises(ModelArtifactError):
        verify_artifact(MANIFEST, altered)


def test_manifest_with_different_class_order_is_refused(tmp_path) -> None:
    raw = json.loads((MANIFEST.artifact_path.parents[1] / "manifest.json").read_text())
    raw["output"]["classes"] = list(reversed(raw["output"]["classes"]))
    path = tmp_path / "manifest.json"
    path.write_text(json.dumps(raw))
    with pytest.raises(ModelArtifactError):
        load_manifest(path)


def test_manifest_version_comes_from_the_file() -> None:
    assert MANIFEST.model_version == REFERENCE["model_version"]
    assert replace(MANIFEST, model_version="x").model_version == "x"


@pytest.mark.skipif(
    importlib.util.find_spec("tensorflow") is None
    or not MANIFEST.artifact_path.is_file(),
    reason="needs TensorFlow and the model file (models/README.md)",
)
def test_v2_pipeline_matches_v1_probabilities() -> None:
    predictor = load_predictor()
    for image in REFERENCE["images"]:
        pixels = preprocess_image((TEST_IMAGE_DIR / image["file"]).read_bytes())
        output = predictor.predict(pixels)
        for got, want in zip(output.probabilities, image["probabilities"], strict=True):
            assert math.isclose(got, want, abs_tol=1e-5), image["file"]
