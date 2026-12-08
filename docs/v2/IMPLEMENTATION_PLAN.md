# SkinAI V2 Implementation Plan

**Current objective:** build SkinAI V2 incrementally while preserving
student understanding, testability, and V1 behavioral reference.

> Update the "Current State" section and each milestone's Status line
> whenever a revision changes repository structure or completes a milestone
> step, per `CLAUDE.md`'s Documentation Rules. This file goes stale the
> moment it stops matching the repository — check it against reality before
> trusting it.

## Current State

SkinAI V1 is complete and retained as reference under `legacy/v1-flask/`,
`legacy/v1-node/`, and `legacy/v1-web/`.

As of 2026-12-08:

- Milestone 1 is complete. Milestones 2 and 3 are implemented and wait on the
  student walkthrough. Milestones 4, 5, 6, 7 and 9 are in progress; 8 has not
  started.
- API: accounts (`/me`), privacy notice, saved-analysis history, detail,
  photo link and delete, `POST /api/v2/analyses` with the real model, and
  `POST /api/v2/assistant/messages` (Gemini explains a saved result; nothing
  stored).
- Mobile: sign-in, account screens (personal details, password, reminders,
  data and privacy, history), and analysis through the V2 API: photo, intake
  questions, `POST /api/v2/analyses`, result, and the Ask SkinAI chat with
  real answers. Milestone 4 waits on the physical-phone test.
- Hosting: the API is deployed on Google Cloud Run (`skinai-api`, `us-east5`;
  ADR 0006). Milestone 9 waits on the phone test on mobile data.
- `python scripts/development/start_app.py` starts the API and the app
  (`docs/v2/DEVELOPMENT.md`). CI runs lint, type checks, and tests on every
  pull request.

V1 provides reusable implementations for:

- ResNet50 inference
- image preprocessing
- class mappings
- certainty-factor engine
- expert-system rules
- analysis pipeline
- Gemini integration
- FAISS similarity search

V2 must migrate capabilities incrementally rather than rewrite working
intelligence without behavioral tests.

## Target MVP

The first V2 vertical slice is:

```text
React Native → FastAPI → existing image preprocessing → existing ResNet50 model
  → existing expert system → structured JSON result → mobile result screen
```

The following are **not** required for the first vertical slice:

- PostgreSQL persistence
- production authentication
- Gemini assistant
- FAISS similarity
- push notifications
- clinician dashboard
- asynchronous processing
- Redis
- job queues

## Milestone 1 — Repository Foundation

**Status: complete (2026-12-03)**

- [x] Create V2 repository structure
- [x] Import V1 as legacy/reference code
- [x] Add CLAUDE.md
- [x] Add architecture documentation
- [x] Configure Python environment (Python 3.12 venv; `pip install -e ".[dev]"`)
- [x] Initialize Expo TypeScript application (pre-existing)
- [x] Initialize FastAPI application
- [x] Configure test infrastructure (Jest with jest-expo for mobile, pytest for the API)

Definition of Done:

- [x] Expo application runs
- [x] FastAPI starts locally
- [x] FastAPI health endpoint responds (`GET /api/v2/health`)
- [x] V1 remains unchanged
- [x] unit test commands run successfully (`npm test`, `pytest`)

Student focus: understand repository boundaries, local development
processes, and the first FastAPI request.

## Milestone 2 — Intelligence Migration

**Status: implementation done; student walkthrough pending.** V2's expert
system (`intelligence/expert/`, `cf-rules-v1`) and ML pipeline
(`intelligence/ml/`, `preproc-v1`, model `resnet50-v4` pinned in
`models/manifest.json`) match the V1 references in `tests/regression/`, except
the intentional changes in ADR 0005. Per the Capstone Acceptance Gate, the
milestone closes when the student can explain and reconstruct the
behavior-sensitive core (see Student focus).

- [x] Locate the v4 `.keras` model; add `models/manifest.json` (checksum, TF version)
      (`resnet50-v4`; file kept out of Git, on GitHub release `model-resnet50-v4`)
- [x] Capture V1 regression fixtures before porting:
      CF math, rules + risk selection, and the model's 7 probabilities on test images
      (`tests/regression/expert/`, `tests/regression/ml/`)
- [x] Decision record: keep or change V1's missing-intake → "no",
      top-3-only evidence, and empty-prediction → low_risk
      ([ADR 0005](../architecture/decisions/0005-v1-expert-system-port.md))
- [x] Port preprocessing, labels, model loading, predictor (with version constants)
      (`intelligence/ml/`, `preproc-v1`, `resnet50-v4`)
- [x] Port CF math, evidence, rules, one risk selector (with rule-set version)
      (`intelligence/expert/`, `cf-rules-v1`; matches the V1 reference)
- [x] V2 matches V1 fixtures, except documented intentional changes
      (preprocessing pixel-exact on 14 images, probabilities within 1e-5, CF
      results exact; changes listed in ADR 0005, each with its own test)

Notes: `preprocess_input` is inside the model, so V2 feeds raw 0..255 pixels.
The CF engine is the only part that decides risk; chat blending and the ABCDE
rules are out of scope. Expert-system fixtures don't need the model, so start there.

Definition of Done: known test inputs produce expected V1-equivalent results
within documented tolerances, except for intentional changes listed in the
decision record.

Student focus: personally explain and implement/reconstruct the
behavior-sensitive core — preprocessing, class ordering, certainty-factor
math, and rule evaluation — rather than having it ported wholesale.

## Milestone 3 — Analysis API

**Status: implementation done (2026-12-08); student walkthrough pending.**
`POST /api/v2/analyses` validates the upload and intake, runs preproc-v1, the
pinned resnet50-v4 model and cf-rules-v1, and saves a traceable result (#57).
The model is verified and loaded once at startup; if it cannot load, the API
still starts and analyses answer 503 `model_unavailable`. The definition of
done is covered by `services/api/tests/integration/test_real_model_analysis.py`
(V1's `Mild_Mel.jpg` through the HTTP route with the real model; skips without
TensorFlow and the model file).

- [x] Upload validation and intake contract
- [x] Pipeline: preprocessing, inference, expert-system evaluation
- [x] Route with idempotency, saving, and failure codes
- [x] Load the model at startup; 503 when unavailable
- [x] Real model end to end in a test

Implement `POST /api/v2/analyses`.

Flow: `request → validation → image preprocessing → ML inference → expert-system evaluation → AnalysisResponse`

Do not introduce persistence yet unless required.

Definition of Done: a test image and intake payload can travel through the
entire backend and return a typed analysis result.

Student focus: understand how the route, schema, service, intelligence
layer, and response boundaries connect.

## Milestone 4 — Mobile Vertical Slice

**Status: in progress (started 2026-12-08).** Analyze now requires sign-in and
runs photo → intake questions (`src/app/intake.tsx`, reusing the questionnaire)
→ `POST /api/v2/analyses` → the result screen (`/results`, read back from the
server, failures shown as failures). The V1 client is removed. Remaining: the
physical-phone test.

- [x] API client upload with idempotency and typed errors (`createAnalysis`)
- [x] Intake step after the photo; the four symptoms required, nothing assumed
- [x] Submission, loading and error states; signed-out and no-photo states
- [x] Result screen for a new analysis; remove the V1 client and results store
- [ ] End to end on a physical iPhone and Android phone

Build:

- home screen
- new-analysis screen
- image selection/capture
- intake form
- analysis submission
- loading state
- result screen
- error state

Connect the real mobile application to the real FastAPI analysis endpoint.

Definition of Done: phone → image → intake → FastAPI → ResNet50 → expert
system → result → phone works end-to-end.

Student focus: implement and be able to explain the full mobile-to-backend
flow, not just assemble screens around a working API call.

## Milestone 5 — Persistence

**Status: in progress.** Schema, accounts and profiles (`/api/v2/me`), the
private-storage adapter, and the Alembic baseline are in place. The read side
of saved analyses (history list, detail with an ownership check, signed photo
link, delete) is being built before Milestone 3's create endpoint, because it
depends only on the schema and storage; tests create and roll back their own
rows rather than showing invented results.

Add:

- PostgreSQL
- SQLAlchemy
- Alembic
- Analysis records
- Intake records
- Predictions
- Expert results
- Object storage integration

Provider: Supabase PostgreSQL and Storage, reached only from the API
([ADR 0002](../architecture/decisions/0002-supabase-postgresql-and-storage.md), proposed).
The package skeleton and `services/api/.env.example` are already in place.

Definition of Done: completed analyses can be retrieved after application
restart.

Open item (found 2026-12-08): **the 30-day purge job is not built.** The
privacy notice (`services/privacy_notice.py`, `PURGE_WITHIN_DAYS = 30`) and
`GET /api/v2/me/data` tell users that deleted analyses are removed within 30
days, and `analysis_service.delete_analysis` leaves a failed photo removal for
that job to retry. Until the job exists, soft-deleted rows stay in the
database. Either build the job (a scheduled task that hard-deletes rows past
30 days and retries leftover photo keys) or change the notice wording before
real users; the notice change needs the same review as any privacy wording.

- [ ] Purge job for soft-deleted analyses (DATA_MODEL.md D5)

## Milestone 6 — Identity and Authorization

**Status: in progress (started early).** Provider chosen: Supabase Auth
([ADR 0004](../architecture/decisions/0004-supabase-auth.md)). Mobile sign-up,
sign-in, sign-out, and encrypted sessions are built (PR #43); the API verifies
tokens and serves the signed-in user's account. Analysis ownership comes with
the Milestone 3 analysis endpoints.

- [x] Select the managed identity provider (ADR 0004)
- [x] Mobile account creation, sign-in, sign-out, and encrypted session storage
- [x] API token verification and `GET /api/v2/me` (find-or-create user, save profile names)
- [x] Ownership checks and the "user A cannot read user B's analysis" test
  (`services/api/tests/integration/test_analysis_ownership.py`)

Implement server-side:

- authentication
- analysis ownership
- authorization
- user history isolation

Definition of Done: User A cannot access User B's analysis.

## Milestone 7 — AI Explanation

**Status: in progress (started 2026-12-08).** The API side is built as ADR
0003's first step (Gemini from `AssistantService`, no grounding, nothing
stored), and the app's chat calls it.

- [x] `AssistantService`, Gemini adapter, and `POST /api/v2/assistant/messages`;
  context built from the saved result under the caller's account
- [x] Versioned rules (`assistant-v1`): explain, never change the result or
  diagnose; traceable replies (provider, model, prompt version)
- [x] Safe failures: 503 `assistant_unavailable`, fixed reply when the provider
  declines; live safety test against the real model
- [x] Mobile chat calls the endpoint (typing, error, and retry states)
- [ ] Decide whether to store explanations (needs approval: health information)
  and whether grounding with pgvector is needed

Add `AssistantService`.

Flow: `deterministic result → structured assistant context → Gemini → explanation`

Gemini must remain downstream of deterministic decisioning.

Proposed approach ([ADR 0003](../architecture/decisions/0003-llm-explanations-fastapi-and-pgvector.md)):
the Gemini call stays in FastAPI behind `AssistantService`; explanations are
stored separately in Supabase Postgres with provider, model, and prompt
version; if grounding is needed, curated passages are retrieved with pgvector
in the same database. Confirm or revise the ADR when this milestone starts.

## Milestone 8 — Demo Candidate

**Status: not started**

Polish:

- camera experience
- validation
- loading states
- failures/retries
- history
- analysis detail screen
- technical reasoning view
- presentation demo mode
- prepared non-identifying demo fixtures

## Milestone 9 — Hosting

**Status: in progress.** Deployed 2026-12-08 as `skinai-api` in `us-east5`
(Supabase is in AWS `us-east-2`); waiting on the phone smoke test.
Proposed in
[ADR 0006](../architecture/decisions/0006-hosting-cloud-run-supabase-gemini.md);
confirm the ADR with the team first. Numbered 9 so earlier references stay
valid, but it must land **before the Milestone 8 demo**, so the app works away
from a developer's computer.

Run the existing API, with the model and expert system, as one container on
Google Cloud Run. Supabase (database, photos, sign-in) and Gemini stay where
they are. No change to API behavior.

- [ ] Team accepts ADR 0006; Google Cloud project created with a budget alert
  (about $10 a month) and, if available, education credits
- [x] `services/api/Dockerfile`: installs `intelligence/` with `[inference]`,
  copies in the model, and fails the build if its SHA-256 does not match
  `models/manifest.json` (first built on Cloud Build 2026-12-08)
- [x] Cloud Run service in the region nearest the Supabase project: 1 vCPU,
  2 GiB, minimum 0 instances (1 on demo days), maximum 2 to 3, 60 s timeout
- [x] Secrets in Secret Manager (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
  `GEMINI_API_KEY`), readable only by the `skinai-api` service account;
  `MIGRATION_DATABASE_URL` never given to the service
- [x] Deploy steps and settings documented in `docs/v2/DEVELOPMENT.md`
- [ ] Hosted smoke test: health check, the model loads (`resnet50-v4`), and one
  signed-in analysis from a phone on mobile data completes and appears in
  History

Definition of Done: a phone on mobile data, away from the developer's network,
signs in, analyzes a photo, and sees the saved result, served by the hosted API.

Student focus: explain what runs where (Cloud Run, Supabase, Gemini), where each
secret lives, and what a cold start costs.

## Deferred Until Measured Need

Do not implement without demonstrated need:

- Redis
- background queue
- independent inference service
- Kubernetes
- microservices
- on-device inference
- dedicated vector database

FAISS should be migrated only after the primary V2 analysis workflow is
working.

## Completion Standard

A milestone is complete only when functionality, student understanding,
verification, documentation, and known limitations are all recorded —
checking every box in a milestone's task list without the corresponding
understanding and verification does not count as done. See
`docs/v2/LEARNING_AND_COLLABORATION.md` for the checkpoint-document format
to use when closing out a milestone.
