# intelligence/ml

Image preprocessing and model inference for SkinAI V2: preprocessing
`preproc-v1` with the pinned model `resnet50-v4`
([ADR 0005](../../docs/architecture/decisions/0005-v1-expert-system-port.md),
[`models/manifest.json`](../../models/manifest.json)).

```python
from intelligence.ml import load_predictor, preprocess_image

predictor = load_predictor()  # once at startup: checks SHA-256, loads 217 MB
output = predictor.predict(preprocess_image(image_bytes))
output.probabilities  # all 7, in CLASS_LABELS order
output.ranked()[:3]  # [ClassProbability("mel", 0.64), ...]
output.model_version, output.preprocessing_version  # "resnet50-v4", "preproc-v1"
```

| File | Role |
|---|---|
| `preprocessing.py` | bytes to a 224×224×3 float32 RGB array, 0-255; EXIF upright; `PREPROCESSING_VERSION` |
| `labels.py` | `CLASS_LABELS`, the order of the model's seven outputs |
| `model_registry.py` | reads `models/manifest.json`; verifies the model file's checksum |
| `predictor.py` | `load_predictor()` and `Predictor.predict()`; refuses invalid output |
| `types.py`, `exceptions.py` | `ModelOutput`, `ClassProbability`; the three errors |

`preprocessing.py` and `labels.py` are behavior-sensitive: any change needs a
new version identifier and new fixtures, never a cleanup edit. Preprocessing
matches V1 pixel for pixel except the EXIF rotation; the ResNet50
`preprocess_input` step is inside the model and must not be added here.

Errors, none of which is a low-risk result: `InvalidImageError` (undecodable
bytes), `ModelArtifactError` (file missing, altered, or mismatched manifest),
`ModelOutputError` (not seven finite probabilities summing to 1). Validating
file type, size, and dimensions before this point is the API's job.

Dependencies: `intelligence/pyproject.toml` (package `skinai-intelligence`).
NumPy and Pillow are pinned because the pixel match depends on Pillow's
resize; the `[inference]` extra adds TensorFlow 2.20 and Keras 3.13 (Python
3.12-3.13). TensorFlow is imported only by `load_predictor`. The API installs
it with `pip install -e ../../intelligence` (docs/v2/DEVELOPMENT.md).

Verified by `pytest tests/regression` against V1's preprocessed pixels and
probabilities (`tests/regression/ml/`).
