# tests/regression/ml

Regression tests for the model side of analysis: the pinned model, its class
order, V1's preprocessing, and the model's probabilities.

| File | Checks |
|---|---|
| `test_model_manifest.py` | `models/manifest.json` class order equals `intelligence.expert` and V1 |
| `test_v1_model_reference.py` | the V1 model reference below |
| `test_preprocessing_matches_v1.py` | `preproc-v1` equals V1's pixels on all 14 images; EXIF photos come out upright (the one intentional change); bad bytes raise `InvalidImageError` |
| `test_predictor.py` | predictor contract with a fake model; refused outputs, files, and manifests; the real model matches V1 within 1e-5 (skips without TensorFlow) |

## The V1 model reference

`fixtures/v1_model_reference.json` records what V1's own predictor
(`legacy/v1-flask/src/keras_predictor.py`, imported read-only) does with each
of V1's 14 test images (`legacy/v1-flask/tests/test_images/`, one mild and one
severe per class):

- the SHA-256, mean, shape, and dtype of V1's preprocessed 224×224 float32
  pixels, so V2 preprocessing can be compared without TensorFlow;
- the model's seven probabilities and V1's top 3;
- the image's format, mode, size, and EXIF orientation;
- the model version and checksum, and the library versions used.

Most tests need only the standard library and run in CI. One re-runs V1 and
compares within 1e-5; it skips without TensorFlow or the model file. To run
it, or to regenerate the fixture, use V1's runtime (Python 3.12):

```bash
py -3.12 -m venv intelligence/.venv     # short path: TensorFlow's files hit Windows' path limit
intelligence/.venv/Scripts/python -m pip install tensorflow==2.20.0 keras==3.13.2 numpy==2.3.4 pillow==12.0.0 pytest
gh release download model-resnet50-v4 -D models/artifacts
intelligence/.venv/Scripts/python -m pytest tests/regression          # verify
intelligence/.venv/Scripts/python tests/regression/ml/v1_model_reference.py   # regenerate
```

## What the reference shows

These are observations, not a measurement of the model's accuracy.

- **The top class matches the file name on 6 of 14 images.** Mild_Mel gets
  nv 0.848, and Severe_Vasc and Mild_Bcc each give their named class under
  0.01. The images are small web pictures (about 260×190, unknown source), not
  a labelled evaluation set, so this says nothing reliable about accuracy. It
  does show the model can be confidently wrong, which is why results stay
  screening support with escalation guidance. A flat gray image also gets nv
  0.956.
- **No test image has an EXIF orientation tag**, so these fixtures cover
  `preproc-v1`'s upright rotation (ADR 0005) on none of them; the V2 port needs
  its own rotated-image fixture.
- **Severe_Vasc.png is RGBA.** V1's `convert("RGB")` drops the alpha channel
  without compositing it onto a background. The V2 port keeps or changes this
  explicitly.
