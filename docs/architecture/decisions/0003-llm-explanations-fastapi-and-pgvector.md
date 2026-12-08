# ADR 0003: LLM explanations in FastAPI, grounded with pgvector in Supabase

File: `docs/architecture/decisions/0003-llm-explanations-fastapi-and-pgvector.md`

- **Status:** Accepted for development by the student lead on 2026-12-08, as
  "A without D" first (see "First step" below). D (pgvector grounding) and
  stored explanations remain proposed.
- **Date:** 2026-12-03
- **Builds on:** [ADR 0002](0002-supabase-postgresql-and-storage.md) (Supabase
  behind the API) and [`DATA_MODEL.md`](../DATA_MODEL.md).

## Context

V2 keeps Gemini behind an `AssistantService` abstraction
([`V2_ARCHITECTURE.md`](../V2_ARCHITECTURE.md), "AI Assistant" and "Keep the LLM
Outside the Decision Boundary"). The LLM may explain a deterministic result and
rephrase approved medical facts; it may never set or change the risk level.

With Supabase chosen for the database, there are several places an LLM call
could live:

| Option | Description |
|---|---|
| **A** | Gemini called from FastAPI's `AssistantService`; explanations stored in Supabase PostgreSQL |
| B | Gemini called from a Supabase Edge Function (TypeScript/Deno) |
| C | Database triggers or webhooks that call the LLM on insert |
| **D** | pgvector in Supabase PostgreSQL to retrieve curated passages that ground the explanation |

## Decision (proposed): A + D

The LLM call stays in FastAPI (**A**). Supabase stores the explanations and,
when grounded answers are needed, a small vector index of reviewed educational
content (**D**).

```text
AnalysisService ──> deterministic risk result (stored, immutable)
        │
        └─> AssistantService
              1. retrieve vetted passages   ──> Supabase Postgres (pgvector)
              2. prompt Gemini with: structured result + passages
                 (no image, no identity, no intake free text)
              3. store the explanation      ──> Supabase Postgres (explanations)
```

### Rules

1. **The LLM never decides.** It receives the completed, immutable result and
   returns text. It cannot write `risk_level` or any result table; the database
   already rejects changes to completed results' meaning by design
   (`DATA_MODEL.md`).
2. **Send the minimum to the provider.** Only the structured result (labels,
   probabilities, risk level, which rules fired) and retrieved passages. Never
   the image, user identifiers, or anything not needed to explain.
3. **Explanations are stored separately** from the deterministic result, with
   provider, model, prompt version, and the IDs of the passages used, so each
   explanation is traceable like a risk result.
4. **Grounding content is curated and versioned.** Passages come from reviewed
   educational text (for example the condition content behind the Learn More
   screen), never from user data or model outputs. Each passage records its
   source and version.
5. **Failure is safe.** If Gemini is unavailable or times out, the result screen
   shows the deterministic result and disclaimer without an explanation; it
   never retries by changing the result or shows a partial answer as complete.
6. **The Gemini key stays in the API's server environment**, like the Supabase
   keys (ADR 0002). Never in Supabase, the mobile app, or Git.

### Where it lives

| Piece | Location |
|---|---|
| `AssistantService` (orchestration, prompt assembly) | `services/api/app/services/assistant_service.py` |
| Gemini adapter (only code importing the Gemini SDK) | `services/api/app/integrations/assistant/` |
| Retrieval query (pgvector similarity search) | A repository in `services/api/app/repositories/` |
| Tables | `explanations`, `conversations`, `conversation_messages`, and, if grounding is used, `knowledge_passages` with a `vector` column (`DATA_MODEL.md`, later milestones) |
| Passage loading (embed and insert curated content) | A script under `scripts/`, run when content changes |

## First step (2026-12-08)

Built for the demo: option **A without D**, which the table below already
allows.

- `POST /api/v2/assistant/messages` (`services/api/app/api/routes/assistant.py`)
  calls `AssistantService` (`app/services/assistant_service.py`), which builds
  the context from the analysis loaded under the caller's account, or from a
  condition code, never from client-supplied results.
- The rules and context wording live in `app/services/assistant_prompt.py`,
  versioned as `assistant-v1`. Every reply returns its provider, model, and
  prompt version.
- The Gemini adapter (`app/integrations/assistant/gemini.py`) calls the REST
  `generateContent` endpoint through httpx; no SDK. The model is a setting
  (`GEMINI_MODEL`, default `gemini-3.8-flash`).
- **Nothing is stored.** Rule 3 (store explanations) is deferred: chat
  messages are health information, and storing additional health information
  needs explicit approval (`CLAUDE.md`). Logs carry provider, model, prompt
  version, and timing, never message text.
- Safety checks: unit tests prove the context comes from the server and that
  failures are safe; `tests/integration/test_real_assistant.py` sends attempts
  to change the risk or get a diagnosis to the real model (skipped without a
  key).

## Why not the others

| Option | Why not |
|---|---|
| B. Edge Function | A second backend in another language, with its own authorization, deploys, and tests. The result it explains lives in FastAPI, so it would need to call back in. Breaks the modular monolith and the single entry point (ADR 0002) |
| C. Triggers or webhooks | Hidden side effects on data writes; hard to test, retry, or observe; couples LLM latency and failures to persistence |
| A without D | Acceptable as a first step: explain from the structured result only. D is added when explanations need facts beyond the result, to avoid the model relying on general knowledge |
| A separate vector database (or FAISS) | New infrastructure without a measured need (CLAUDE.md); pgvector runs inside the existing Supabase Postgres |

## Consequences

- No new services: the LLM, retrieval, and storage stay within FastAPI and one
  Postgres database.
- Explanations become auditable and reproducible to the extent the provider
  allows (prompt version and passages are recorded; model output can still
  vary).
- pgvector adds an embedding step: choosing an embedding model and dimension is
  part of Milestone 7 and is recorded in this ADR when chosen.
- Provider swaps (another LLM or embedding model) touch only the adapter and a
  re-embedding script.

## Open questions for Milestone 7

- Is grounding (D) needed for the first release, or is explaining the structured
  result enough?
- Which embedding model and vector dimension, and is it run by the same
  provider as the LLM?
- Who reviews and approves the curated passages, and how are they versioned?
- Prompt design and tests: how are explanations checked for not contradicting
  the deterministic result and for keeping the disclaimer?
