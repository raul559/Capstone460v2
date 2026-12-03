# SkinAI V2 Data Model (PostgreSQL)

File: `docs/architecture/DATA_MODEL.md`

- **Status:** Design. Nothing is created in any database yet. Tables are built
  from SQLAlchemy models with Alembic migrations in `services/api/` (Milestone 5,
  pair-programmed). This page is the source of truth for the schema; update it
  in the same change as any migration.
- **Hosting:** Supabase PostgreSQL 17, reached only by the API
  ([ADR 0002](decisions/0002-supabase-postgresql-and-storage.md)).
- **Decisions still open** are listed at the end and marked **[Decision]**
  where they appear.

## What the database is for

PostgreSQL holds the structured record of every analysis, so that each result
is traceable and retrievable after a restart. CLAUDE.md requires every
completed analysis to record:

| Requirement | Where it lives |
|---|---|
| Model version | `analyses.model_version` |
| Rule-set version | `analyses.rule_set_version` |
| Preprocessing version | `analyses.preprocessing_version` |
| Top predictions and probabilities | `predictions` |
| Intake evidence used | `intake_responses` |
| Expert-system result | `expert_results` and `analyses.risk_level` |
| Analysis timestamp | `analyses.created_at`, `analyses.completed_at` |

What it does **not** hold:

- **Images.** They live in private Supabase Storage; a row keeps only the
  object key, MIME type, size, and checksum.
- **Passwords or tokens.** Sign-in belongs to the identity provider
  (Milestone 6); the database stores only the provider's subject ID.
- **Email or names**, unless a feature needs them later ([Decision] D3).

## Design principles

1. **Private schema.** Tables live in a schema named `app`, not `public`.
   Supabase automatically exposes `public` through its REST API; a schema that
   is not in the API's exposed list cannot be reached that way at all. This
   backs up the rule that only FastAPI talks to the database.
2. **RLS on, no policies.** Every table has row-level security enabled with no
   policies, so a leaked public key could read nothing even if the schema were
   exposed by mistake. The API connects with its own role (below) and enforces
   ownership in code.
3. **UUID primary keys** for everything the API exposes (CLAUDE.md: UUIDs for
   externally visible IDs). [Decision] D1 covers v4 versus time-ordered v7.
4. **Constraints over comments.** Allowed values are enforced with `check`
   constraints on `text` columns (easier to change in a migration than Postgres
   enum types), and the database refuses impossible states, such as a
   completed analysis without a risk level.
5. **Unanswered is `null`, never a default.** Intake answers are nullable with
   no defaults. A missing answer must never become "no" (CLAUDE.md: do not
   substitute missing intake fields with clinically meaningful values).
6. **Every foreign key is indexed**, and the user's history query has its own
   index.
7. **`timestamptz` for all times**, stored in UTC.
8. **Least-privilege roles.** The API never connects as `postgres`.

## Tables (Milestone 5)

```mermaid
erDiagram
    USERS ||--o{ ANALYSES : owns
    ANALYSES ||--o| INTAKE_RESPONSES : "has (if submitted)"
    ANALYSES ||--o{ PREDICTIONS : "has one per class"
    ANALYSES ||--o| EXPERT_RESULTS : produces

    USERS {
        uuid id PK
        text identity_subject UK "null until Milestone 6"
        text role "patient | clinician | admin"
        timestamptz created_at
        timestamptz updated_at
    }
    ANALYSES {
        uuid id PK
        uuid user_id FK
        uuid idempotency_key "unique per user"
        text status "pending | processing | completed | failed | deleted"
        text risk_level "null unless completed"
        text failure_code "set when failed"
        text model_version
        text rule_set_version
        text preprocessing_version
        text image_object_key UK
        text image_mime_type
        int image_size_bytes
        text image_sha256
        timestamptz created_at
        timestamptz completed_at
        timestamptz deleted_at
    }
    INTAKE_RESPONSES {
        uuid analysis_id PK,FK
        text age_range
        text sex_at_birth
        text body_location
        int duration_days
        bool rapid_change
        bool bleeding
        bool itching
        bool pain
        text fitzpatrick_type
        text sun_exposure
        timestamptz created_at
    }
    PREDICTIONS {
        uuid analysis_id PK,FK
        text label PK
        smallint rank
        double probability
    }
    EXPERT_RESULTS {
        uuid analysis_id PK,FK
        text primary_result
        numeric high_risk_cf
        numeric moderate_risk_cf
        numeric low_risk_cf
        numeric clinician_review_cf
        jsonb reasoning_trace
        timestamptz created_at
    }
```

### `app.users`

One row per person. Exists from Milestone 5 so analyses have an owner; until
sign-in exists (Milestone 6), local development uses one seeded development
user.

| Column | Type | Rules |
|---|---|---|
| `id` | `uuid` | Primary key |
| `identity_subject` | `text` | Unique; the identity provider's user ID (`sub`); null until Milestone 6 |
| `role` | `text` | `patient`, `clinician`, or `admin`; default `patient`; changed only server-side |
| `created_at`, `updated_at` | `timestamptz` | Default `now()` |

### `app.analyses`

The center of the model: one row per submitted image.

| Column | Type | Rules |
|---|---|---|
| `id` | `uuid` | Primary key; also the storage key's folder |
| `user_id` | `uuid` | References `users(id)`; `on delete cascade` |
| `idempotency_key` | `uuid` | Generated by the app per submission; unique per user, so a retried upload returns the existing analysis instead of creating a second one |
| `status` | `text` | `pending`, `processing`, `completed`, `failed`, `deleted` |
| `risk_level` | `text` | `high_risk`, `moderate_risk`, `low_risk`, `clinician_review`; required when `completed`, null otherwise |
| `failure_code` | `text` | Required when `failed` (for example `image_rejected`, `inference_error`) |
| `model_version`, `rule_set_version`, `preprocessing_version` | `text` | Required when `completed` |
| `image_object_key` | `text` | Unique; for example `analyses/<id>/original.jpg` |
| `image_mime_type` | `text` | `image/jpeg` or `image/png` |
| `image_size_bytes` | `integer` | Greater than 0 |
| `image_sha256` | `text` | 64 lowercase hex characters |
| `created_at` | `timestamptz` | Default `now()` |
| `completed_at` | `timestamptz` | Set when the status becomes `completed` or `failed` |
| `deleted_at` | `timestamptz` | Set when the status becomes `deleted` |

The check constraints make the safety rules structural:

- A failed analysis has a `failure_code` and **no** `risk_level`, so a failure
  can never be read back as a low-risk result.
- A completed analysis has a `risk_level` and all three version fields.

Indexes:

- `(user_id, created_at desc, id desc)`: the history list, read with keyset
  pagination (see Scalability). It also covers the foreign key.
- Unique `(user_id, idempotency_key)`: duplicate-submission protection.

Once an analysis is `completed`, its result columns, predictions, and expert
result are never updated. A new model or rule set produces new analyses; old
ones keep the versions they were computed with.

### `app.intake_responses`

The questionnaire answers used as expert-system evidence. One row per analysis,
keyed by the analysis ID (a 1:1 relationship needs no separate ID). Optional:
an analysis can exist without intake answers.

| Column | Type | Rules |
|---|---|---|
| `analysis_id` | `uuid` | Primary key; references `analyses(id)`; `on delete cascade` |
| `age_range` | `text` | [Decision] D2: ranges such as `under_30`, `30_49`, or an exact age |
| `sex_at_birth` | `text` | `female`, `male`, `prefer_not_to_say` |
| `body_location` | `text` | Allowed values from the expert-system evidence mapping (Milestone 2) |
| `duration_days` | `integer` | 0 or more |
| `rapid_change`, `bleeding`, `itching`, `pain` | `boolean` | **Nullable, no default**: null means unanswered |
| `fitzpatrick_type` | `text` | `I` to `VI` |
| `sun_exposure` | `text` | Allowed values set with the questionnaire |
| `created_at` | `timestamptz` | Default `now()` |

Every column except the key is nullable, because every question is optional.
The exact field list must match what the questionnaire collects and what the
expert system uses. That mapping is student-led work in Milestone 2, and this
table changes with it. Free-text medical history and medications from the
original architecture data model are **left out** ([Decision] D3): CLAUDE.md
requires approval before storing additional health information.

### `app.predictions`

The model's output for one analysis: one row per class, so all seven
probabilities are kept ([Decision] D4).

| Column | Type | Rules |
|---|---|---|
| `analysis_id` | `uuid` | References `analyses(id)`; `on delete cascade` |
| `label` | `text` | One of the seven classes: `akiec`, `bcc`, `bkl`, `df`, `mel`, `nv`, `vasc` |
| `rank` | `smallint` | 1 is the most likely class; unique per analysis |
| `probability` | `double precision` | Between 0 and 1 |

Primary key `(analysis_id, label)`; unique `(analysis_id, rank)`. The labels
match the model's class order, owned by `intelligence/ml/labels.py`; the
allowed list here changes only together with a model change (ADR 0001).

### `app.expert_results`

The certainty-factor engine's deterministic result for one analysis.

| Column | Type | Rules |
|---|---|---|
| `analysis_id` | `uuid` | Primary key; references `analyses(id)`; `on delete cascade` |
| `primary_result` | `text` | Same four values as `analyses.risk_level` |
| `high_risk_cf`, `moderate_risk_cf`, `low_risk_cf`, `clinician_review_cf` | `numeric(5,4)` | Certainty factors, between -1 and 1 |
| `reasoning_trace` | `jsonb` | Which rules fired, with their inputs and CFs, for explanation and audit |
| `created_at` | `timestamptz` | Default `now()` |

`analyses.risk_level` repeats `primary_result` on purpose: the history list
reads one table, while `expert_results` keeps the full evidence. Both are
written in the same transaction.

## Later milestones (not created yet)

Designed in the architecture diagrams, added only when their milestone starts:

| Table | Milestone | Purpose |
|---|---|---|
| `explanations` | 7 | Gemini text for an analysis, stored separately from the deterministic result, with provider and model |
| `conversations`, `conversation_messages` | 7 | Assistant chat sessions |
| `reports` | 8 | Shareable summaries and clinician notes |

## Database roles

| Role | Used by | Can do |
|---|---|---|
| `skinai_migrator` | Alembic, run by a developer or the deploy workflow | Owns the `app` schema; creates and alters tables |
| `skinai_api` | The running FastAPI app | `select`, `insert`, `update`, `delete` on `app` tables; nothing else; no access to `public` or Supabase's internal schemas |

Both are login roles whose passwords live with the other server secrets (ADR
0002). Creating them is a one-time bootstrap step documented with the first
migration. `DATABASE_URL` in `services/api/.env.example` points at
`skinai_api`; migrations use a separate URL.

## Lifecycle

```text
POST /analyses   -> same (user, idempotency_key) exists? return that analysis
                 -> insert analyses (pending) -> processing
                 -> quality gate fails:  failed + failure_code, no predictions
                 -> success:             predictions + expert_results +
                                         completed + risk_level + versions
                                         (one transaction)
DELETE /analyses -> status deleted, deleted_at set, image object removed;
                    rows purged after the retention period ([Decision] D5)
```

## How the API uses it

- **Repositories** in `app/repositories/` are the only code that queries these
  tables. Every query for user data filters by the user ID taken from the
  verified token (Milestone 6), which is what the "user A cannot read user B's
  analysis" test checks.
- **ORM models** in `app/db/models/` mirror these tables. They are never
  returned to the app; responses use Pydantic schemas in `app/schemas/`.
- **Connections** use Supabase's direct or session connection (port 5432); see
  ADR 0002.

## Scalability and evolution

Principles from *Designing Data-Intensive Applications* (Kleppmann, DDIA) and
common practice, applied to this schema. The aim is not to build for scale now
(CLAUDE.md: no infrastructure without a measured need), but to make sure
nothing here has to be redesigned to scale later.

### Where the bottleneck really is

At any realistic SkinAI load, the **bottleneck is model inference** (seconds of
CPU and hundreds of MB of memory per request), not PostgreSQL. A completed
analysis writes about a dozen small rows. The database design's job is to never
become the second bottleneck and to support the planned move to asynchronous
inference without a schema change.

### Principles applied

| DDIA idea | Applied here | Why it keeps scaling open |
|---|---|---|
| **System of record vs. derived data** (DDIA ch. 11-12) | PostgreSQL is the system of record for analyses. Images live in object storage; anything else (search, analytics, caches) is derived and rebuildable from these tables | Each store scales independently; blobs never bloat the database or backups |
| **Choose the data model by its relationships** (ch. 2) | Relational tables for the user, analysis, prediction, and result relationships; `jsonb` only for the self-contained reasoning trace, which is always read whole with its analysis | Joins stay simple and constrained; the trace keeps document locality without a schema per rule |
| **Index for the access paths you have** (ch. 3) | One composite index for history, unique indexes that double as lookups, foreign keys covered; no speculative indexes | Each index adds write cost (write amplification); this set covers every planned query |
| **Schema evolution, backward and forward compatible** (ch. 4) | Alembic migrations, expand then contract: add nullable columns or new tables first, deploy code that uses them, remove old columns in a later release. Never rename or change a type in one step. Allowed values are `check` constraints, not enum types. API contracts are versioned (`/api/v2`) and separate from ORM models | Old and new API versions can run against the same database during a deploy (rolling upgrades, no downtime) |
| **Immutable facts** (ch. 11-12, event-log thinking) | Completed results are never updated; each analysis records the model, rule-set, and preprocessing versions it used | Results stay reproducible and auditable as models change; immutable rows are safe to cache and replicate |
| **Transactions where they buy correctness** (ch. 7) | The result write (predictions, expert result, `completed` status) is one transaction at the default `read committed` isolation; check constraints reject invalid states | Readers never see a half-written result, without heavy locking |
| **Idempotency over exactly-once** (ch. 8, 11) | `idempotency_key`, unique per user | Mobile networks time out and retry; a retry returns the same analysis instead of a duplicate. The same key makes a future queue consumer safe to retry |
| **Replication and read-your-writes** (ch. 5) | Not needed now. If read replicas are added later, history can be read from a replica, but the result screen right after a submission reads from the primary | Replicas can be added without code changes outside the repositories |
| **Partitioning** (ch. 6) | Not needed now. UUID keys need no central sequence, and every user-data query carries `user_id`, so `analyses` could later be partitioned by `user_id` (hash) or `created_at` (range) | No global counters or cross-user queries in the hot path block a later split |
| **Asynchronous processing via a log or queue** (ch. 11) | The `pending` and `processing` statuses already model a job's life. The V2_ARCHITECTURE async path (queue plus inference worker) needs no new columns; a transactional outbox table would be added then | Inference can move to workers when measured latency requires it |

### Practices that prevent common bottlenecks

- **Keyset pagination, not `offset`.** History pages use
  `where user_id = :u and (created_at, id) < (:last_created_at, :last_id)
  order by created_at desc, id desc limit :n`, served by the composite index.
  Offset pagination slows down linearly as history grows.
- **No N+1 queries.** Loading an analysis with its predictions and expert
  result uses one query per table (or a join), never one query per prediction.
- **Bounded connections.** The API uses a small SQLAlchemy connection pool
  against Supabase's session pooler. Each API instance's pool size times the
  number of instances must stay under the project's connection limit; size it
  when choosing the host.
- **Short transactions.** Never hold a database transaction open while
  uploading an image or running inference. Store the image and run the model
  first, then write the results in one short transaction.
- **Small hot rows.** No large text or blobs in `analyses`; the trace lives in
  `expert_results` and images in storage, so the history query reads narrow
  rows.
- **Observe before optimizing.** Use Supabase's query performance and index
  advisors, and `explain analyze` on the history query, before adding indexes
  or infrastructure.
- **Backups and recovery.** Supabase takes daily backups on paid plans;
  point-in-time recovery is a paid add-on. Decide what the final-demo database
  needs before real users.

### What would change at much larger scale, and why it is not blocked

| Trigger (measured) | Change | Blocked by this design? |
|---|---|---|
| Inference latency or timeouts | Queue plus worker, `202 Accepted` and polling | No: statuses and idempotency already fit |
| Read load on history | Read replica for history reads | No: repositories isolate queries |
| `analyses` grows very large | Partition by `created_at` or `user_id` | No: UUID keys, user-scoped queries |
| Analytics or reporting | Copy to a separate analytical store (derived data) | No: the transactional schema stays unchanged |
| Moving off Supabase | `pg_dump` to any PostgreSQL host | No: standard PostgreSQL, no Supabase-only features in the schema |

## Decisions for the student

| ID | Decision | Options | Recommendation |
|---|---|---|---|
| D1 | UUID version | v4 (`gen_random_uuid()`, built in) or v7 (time-ordered, generated in Python; Postgres 17 has no built-in v7) | v4 to start; the data volume is small, and switching later only affects new rows |
| D2 | Age | Ranges (what the questionnaire proposal collects) or exact age (V1 and the original data model) | Whatever the expert-system evidence mapping needs; ranges collect less personal data |
| D3 | Extra health and personal data | Medical history, medications, email | Leave out until a feature needs them and the team approves (CLAUDE.md) |
| D4 | Predictions kept | All seven classes or top-K | All seven: complete audit trail, negligible size |
| D5 | Retention | How long deleted and old analyses are kept | Purge deleted rows and images within 30 days; decide before real users |
