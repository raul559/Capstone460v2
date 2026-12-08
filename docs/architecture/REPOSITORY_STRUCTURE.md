# SkinAI V2 Repository Structure

## Purpose

This document defines the intended repository organization for SkinAI V2 and explains where new code belongs.

This is not a replacement for `docs/architecture/V2_ARCHITECTURE.md`. The architecture document describes the system design and technology decisions. This document describes the physical source-code organization that implements that architecture.

## Documentation Placement

Store this file at:

`docs/architecture/REPOSITORY_STRUCTURE.md`

The recommended documentation hierarchy is:

```text
skinai/
├── AGENTS.md
├── CLAUDE.md
├── README.md
└── docs/
    ├── architecture/
    │   ├── V2_ARCHITECTURE.md
    │   ├── REPOSITORY_STRUCTURE.md
    │   ├── DATA_MODEL.md
    │   └── decisions/
    ├── v1/
    └── v2/
        ├── IMPLEMENTATION_PLAN.md
        └── CODING_STANDARDS.md
```

Use each document for one purpose:

- `AGENTS.md`: tool-neutral entry point for AI agents; links to the documents below and holds no rules of its own.
- `CLAUDE.md`: persistent agent instructions and repository guardrails.
- `README.md`: human entry point, development setup, and common commands.
- `V2_ARCHITECTURE.md`: V2 system design and technology architecture.
- `REPOSITORY_STRUCTURE.md`: source-code ownership, directory structure, and dependency boundaries.
- `DATA_MODEL.md`: PostgreSQL schema (tables, constraints, indexes, roles) and its scalability principles; updated with every migration.
- `IMPLEMENTATION_PLAN.md`: current migration/build sequence and milestone status.
- `CODING_STANDARDS.md`: project coding rules, check commands, and the review checklist.
- `docs/architecture/decisions/`: architecture decision records for important choices and reversals.

Do not create a second generic handoff document containing copies of these documents. A future handoff should reference these sources and contain only current-state information that changes frequently.

---

# Target Repository

```text
skinai/
│
├── AGENTS.md
├── CLAUDE.md
├── README.md
├── .editorconfig
├── ruff.toml
├── .gitignore
├── .env.example
│
├── apps/
│   └── mobile/
│       ├── src/
│       │   ├── app/                   # Expo Router routes (src-relative root, see tsconfig "@/*")
│       │   │   ├── _layout.tsx
│       │   │   ├── (auth)/
│       │   │   │   ├── _layout.tsx
│       │   │   │   ├── login.tsx
│       │   │   │   └── register.tsx
│       │   │   ├── (tabs)/
│       │   │   │   ├── _layout.tsx
│       │   │   │   ├── index.tsx
│       │   │   │   ├── questionnaire.tsx
│       │   │   │   ├── scan.tsx
│       │   │   │   ├── history.tsx
│       │   │   │   └── profile.tsx
│       │   │   ├── about.tsx
│       │   │   ├── chat.tsx
│       │   │   └── analysis/
│       │   │       ├── new.tsx
│       │   │       └── [analysisId].tsx
│       │   ├── api/
│       │   ├── components/
│       │   │   └── ui/                # shared, feature-agnostic building blocks
│       │   ├── features/
│       │   │   ├── about/
│       │   │   ├── account/
│       │   │   ├── auth/
│       │   │   ├── camera/
│       │   │   ├── intake/
│       │   │   ├── analysis/
│       │   │   ├── history/
│       │   │   ├── home/
│       │   │   ├── learn-more/
│       │   │   ├── questionnaire/
│       │   │   ├── reminders/          # on-device check-up reminders (no server, no push tokens)
│       │   │   └── assistant/
│       │   ├── hooks/
│       │   ├── providers/
│       │   ├── schemas/
│       │   ├── types/
│       │   ├── constants/
│       │   └── utils/
│       ├── assets/
│       ├── __tests__/
│       ├── app.json
│       ├── eas.json
│       ├── package.json
│       └── tsconfig.json
│
├── services/
│   └── api/
│       ├── app/
│       │   ├── main.py
│       │   ├── api/
│       │   │   ├── dependencies.py
│       │   │   └── routes/
│       │   │       ├── health.py
│       │   │       ├── analyses.py        # saved analyses, owner-scoped (list, detail, image link, delete)
│       │   │       ├── assistant.py       # POST /assistant/messages: chat about a result (Milestone 7)
│       │   │       ├── reports.py         # planned
│       │   │       ├── conversations.py   # planned (stored chats need approval: health information)
│       │   │       ├── privacy.py         # public data notice (GET /privacy)
│       │   │       └── me.py              # signed-in user's account (/me, /me/profile, /me/data)
│       │   ├── schemas/
│       │   │   ├── me.py
│       │   │   ├── privacy.py
│       │   │   ├── analysis.py
│       │   │   ├── intake.py
│       │   │   ├── prediction.py
│       │   │   ├── report.py
│       │   │   ├── conversation.py
│       │   │   └── common.py
│       │   ├── services/
│       │   │   ├── user_service.py
│       │   │   ├── privacy_notice.py      # versioned data notice content (sources: ADRs, DATA_MODEL)
│       │   │   ├── data_inventory_service.py
│       │   │   ├── analysis_service.py
│       │   │   ├── report_service.py
│       │   │   ├── assistant_service.py   # context from the saved result; calls the model; stores nothing
│       │   │   ├── assistant_prompt.py    # versioned rules (assistant-v1) and context wording
│       │   │   └── storage_service.py
│       │   ├── repositories/
│       │   │   ├── analysis_repository.py
│       │   │   ├── prediction_repository.py
│       │   │   ├── user_repository.py
│       │   │   ├── data_inventory_repository.py
│       │   │   ├── report_repository.py
│       │   │   └── conversation_repository.py
│       │   ├── db/
│       │   │   ├── base.py
│       │   │   ├── session.py
│       │   │   └── models/
│       │   │       ├── user.py
│       │   │       ├── user_profile.py
│       │   │       ├── analysis.py
│       │   │       ├── intake.py
│       │   │       ├── prediction.py
│       │   │       ├── expert_result.py
│       │   │       ├── report.py
│       │   │       ├── conversation.py
│       │   │       └── conversation_message.py
│       │   ├── core/
│       │   │   ├── config.py
│       │   │   ├── security.py
│       │   │   ├── logging.py
│       │   │   ├── exceptions.py
│       │   │   └── constants.py
│       │   └── integrations/
│       │       ├── identity/
│       │       ├── storage/
│       │       └── assistant/         # assistant_model.py interface, gemini.py adapter
│       ├── migrations/
│       │   └── versions/
│       ├── sql/                       # pre-Alembic baseline SQL; run by the first revision
│       ├── tests/
│       │   ├── unit/
│       │   └── integration/
│       ├── Dockerfile                 # Cloud Run image, built from the repo root (Milestone 9)
│       ├── Dockerfile.dockerignore    # allow-list of what that build may read
│       ├── cloudbuild.yaml            # builds that image on Cloud Build
│       ├── cloudbuild.gcloudignore    # allow-list of what that build uploads
│       ├── alembic.ini
│       └── pyproject.toml
│
├── intelligence/
│   ├── pyproject.toml          # package skinai-intelligence; [inference] extra adds TensorFlow
│   ├── ml/
│   │   ├── __init__.py
│   │   ├── predictor.py
│   │   ├── preprocessing.py
│   │   ├── labels.py
│   │   ├── model_registry.py
│   │   ├── types.py
│   │   └── exceptions.py
│   └── expert/
│       ├── __init__.py
│       ├── engine.py
│       ├── evaluator.py
│       ├── certainty_factors.py
│       ├── rules.py
│       ├── evidence.py
│       ├── types.py
│       └── exceptions.py
│
├── models/
│   ├── README.md
│   ├── manifest.json
│   ├── artifacts/              # Git-ignored local copy of the pinned model file
│   └── datasets/
│       └── skinai-master/      # dataset summaries and checksums, no row-level data
│
├── legacy/
│   ├── README.md
│   ├── v1-node/
│   │   ├── README.md
│   │   └── ...
│   ├── v1-flask/
│   │   ├── README.md
│   │   └── ...
│   └── v1-web/
│       └── ...
│
├── tests/
│   ├── contract/
│   ├── regression/
│   │   ├── ml/
│   │   └── expert/
│   ├── e2e/
│   └── fixtures/
│       ├── images/
│       └── analyses/
│
├── docs/
│   ├── architecture/
│   │   ├── V2_ARCHITECTURE.md
│   │   ├── V2_ARCHITECTURE_DIAGRAMS.md   # Mermaid diagrams (companion to the brief)
│   │   ├── V2_TECHNICAL_ARCHITECTURE.svg # one-page overview picture
│   │   ├── V2_DEPLOYMENT.svg             # where each part is hosted (ADR 0006)
│   │   ├── V2_API_UML.svg                # UML class diagram of the API and intelligence/
│   │   ├── REPOSITORY_STRUCTURE.md
│   │   ├── DATA_MODEL.md
│   │   └── decisions/
│   ├── v1/
│   └── v2/
│       ├── IMPLEMENTATION_PLAN.md
│       ├── CODING_STANDARDS.md
│       ├── API.md
│       ├── DEVELOPMENT.md
│       └── DEMO.md
│
├── scripts/
│   ├── setup/
│   ├── development/            # start_app.py: one command for API + mobile app
│   ├── testing/
│   └── models/
│       └── dataset/            # dataset build scripts and notebooks
│
└── .github/
    ├── workflows/
    │   ├── ci.yml
    │   └── regression-tests.yml
    └── pull_request_template.md
```

---

# Directory Responsibilities

## `apps/mobile/`

The active SkinAI V2 mobile client.

Responsibilities:

- Native mobile presentation and navigation
- Camera and image-selection UX
- Intake forms
- API communication
- Authentication interaction
- Analysis result presentation
- History/report presentation
- Assistant/chat UX

Do not place server authorization, ML inference, expert-system rules, database credentials, or provider secrets here.

### `apps/mobile/src/app/`

Contains routes only (Expo Router, resolved relative to `src/` per
`tsconfig.json`'s `@/*` path mapping). Each route file re-exports a screen from
its feature, for example
`export { default } from '@/features/analysis/screens/upload-screen';`.

The target tree above shows the planned routes. The bottom tab bar (Home,
Questionnaire, Analyze, Account) is defined once in
`src/constants/app-tabs.ts` and shared by the native and web tab layouts.
Today's routes map to the target as follows; rename a route when the milestone
that changes it lands.

| Current route | Screen | Target route | When it changes |
|---|---|---|---|
| `(tabs)/index.tsx` | home | `(tabs)/index.tsx` | unchanged |
| `(tabs)/questionnaire.tsx` | guided questionnaire for practice (answers kept in memory only, not scored or sent) | `(tabs)/questionnaire.tsx` | unchanged; `intake.tsx` reuses its screen for real analyses |
| `(tabs)/scan.tsx`, `camera.tsx` | pick or capture a photo, then continue to `intake.tsx` | `(tabs)/scan.tsx`, `analysis/new.tsx` | an open naming decision; the flow already works |
| `intake.tsx` | the questionnaire, then upload to `POST /api/v2/analyses` (signed in only) | `analysis/new.tsx` | with the rename above |
| `results.tsx` | result of the analysis just submitted, read back from the API | `analysis/[analysisId].tsx` | could merge with the saved-analysis screen, which shows the same data |
| `analysis/[analysisId].tsx` | one saved analysis from the API: result, signed photo, delete | `analysis/[analysisId].tsx` | built (Milestone 5 read side) |
| `history.tsx` | saved-analyses list, opened from Account > History & images | `(tabs)/history.tsx` | moving it to a tab is an open navigation decision; until then the list lives in `features/analysis/` to reuse the result cards |
| `chat.tsx` | assistant chat, a modal opened by the floating "Ask SkinAI" bubble on every `ScreenScrollView` screen (`src/components/ask-skinai-button.tsx`, `src/utils/open-chat.ts`) by a result's suggested questions (`analysisId`), and by Learn More (`condition`). The chat loads that analysis from the API, pins it, and opens with a fixed explanation of it | `chat.tsx` | unchanged; answers come from `POST /api/v2/assistant/messages` (Milestone 7) |
| `about.tsx` | about SkinAI and the 2-part methodology | `about.tsx` | unchanged |
| `(tabs)/account.tsx` | account and theme | `(tabs)/profile.tsx` | when sign-in exists (Milestone 6) |
| `(auth)/login.tsx`, `(auth)/register.tsx` | sign in and create account | `(auth)/` | built (Milestone 6) |

### `apps/mobile/src/features/`

Contains feature-oriented mobile behavior. Prefer feature ownership over a large global collection of unrelated components.

Each feature uses the same internal layout. Create a subfolder only when the
feature has a file for it.

```text
features/<feature>/
├── screens/      one screen per file
├── components/   one component per file; group by screen when the folder
│                 gets crowded (for example components/upload/, components/results/)
├── hooks/        use-<name>.ts: state, effects, and handlers
├── stores/       state shared between screens
├── utils/        pure helpers and lookup tables
├── constants.ts  user-facing copy and option lists owned by the feature
└── types.ts      types shared inside the feature
```

Each component keeps its styles at the bottom of its own file
(`const styles = StyleSheet.create({...})`, or a `createStyles(colors)` function
when styles depend on the theme), as in the React Native docs.

Import files directly (`@/features/analysis/hooks/use-image-upload`). Do not
add `index.ts` barrel files; in React Native they slow bundling and invite
circular imports. Code used by more than one feature moves to `src/components/`,
`src/hooks/`, or `src/utils/`. Shared UI building blocks (`Card`, `NoticeCard`,
`PillButton`, `ScreenHeader`, `ScreenScrollView`, `SectionLabel`, and so on)
live in `src/components/ui/`; theme tokens (colors, type scale, radii, layout
sizes, shadows, opacity) live in `src/constants/theme.ts`, and the icon map in
`src/constants/icons.ts`.

### `apps/mobile/src/api/`

Contains the centralized client for communicating with `/api/v2`. Individual feature components should not scatter raw HTTP behavior throughout the application.

---

## `services/api/`

The active FastAPI application and external backend boundary.

Responsibilities:

- HTTP routes
- Request/response validation
- Authentication dependencies
- Authorization enforcement
- Application-service orchestration
- Persistence access
- External provider adapters

FastAPI route handlers should remain thin. They should delegate domain/application behavior rather than implement ML or expert-system logic directly.

### `app/api/routes/`

HTTP resource endpoints such as analyses, reports, users, conversations, and health checks.

### `app/schemas/`

Pydantic API request/response contracts. API schemas are not database models.

### `app/services/`

Coordinates application workflows. `analysis_service.py` is expected to coordinate storage, inference, expert evaluation, persistence, and response assembly.

### `app/repositories/`

Persistence boundary between application services and database access.

### `app/db/models/`

SQLAlchemy persistence models.

### `app/integrations/`

Provider-specific adapters for identity, object storage, and generative-AI providers. Provider SDK details should not be scattered through routes or domain code.

---

## `intelligence/`

The source-of-truth analysis logic. This is the most important boundary to keep independent from the API framework.

The intelligence layer must not depend on React Native and should not require FastAPI in order to execute its unit/regression tests.

### `intelligence/ml/`

Responsibilities:

- Model loading
- Image preprocessing
- Exact class ordering
- Inference
- Prediction types
- Model version selection

`preprocessing.py` and `labels.py` are behavior-sensitive. Changes require regression testing and explicit version consideration.

### `intelligence/expert/`

Responsibilities:

- Certainty-factor math
- Evidence representation
- Rule definitions
- Rule execution
- Deterministic risk evaluation
- Reasoning trace

The expert system consumes model predictions and intake evidence. It should not manipulate TensorFlow internals or call generative AI.

---

## `models/`

Contains model metadata, manifests, checksums, and retrieval documentation.

Do not store large trained model binaries in ordinary Git history. The actual artifact should use the repository's approved artifact-storage or Git LFS strategy.

`models/datasets/` holds aggregate summaries, class mappings, split configs, and SHA-256 pins for training datasets. Images and row-level manifests (one row per image or patient) stay in external storage and are rebuilt locally into the git-ignored `manifests/` folder. See `docs/v2/DATASETS.md`.

---

## `legacy/`

All V1 code: one place for everything that is not V2.

- `legacy/v1-node/`: original Node/Express server; serves the built V1 web app.
- `legacy/v1-flask/`: original Flask/Python backend and related implementation.
- `legacy/v1-web/`: original React/Vite web application.

These directories exist so V2 behavior can be checked against V1 during migration (behavioral comparison, historical reference). Treat them as read-only unless a task explicitly targets V1, and do not add V2 features here.

Each legacy directory should contain a README stating that V2 work belongs elsewhere.

---

## `tests/`

Contains cross-system tests that do not belong solely to the mobile or API project.

Tests that cover one project live inside that project, next to the code they
test:

- mobile unit and component tests: `apps/mobile/__tests__/`
- API unit and integration tests: `services/api/tests/unit/` and
  `services/api/tests/integration/`

Use the root `tests/` folder only for tests that span more than one project or
protect shared behavior.

### `tests/contract/`

Verifies stable client/API contracts.

### `tests/regression/ml/`

Protects model preprocessing, class ordering, model loading, output shape, and expected prediction behavior.

### `tests/regression/expert/`

Protects certainty-factor math, evidence mapping, rule execution, risk selection, and reasoning behavior.

### `tests/e2e/`

End-to-end workflows across multiple system boundaries.

### `tests/fixtures/`

Controlled, authorized, non-sensitive test inputs and expected outputs. Do not place real patient medical images or unnecessary personal information in fixtures.

---

## `docs/`

Durable project knowledge.

### `docs/architecture/`

Stable system design and architecture rules.

### `docs/architecture/decisions/`

Architecture Decision Records. Use these to record important choices such as mobile framework, backend framework, persistence technology, inference placement, or later reversals.

### `docs/v1/`

V1 documentation used during migration.

### `docs/v2/`

Implementation-facing V2 documents including current implementation plan, API notes, development instructions, and demo guidance.

---

## `scripts/`

Repository automation only. Organize scripts by purpose rather than using this directory as miscellaneous source-code storage.

`scripts/models/dataset/` holds the dataset build (`build_master.py`, its tests, and the loader and audit notebooks). Notebooks are excluded from Ruff; reusable logic belongs in `.py` files.

---

## `.github/`

Repository governance, CI workflows, and pull-request templates.

CI should evolve with the codebase rather than creating inactive workflows for unimplemented subsystems.

---

# Dependency Direction

The intended dependency flow is:

```text
apps/mobile
    |
    | HTTPS
    v
services/api
    |
    v
application services
    |
    +-------------------+
    |                   |
    v                   v
intelligence        repositories
    |                   |
 +--+--+                v
 |     |             PostgreSQL
 v     v
 ML  Expert
```

Provider integrations are called through application/infrastructure abstractions:

```text
application services
        |
        +--> identity integration
        +--> object-storage integration
        +--> assistant integration
```

Forbidden coupling examples:

- `intelligence/ml` importing FastAPI route code.
- `intelligence/expert` directly querying PostgreSQL.
- Database models being used as the public mobile API contract.
- React Native making authorization decisions trusted by the server.
- Gemini directly changing deterministic expert-system conclusions.
- Expert-system rules depending on Gemini-generated output.

---

# Where New Code Goes

Use this decision rule:

**Mobile user interaction?**

`apps/mobile/`

**HTTP/API orchestration, authentication, persistence, provider integration?**

`services/api/`

**Skin-image prediction or preprocessing?**

`intelligence/ml/`

**Certainty-factor math or deterministic risk reasoning?**

`intelligence/expert/`

**V1 historical implementation?**

`legacy/`

**Cross-system verification?**

`tests/`

**Architecture or implementation documentation?**

`docs/`

**Model metadata/artifact manifest?**

`models/`

---

# Initial Repository Scaffold

Do not generate every directory and placeholder file from the target structure on day one.

Start with:

```text
skinai/
├── CLAUDE.md
├── README.md
├── apps/
│   └── mobile/
├── services/
│   └── api/
├── intelligence/
│   ├── ml/
│   └── expert/
├── legacy/
│   ├── v1-node/
│   ├── v1-flask/
│   └── v1-web/
├── tests/
│   └── regression/
├── docs/
│   ├── architecture/
│   │   ├── V2_ARCHITECTURE.md
│   │   └── REPOSITORY_STRUCTURE.md
│   ├── v1/
│   └── v2/
│       └── IMPLEMENTATION_PLAN.md
├── .github/
│   └── workflows/
├── .gitignore
└── .env.example
```

Create deeper directories when the corresponding functionality is implemented.

Exception: the persistence and storage packages in `services/api/app/`
(`core/`, `db/`, `db/models/`, `repositories/`, `services/`, `integrations/`,
`integrations/storage/`) were created early so their boundaries were fixed
before Milestone 5. `integrations/storage/` now holds the `ImageStorage`
interface and its Supabase adapter; `migrations/` and `alembic.ini` hold the
Alembic baseline. See
[ADR 0002](decisions/0002-supabase-postgresql-and-storage.md).

---

# V1 to V2 Migration Rule

V2 is not a mutation of the V1 folders.

The migration pattern is:

```text
V1 reference
    |
    | inspect behavior
    v
regression tests
    |
    v
V2 implementation
    |
    v
compare results
```

For ML preprocessing, label order, certainty-factor calculations, expert rules, and deterministic analysis selection, preserve existing intended behavior with regression tests before refactoring.

---

# Repository Governance

Keep changes focused and reviewable.

- One change should have one primary purpose.
- Prefer smaller reviewable changes over large mixed refactors.
- Treat approximately 500 changed lines as a soft review threshold rather than an absolute restriction.
- Generated files, lockfiles, migrations, fixtures, mechanical moves, and initial scaffolding may justify larger diffs.
- Separate behavioral ML/expert changes from architectural refactors whenever practical.
- Never weaken tests merely to make a refactor pass.

---

# Final Mental Model

The repository structure should make the runtime architecture visible:

```text
apps/mobile
    = user experience

services/api
    = API and orchestration

intelligence/ml
    = prediction

intelligence/expert
    = deterministic reasoning

repositories + db
    = structured persistence

integrations/storage
    = image/object persistence

integrations/assistant
    = generative explanation

legacy
    = V1 migration reference

tests
    = behavioral protection

docs
    = durable design knowledge
```

The repository is successful when a developer or coding agent can look at a piece of functionality, determine its responsibility, and identify one obvious place where that functionality belongs.
