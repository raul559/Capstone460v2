# services/api

FastAPI backend for SkinAI V2. Today it serves:

| Endpoint | Auth | Purpose |
|---|---|---|
| `GET /api/v2/health` | None | Liveness check |
| `GET /api/v2/me` | Bearer token | The signed-in user's account, created on first call |
| `PUT /api/v2/me/profile` | Bearer token | Replace the user's optional first and last name |
| `GET /api/v2/me/data` | Bearer token | What SkinAI holds about the user: account facts and counts, no content |
| `POST /api/v2/analyses` | Bearer token, `Idempotency-Key` header (UUID) | Multipart: `image` (JPG or PNG, up to 10 MB, 64 px to 50 MP) and the intake fields (`rapid_change`, `bleeding`, `itching`, `pain` required as `yes`/`no`/`not_sure`; the rest optional). Runs preprocessing, the model, and the expert system; 201 with the analysis, or 200 with the existing one for a repeated key. A failure after a valid upload is saved as `failed` with a `failure_code` and no risk level. 413/415/422 for bad uploads, 503 `model_unavailable` when the model is not loaded |
| `GET /api/v2/analyses?limit=&cursor=` | Bearer token | The user's history, newest first; keyset pages (`limit` 1-50, default 20) with an opaque `next_cursor` |
| `GET /api/v2/analyses/{id}` | Bearer token | One of the user's own analyses with its predictions. Missing, deleted, and other users' analyses all return the same 404 |
| `GET /api/v2/analyses/{id}/image` | Bearer token | A signed photo link that expires after `SIGNED_URL_TTL_SECONDS`, issued only after the ownership check |
| `DELETE /api/v2/analyses/{id}` | Bearer token | Soft-delete (gone from history at once) and remove the photo. D5 promises the rows are purged within 30 days; **the purge job is not built yet** (IMPLEMENTATION_PLAN Milestone 5) |
| `POST /api/v2/assistant/messages` | Bearer token | JSON: `message` (1-1000 chars), optional `history` (up to 12 earlier `user`/`assistant` turns), and at most one of `analysis_id` or `condition` (a class code). The server loads the analysis under the caller's account (404 for others'), gives Gemini the saved result as fixed context, and returns `reply` with `provider`, `model`, and `prompt_version`. Explains, never changes the result; nothing is stored. 503 `assistant_unavailable` without `GEMINI_API_KEY` or when the provider fails |
| `GET /api/v2/privacy` | None | Versioned plain-language data notice (`services/privacy_notice.py`; update its version with any wording change) |

Tokens are Supabase Auth access tokens, verified against the project's public
keys (ADR 0004). Every analyses route is owner-scoped in its SQL and answers
`Cache-Control: no-store`. Errors use one shape: `{"error": {"code": ..., "message": ...}}`.
The service is deployed on Google Cloud Run (`services/api/Dockerfile`,
`cloudbuild.yaml`; steps in `docs/v2/DEVELOPMENT.md`).

**Interactive reference:** FastAPI serves the generated OpenAPI contract at
`/docs` (Swagger UI) and `/openapi.json`, locally and on the hosted URL. It is
always current because it is built from the Pydantic schemas; the table above
is the summary.

**Class diagram:**
[`docs/architecture/V2_API_UML.svg`](../../docs/architecture/V2_API_UML.svg)
shows the packages, the main classes and functions, and the two provider
interfaces (`ImageStorage`, `AssistantModel`) with their adapters.

## Layout

| Path | Layer | Rule |
|---|---|---|
| `app/main.py` | App setup | Creates the FastAPI app and mounts routers under `/api/v2` |
| `app/api/routes/` | Transport | Thin handlers: validate, call one service, return a schema |
| `app/schemas/` | Contracts | Pydantic request and response models |
| `app/services/` | Use cases | Orchestrates storage, inference, expert evaluation, persistence |
| `app/repositories/` | Persistence boundary | The only code that queries PostgreSQL |
| `app/db/`, `app/db/models/` | Database | Engine, session, ORM models (storage shapes, never API contracts) |
| `app/integrations/storage/` | Provider adapter | The only code that talks to Supabase Storage |
| `app/integrations/assistant/` | Provider adapter | The `AssistantModel` interface and the Gemini adapter; the only code that calls Gemini |
| `app/core/` | Cross-cutting | Typed settings, token verification, errors |
| `tests/` | Tests | `unit/` (no network or database) and `integration/` (real model, real Gemini; skipped when the model file or key is missing) |

Dependencies point inward: routes call services, and services call repositories
and integration interfaces. Routes never touch the ORM or a provider SDK. The
full rules are in
[`docs/architecture/REPOSITORY_STRUCTURE.md`](../../docs/architecture/REPOSITORY_STRUCTURE.md).

## Configuration

Settings come from environment variables, loaded by `app/core/` (Milestone 5).
The template is [`.env.example`](.env.example): copy it to `.env`, which Git
ignores. These values are server-only secrets; see
[ADR 0002](../../docs/architecture/decisions/0002-supabase-postgresql-and-storage.md).

## Commands

Setup, running, and tests: [`docs/v2/DEVELOPMENT.md`](../../docs/v2/DEVELOPMENT.md).
