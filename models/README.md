# models/

File: `models/README.md`

Metadata, manifests, and checksums for models and the datasets used to train
them. Large binaries (trained weights, images, row-level manifests) never go in
normal Git history; they live in approved external storage and are referenced
here by checksum. See
[`docs/architecture/REPOSITORY_STRUCTURE.md`](../docs/architecture/REPOSITORY_STRUCTURE.md).

| Folder | Contents |
|---|---|
| `datasets/skinai-master/` | Summaries and pins for the seven-source master dataset ([`docs/v2/DATASETS.md`](../docs/v2/DATASETS.md)) |

## Deployed model

`manifest.json` pins the model V2 serves: `resnet50-v4`, the ResNet50 V1
deployed. It records the file's SHA-256, size, Keras version, input contract
(224×224 RGB float32, raw 0-255; ResNet50 `preprocess_input` is inside the
model), and the seven-class output order. `tests/regression/ml/` checks that
order against `intelligence/expert` and V1.

The 217 MB `.keras` file is not in Git. It is attached to the GitHub release
[`model-resnet50-v4`](https://github.com/raul559/Capstone460v2/releases/tag/model-resnet50-v4).
Download it into the Git-ignored `models/artifacts/` folder and check it from
the repo root:

```bash
gh release download model-resnet50-v4 -D models/artifacts
python scripts/models/verify_model_artifact.py
# or download and check it in one step:
python scripts/models/download_model_artifact.py
```

The release is public because the repository is; the checksum, not the
download location, is what makes the file trustworthy. A release asset should
never be replaced in place: a new model gets a new release tag.
Replacing the model means a new `model_version`, a new manifest entry, and new
regression fixtures; it never happens as a cleanup.
