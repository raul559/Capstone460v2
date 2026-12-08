# ADR 0006: Host the API and model on Google Cloud Run, with Supabase and Gemini

File: `docs/architecture/decisions/0006-hosting-cloud-run-supabase-gemini.md`

- **Status:** Deployed for development on 2026-12-08 by the student lead
  (`skinai-api`, `us-east5`, project `cs460v2`). Team agreement is still to be
  recorded here. Picture of the result:
  [`V2_DEPLOYMENT.svg`](../V2_DEPLOYMENT.svg).
- **Date:** 2026-12-08
- **Milestone:** 9 (Hosting). Must land before the Milestone 8 demo, so the app
  works away from a developer's computer.
- **Related:** [ADR 0002](0002-supabase-postgresql-and-storage.md) (Supabase
  database and storage), [ADR 0003](0003-llm-explanations-fastapi-and-pgvector.md)
  (Gemini behind `AssistantService`), [ADR 0004](0004-supabase-auth.md)
  (Supabase Auth).

## Context

Today the FastAPI API, with the ResNet50 model and the expert system, runs only
on a developer's computer (`scripts/development/start_app.py`). A phone can
reach it only on the same Wi-Fi while that computer is on. A demo, a teammate
testing from home, or a phone on mobile data all need the API at a public HTTPS
address.

What is already decided and does not change:

- **Server-side inference inside the API** (`CLAUDE.md`, modular monolith). The
  model loads once at startup, verified against `models/manifest.json`; if it
  cannot load, the API still starts and analyses answer 503
  `model_unavailable`.
- **Supabase** holds PostgreSQL, the private photo bucket, and sign-in. The API
  connects through the session pooler (port 5432) with SSL and a bounded pool
  of 5 connections plus 5 overflow per process (`app/db/session.py`).
- **Gemini** is called only from the API, downstream of the deterministic
  result (Milestone 7).

What the host must provide:

| Need | Why |
|---|---|
| About 2 GiB of memory | TensorFlow plus ResNet50 use over 1 GiB once loaded |
| A CPU, no GPU | One ResNet50 prediction on a CPU takes well under a second at this traffic |
| HTTPS | The app sends bearer tokens and health information |
| A secret store | `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and later the Gemini key |
| Low cost at idle | A student team; traffic is a few testers and occasional demos |

## Options considered

| Option | Verdict |
|---|---|
| **Google Cloud Run** (one container) | **Chosen.** Runs any container, HTTPS and secrets built in, scales to zero, monthly free allowance; same Google Cloud project as Gemini |
| Azure Container Apps | Equivalent fit. A good fallback if the team has Azure for Students credit instead |
| Small virtual server (Hetzner, DigitalOcean) | Cheapest always-on, no cold starts, but the team would run HTTPS certificates, OS updates, and restarts |
| Free tiers with 512 MB (Render, Railway, and similar) | Rejected: the model does not fit in memory |
| Separate model server (TensorFlow Serving, SageMaker, Vertex AI endpoints) | Rejected: a second service to deploy and secure, more cost, and against the modular-monolith rule without a measured need |
| On-device inference (TFLite) | Rejected: prohibited without explicit approval (`CLAUDE.md`), and it splits model versions across devices |
| Hugging Face Spaces and similar demo hosts | Rejected: public by default, not suitable for health photos |
| Supabase Edge Functions | Rejected for the API: small JavaScript functions with tight memory limits; they cannot run TensorFlow |

## Decision (proposed)

Run the existing API, unchanged in behavior, as **one container on Google
Cloud Run**. Supabase and Gemini stay where they are.

```text
Phone app ──HTTPS──▶ Cloud Run: FastAPI + ResNet50 + expert system
                        │              │                 │
                        ▼              ▼                 ▼
                Supabase Postgres  Supabase Storage   Gemini API
                (session pooler)   (private bucket)   (paid tier, text only)
Phone app ─────▶ Supabase Auth (sign-in only, ADR 0004)
```

### Container image

- Built from `services/api` with `intelligence/` installed and the
  `[inference]` extra (TensorFlow).
- **The model is copied into the image at build time**, and the build fails if
  its SHA-256 does not match `models/manifest.json`. Startup then does not
  depend on downloading from GitHub, and each image carries exactly one known
  model version. The image is about 1 GB, which Cloud Run accepts.
- The model file stays out of Git history, as now; the build fetches it from
  the release named in the manifest.
- The startup check in `load_predictor` still runs, so a corrupted file can
  never be served.

### Cloud Run settings

| Setting | Value | Reason |
|---|---|---|
| Region | The Google Cloud region nearest the Supabase project's region (for example Supabase AWS `us-east-1` with Cloud Run `us-east4`) | Each request makes several database calls; cross-country latency adds up |
| CPU and memory | 1 vCPU, 2 GiB | Fits the model with headroom |
| Minimum instances | **0** normally; **1** only on demo days | Scale to zero keeps cost near zero; a cold start waits about 10 to 15 s while the model loads |
| Maximum instances | 2 to 3 | Each instance can hold up to 10 database connections; this keeps the total under the Supabase free plan's limit |
| Request timeout | 60 s | Matches the app's analysis timeout (`ANALYSIS_REQUEST_TIMEOUT_MS`) |
| Health check | `GET /api/v2/health` | Already exists |
| Authentication at the edge | Public URL | The API verifies Supabase tokens itself (ADR 0004); Cloud Run IAM would block the app |

### Secrets and configuration

- `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and later the Gemini key go
  into **Secret Manager**, exposed to the service as environment variables. Never in
  the image, the repository, the app, or `EXPO_PUBLIC_*` variables.
- `MIGRATION_DATABASE_URL` is **not** given to the service. Migrations run from
  a developer's computer or CI before a deploy; the running API never holds the
  migration login (as today).
- Non-secret settings (`SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET`,
  `SIGNED_URL_TTL_SECONDS`, `LOAD_MODEL`) are plain environment variables on
  the service, as listed in `services/api/.env.example`.
- `CORS_ORIGINS` lists only the web-preview origin, if one is hosted; native
  apps do not need CORS.
- The mobile build sets `EXPO_PUBLIC_API_V2_URL=https://<service URL>`.

### Gemini (for Milestone 7)

- Use the **paid tier** of the Gemini API in the same Google Cloud project, not
  the free tier. Under Google's terms at the time of writing, free-tier prompts
  may be used to improve Google's products; this app's prompts describe users'
  health results. Confirm the current terms when setting it up.
- Send only the structured result (finding, probabilities, risk level,
  rule-set facts), never the photo or personal details.

### Cost controls

- A **budget alert at about $10 a month** on the project from the first day.
- Scale to zero except on demo days.
- Ask the course instructor about Google Cloud education credits before
  enabling billing.

Expected cost, to be checked against current prices before committing:

| Usage | Cloud Run | Gemini (paid) | Supabase |
|---|---|---|---|
| Development, scale to zero | About $0, within the free allowance | About $0 to $1 | Free plan |
| Plus a few demo days kept warm | A few dollars | About $1 | Free plan |
| Kept warm all month (avoid) | About $30 to $60 | About $1 to $5 | Free plan |

### Supabase free-plan limits to plan around

- **Idle projects pause** after about a week without activity. Open the app or
  dashboard the day before a demo, or upgrade for the demo month.
- **Storage is small** (about 1 GB of files). Photos can be up to 10 MB; delete
  test analyses, and the 30-day purge job (Milestone 5) keeps deleted data from
  accumulating.

## Consequences

**Positive**

- No change to API code or behavior: the same container runs locally and in
  the cloud.
- HTTPS, secrets, logs, and restarts are managed by the platform.
- Near-zero cost outside demos; one bill and one budget alert with Gemini.
- Each deployed image is traceable to one model version.

**Negative**

- Cold starts of about 10 to 15 s after idle while the model loads. The app's
  60 s timeout covers it, but the first analysis after idle is slow.
- Two providers (Google Cloud and Supabase) to manage, each with its own
  dashboard and limits.
- Free-plan limits (Supabase pausing and storage, Cloud Run allowance) need
  watching before demos.

## When to revisit

- Cold starts become a problem in real use: keep one instance warm, or convert
  the model to ONNX Runtime to load faster. Converting is a behavior-sensitive
  change (`CLAUDE.md`): V1 regression fixtures must still match, and the model
  version changes.
- Traffic grows past what 2 to 3 instances handle: raise the maximum together
  with the Supabase connection budget, or consider the asynchronous path in
  `V2_ARCHITECTURE.md`.
- The project moves beyond a capstone (real users, production data): revisit
  Supabase's paid plan for backups, and the regulatory scope in `CLAUDE.md`.

## Not decided here

- Continuous deployment from GitHub Actions (versus manual deploys). Decide when
  Milestone 9 starts.
- Hosting the Expo web preview. Not needed for the mobile app.
- App store distribution of the mobile app (Expo builds); separate from the API.
