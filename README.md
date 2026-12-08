# SkinAI Classifier

SkinAI is an AI-assisted skin-lesion analysis application built as a senior
capstone at Purdue University Fort Wayne. A user photographs a skin spot and
answers a short questionnaire; a ResNet50 model classifies the image, a
certainty-factor expert system reasons over the result and the answers, and the
app presents a risk assessment with clear escalation guidance.

> **Educational and screening-support use only.** SkinAI is not a medical
> diagnosis tool. Do not use its results for diagnosis or treatment decisions.

## Status

V2, a React Native mobile app with a FastAPI backend, is in active development.
V1, the original web app, is kept under `legacy/` as a behavioral reference.
Milestone progress is tracked in
[`docs/v2/IMPLEMENTATION_PLAN.md`](docs/v2/IMPLEMENTATION_PLAN.md).

## How it works

```text
Mobile app --image + intake--> FastAPI --> quality gate --> ResNet50 (ml)
                                       --> certainty-factor expert system
                                       --> deterministic risk level
                                       --> optional Gemini explanation (cannot change risk)
```

The architecture is a modular monolith: one deployable API with clear internal
layers. Details: [`docs/architecture/V2_ARCHITECTURE.md`](docs/architecture/V2_ARCHITECTURE.md).

## Repository layout

| Path | What lives there |
|---|---|
| [`apps/mobile/`](apps/mobile) | React Native (Expo, TypeScript) mobile app |
| [`services/api/`](services/api) | FastAPI backend: routes, schemas, services, persistence, provider adapters |
| [`intelligence/ml/`](intelligence/ml) | Image preprocessing, model loading, inference, class labels |
| [`intelligence/expert/`](intelligence/expert) | Certainty-factor engine, rules, deterministic risk selection |
| [`models/`](models) | Model and dataset metadata, manifests, checksums (no large binaries) |
| [`scripts/`](scripts) | Repository tooling, such as the dataset build pipeline |
| [`tests/`](tests) | Cross-system tests: API contract, ML and expert-system regression |
| [`docs/`](docs) | Architecture, decision records, V2 guides, V1 reference docs |
| [`legacy/`](legacy) | V1 code (Node server, Flask backend, React web app), read-only |

Each project keeps its own unit and integration tests. The source of truth for
directory ownership and dependency rules is
[`docs/architecture/REPOSITORY_STRUCTURE.md`](docs/architecture/REPOSITORY_STRUCTURE.md).

## Tech stack

| Layer | Technology |
|---|---|
| Mobile | React Native, Expo, TypeScript, Expo Router |
| API | Python 3.12+, FastAPI, Pydantic, pytest |
| Data (planned) | PostgreSQL, SQLAlchemy, Alembic; private object storage for images |
| Intelligence | TensorFlow/Keras ResNet50, Python certainty-factor expert system |
| Explanation | Gemini behind an `AssistantService` abstraction |

The model classifies seven HAM10000 lesion types: actinic keratosis (akiec),
basal cell carcinoma (bcc), benign keratosis (bkl), dermatofibroma (df),
melanoma (mel), melanocytic nevi (nv), and vascular lesions (vasc).

## Getting started

- **V2 (mobile app and API):** after the one-time `.env` setup in
  [`docs/v2/DEVELOPMENT.md`](docs/v2/DEVELOPMENT.md), start everything with
  `python scripts/development/start_app.py` (add `--web` for the browser
  preview or `--phone` for a device on Wi-Fi). Tests and manual testing are
  in the same guide.
- **V1 (legacy web app):** [`docs/v1/RUN.md`](docs/v1/RUN.md).

## Contributing

- Coding rules and the checks CI runs:
  [`docs/v2/CODING_STANDARDS.md`](docs/v2/CODING_STANDARDS.md)
- How the team works with AI assistance:
  [`docs/v2/LEARNING_AND_COLLABORATION.md`](docs/v2/LEARNING_AND_COLLABORATION.md)
- Architecture decisions: [`docs/architecture/decisions/`](docs/architecture/decisions)
- Agent instructions: [`CLAUDE.md`](CLAUDE.md) (entry point for other tools:
  [`AGENTS.md`](AGENTS.md))

Open pull requests against `main` using the template in
[`.github/pull_request_template.md`](.github/pull_request_template.md).
