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
A user can sign in, analyze a photo with the real model and expert system, see
saved results in History, and ask the SkinAI assistant (Gemini) about a
result. The API is deployed on Google Cloud Run. V1, the original web app, is
kept under `legacy/` as a behavioral reference.
Milestone progress is tracked in
[`docs/v2/IMPLEMENTATION_PLAN.md`](docs/v2/IMPLEMENTATION_PLAN.md).

## How it works

```text
Mobile app --image + intake--> FastAPI --> upload validation --> ResNet50 (ml)
                                       --> certainty-factor expert system
                                       --> deterministic risk level, saved
Mobile chat --question + analysis id--> FastAPI --> saved result as context
                                       --> Gemini explanation (cannot change risk)
```

The architecture is a modular monolith: one deployable API with clear internal
layers. Details: [`docs/architecture/V2_ARCHITECTURE.md`](docs/architecture/V2_ARCHITECTURE.md),
with diagrams in
[`V2_ARCHITECTURE_DIAGRAMS.md`](docs/architecture/V2_ARCHITECTURE_DIAGRAMS.md)
and two pictures: the overview,
[`V2_TECHNICAL_ARCHITECTURE.svg`](docs/architecture/V2_TECHNICAL_ARCHITECTURE.svg),
where each part is hosted,
[`V2_DEPLOYMENT.svg`](docs/architecture/V2_DEPLOYMENT.svg), and a UML class
diagram of the API, [`V2_API_UML.svg`](docs/architecture/V2_API_UML.svg).

![SkinAI V2 technical architecture](docs/architecture/V2_TECHNICAL_ARCHITECTURE.svg)

## Limitations

- The model is the V1 ResNet50, trained on HAM10000's seven classes; it has not
  been clinically validated, and results are screening support, not diagnosis.
- The assistant explains a saved result; it never sets or changes the risk
  level, and conversations are not stored.
- Deleted analyses disappear from the app at once, but the 30-day purge job
  that removes their rows is not built yet (Milestone 5).
- One region, scaling to zero: the first request after idle waits about 25 s.
- Physical-phone testing (Milestones 4 and 9) is still open.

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
| Mobile | React Native, Expo, TypeScript, Expo Router, TanStack Query, Zod |
| API | Python 3.12+, FastAPI, Pydantic, SQLAlchemy, Alembic, pytest |
| Data | Supabase: PostgreSQL, private Storage for photos, Auth for sign-in |
| Intelligence | TensorFlow/Keras ResNet50, Python certainty-factor expert system |
| Explanation | Gemini behind an `AssistantService` abstraction |
| Hosting | Google Cloud Run (API and model), Secret Manager, Cloud Build |

The model classifies seven HAM10000 lesion types: actinic keratosis (akiec),
basal cell carcinoma (bcc), benign keratosis (bkl), dermatofibroma (df),
melanoma (mel), melanocytic nevi (nv), and vascular lesions (vasc).

## Getting started

- **V2 (mobile app and API):** after the one-time `.env` setup in
  [`docs/v2/DEVELOPMENT.md`](docs/v2/DEVELOPMENT.md), start everything with
  `python scripts/development/start_app.py` (add `--web` for the browser
  preview or `--phone` for a device on Wi-Fi). Tests and manual testing are
  in the same guide.
- **Use the hosted API instead of running it:** set `EXPO_PUBLIC_API_V2_URL`
  in `apps/mobile/.env` to the Cloud Run URL. Deploying is described in
  [`docs/v2/DEVELOPMENT.md`](docs/v2/DEVELOPMENT.md#deploy-to-cloud-run-milestone-9).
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
