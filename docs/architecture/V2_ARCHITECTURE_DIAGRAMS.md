# SkinAI V2 Architecture Diagrams

**Path:** `docs/architecture/V2_ARCHITECTURE_DIAGRAMS.md`

Visual companion to [`V2_ARCHITECTURE.md`](V2_ARCHITECTURE.md). That brief is the
source of truth: if a diagram here disagrees with it, the brief wins and this
file should be fixed. Folder paths follow
[`REPOSITORY_STRUCTURE.md`](REPOSITORY_STRUCTURE.md).

Diagrams are [Mermaid](https://mermaid.js.org/) and render on GitHub and in most
Markdown previewers. Two drawn pictures sit beside this file:
[`V2_TECHNICAL_ARCHITECTURE.svg`](V2_TECHNICAL_ARCHITECTURE.svg) (one-page
overview), [`V2_DEPLOYMENT.svg`](V2_DEPLOYMENT.svg) (where each part is
hosted), and [`V2_API_UML.svg`](V2_API_UML.svg) (UML class diagram of the API
and `intelligence/`). Update them with the Mermaid versions.

**Legend used in several diagrams**

| Style | Meaning |
|---|---|
| Solid box | Part of the V2 design |
| Dashed box | Optional or deferred until a measured need |
| "(planned)" in a label | Not built yet; everything else exists in the repository |

---

## 1. System context

Who and what SkinAI V2 talks to, as deployed (ADR 0002, 0004, 0006).

```mermaid
flowchart LR
    patient(["Patient<br/>phone user"])
    clinician(["Clinician<br/>reviewer role (planned)"])

    subgraph skinai["SkinAI V2"]
        mobile["Mobile app<br/>React Native + Expo"]
        api["FastAPI backend /api/v2<br/>model + expert system inside<br/>Google Cloud Run"]
    end

    subgraph supa["Supabase"]
        auth["Supabase Auth<br/>email + password"]
        pg[("PostgreSQL<br/>structured records")]
        obj[("Private Storage<br/>lesion photos")]
    end
    gemini["Gemini API<br/>explains only"]

    patient --> mobile
    clinician -.-> mobile
    mobile -- "sign in" --> auth
    mobile -- "HTTPS + access token" --> api
    api -- "verify token (public keys)" --> auth
    api --> pg
    api --> obj
    api -- "saved result as context" --> gemini
```

---

## 2. Layered architecture (modular monolith)

One deployable FastAPI app with internal layers. Intelligence code lives in the
top-level `intelligence/` package so it can be tested without the web layer.
Everything shown is built unless dashed.

```mermaid
flowchart TB
    subgraph client["Client · apps/mobile/src"]
        screens["app/ · Expo Router screens<br/>home · scan · questionnaire · intake · results<br/>history · analysis detail · chat · account · auth"]
        features["features/<br/>analysis · assistant · auth · account · camera · questionnaire · …"]
        apiclient["api/ · v2-client + analyses · assistant · me · privacy<br/>TanStack Query cache"]
        secure["Secure session storage<br/>tokens only"]
        screens --> features --> apiclient
        apiclient --- secure
    end

    subgraph api["API · services/api/app"]
        routes["api/routes<br/>health · me · privacy · analyses · assistant"]
        deps["api/dependencies<br/>current user · DB session · storage · assistant model"]
        schemas["schemas<br/>Pydantic request/response contracts"]
        services["services<br/>analysis (creation, pipeline, history) · assistant · user · privacy"]
        repos["repositories<br/>analysis · user · data inventory"]
        core["core<br/>config · security · exceptions"]
        integ["integrations<br/>storage (Supabase) · assistant (Gemini)"]
        routes --> deps
        routes --> schemas
        routes --> services
        services --> repos
        services --> integ
        core -.-> routes
        core -.-> services
    end

    subgraph intel["Intelligence · intelligence/"]
        ml["ml<br/>preprocessing · labels · predictor · model_registry"]
        expert["expert<br/>evidence · rules · certainty factors · engine"]
    end

    subgraph data["Data and external"]
        pg[("Supabase PostgreSQL<br/>SQLAlchemy + Alembic")]
        obj[("Supabase Storage<br/>private bucket")]
        idp["Supabase Auth"]
        gemini["Gemini"]
        model[/"ResNet50 .keras<br/>pinned by models/manifest.json"/]
    end

    apiclient -- "HTTPS /api/v2" --> routes
    services --> ml
    services --> expert
    ml --> model
    repos --> pg
    integ --> obj
    integ --> gemini
    core -- "token keys" --> idp
```

---

## 3. Analysis request: `POST /api/v2/analyses`

The main flow, including the image quality gate. It runs synchronously inside
the request. Gemini is **not** part of it: explanations come later, on request,
from the chat (diagram 3b).

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant M as Mobile app
    participant A as FastAPI route
    participant S as Analysis services
    participant Q as Upload validation
    participant ML as ML inference<br/>(ResNet50)
    participant ES as Expert system<br/>(certainty factors)
    participant ST as Supabase Storage
    participant DB as PostgreSQL

    U->>M: Take or pick photo, answer intake questions
    M->>A: multipart: image + intake fields<br/>Bearer token + Idempotency-Key
    A->>A: Verify token, validate fields
    A->>S: create analysis(user, image, intake, key)
    S->>Q: check type, size, dimensions, decodability
    alt upload rejected
        Q-->>S: reason
        S-->>A: 413 / 415 / 422
        A-->>M: structured error
        M-->>U: "Choose another photo" guidance
    else upload accepted
        S->>ST: store photo (private key)
        S->>ML: predict(image)
        ML-->>S: 7 probabilities + model_version
        S->>ES: evaluate(predictions, intake evidence)
        ES-->>S: risk level + CF scores + rule_set_version
        S->>DB: save analysis, intake, predictions, expert result
        Note over S,DB: A failure after a valid upload is saved as<br/>failed with a failure_code and no risk level
        S-->>A: AnalysisDetail
        A-->>M: 201 (or 200 for a repeated Idempotency-Key)
        M-->>U: Result screen + disclaimer + Ask SkinAI
    end
```

### 3b. Asking about a result: `POST /api/v2/assistant/messages`

ADR 0003, first step. The client sends only the question, recent turns and the
analysis id; the server loads the saved result itself. Nothing is stored.

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant M as Mobile chat
    participant A as FastAPI route
    participant S as AssistantService
    participant DB as PostgreSQL
    participant G as Gemini

    U->>M: Ask a question about a result
    M->>A: message + last 12 turns + analysis_id<br/>Bearer token
    A->>S: reply(user, request)
    S->>DB: load analysis WHERE owner = user
    alt not the user's analysis
        DB-->>S: none
        S-->>M: 404 (Gemini never called)
    else found
        S->>G: rules (assistant-v1) + saved result as fixed context + turns
        G-->>S: explanation text
        S-->>M: reply + provider + model + prompt_version
        M-->>U: Answer (or "can't answer right now" + Try again)
    end
```

---

## 4. Decision boundary

Only the deterministic path decides the risk level. Gemini reads the saved
result afterwards and cannot change it.

```mermaid
flowchart LR
    img["Lesion image"] --> qg{"Upload validation"}
    qg -- "fails" --> retake["Error message<br/>no prediction"]
    qg -- "passes" --> pre["Preprocessing<br/>224×224 RGB"]
    pre --> net["ResNet50<br/>7 HAM10000 classes"]
    net --> probs["Class probabilities"]
    intake["Intake evidence<br/>rapid change · bleeding<br/>itching · pain · …"] --> cf
    probs --> cf["Certainty-factor<br/>expert system"]
    cf --> risk["Risk level<br/>saved with versions"]

    subgraph deterministic["Deterministic · versioned · regression-tested"]
        qg
        pre
        net
        probs
        cf
        risk
    end

    risk --> ui["Result screen"]
    risk -- "loaded by the server<br/>as fixed context" --> llm["Gemini (chat)<br/>explains only · nothing stored"]
    llm --> chat["Chat answer"]

    llm -. "may NOT change" .-> risk

    style deterministic fill:#e3eef2,stroke:#1f6f8b
    style llm stroke-dasharray: 5 5
```

---

## 5. Data model

The full schema (tables, columns, constraints, indexes, roles, and the
scalability principles behind them) is defined in
[`DATA_MODEL.md`](DATA_MODEL.md), the single source of truth. Milestone 5
creates `users`, `analyses`, `intake_responses`, `predictions`, and
`expert_results`; explanations, conversations, and reports are added in their
own milestones. UUIDs identify everything the API exposes; images live in
object storage and are referenced by key.

---

## 6. Sign-in and authorization

Supabase Auth (ADR 0004). The app signs in with email and password; the API
verifies every token against Supabase's public keys and is the only place
ownership and roles are enforced.

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant M as Mobile app
    participant KS as Secure storage
    participant SA as Supabase Auth
    participant A as FastAPI
    participant DB as PostgreSQL

    U->>M: Email + password
    M->>SA: signInWithPassword
    SA-->>M: Access token + refresh token
    M->>KS: Store session (OS-encrypted)
    M->>A: GET /api/v2/analyses<br/>Authorization: Bearer access token
    A->>SA: Fetch public signing keys (cached)
    A->>A: Verify ES256 signature, issuer, expiry
    A->>DB: Find or create user by Supabase subject
    A->>DB: SELECT analyses WHERE user_id = current user
    A-->>M: Only this user's analyses
    Note over A: Roles come from the server,<br/>never from the client
    M->>SA: Refresh the session when the token expires
```

---

## 7. Image storage and access

Images never go into ordinary database columns and are never public.

```mermaid
flowchart LR
    M["Mobile app"] -- "upload with analysis request" --> A["FastAPI"]
    A -- "put object<br/>key = analysis UUID" --> O[("Private bucket<br/>encrypted at rest")]
    A -- "store key + checksum + MIME" --> P[("PostgreSQL")]
    M -- "request image for analysis X" --> A
    A -- "ownership check" --> P
    A -- "issue short-lived signed URL" --> M
    M -- "fetch via signed URL" --> O
    D["Delete analysis"] --> A
    A -- "delete row + object<br/>per retention policy" --> O
```

---

## 8. Inference: now and later

```mermaid
flowchart TB
    subgraph now["First release · synchronous"]
        direction LR
        m1["Mobile"] --> a1["POST /analyses"] --> r1["Model + rules<br/>in the request"] --> res1["Result in response"]
    end

    subgraph later["Later · only after measured need"]
        direction LR
        m2["Mobile"] --> a2["POST /analyses<br/>status = pending"] --> q[["Queue<br/>Redis + Celery/RQ<br/>or cloud tasks"]] --> w["Inference worker"] --> db2[("Save predictions<br/>+ expert result")]
        db2 --> poll["Mobile polls or<br/>gets a notification"]
    end

    now -. "switch when latency, timeouts<br/>or model memory become a problem" .-> later
    style later stroke-dasharray: 5 5
```

---

## 9. Mobile app structure

Routes in `apps/mobile/src/app/` and the features they compose. All shown are
built. The chat opens as a modal from the floating **Ask SkinAI** button or
from a result.

```mermaid
flowchart TB
    root["_layout.tsx<br/>theme · auth gate · query client"]
    root --> auth["(auth)<br/>login · register"]
    root --> tabs["(tabs)<br/>home · scan · questionnaire · account"]
    root --> flow["camera · intake · results"]
    root --> saved["history · analysis/[analysisId]"]
    root --> chat["chat (modal)"]
    root --> acct["personal-details · password-security<br/>notifications · data-privacy · about · learn-more"]

    subgraph features["src/features"]
        fa["analysis"]
        fq["questionnaire"]
        fc["camera"]
        fs["assistant"]
        fau["auth"]
        fac["account · privacy · reminders"]
    end

    subgraph api["src/api"]
        c1["v2-client.ts<br/>base URL from EXPO_PUBLIC_API_V2_URL"]
        c2["analyses · assistant · me · privacy"]
    end

    tabs --> fq
    flow --> fa
    flow --> fc
    saved --> fa
    chat --> fs
    auth --> fau
    acct --> fac
    fa --> c2
    fs --> c2
    fac --> c2
    c2 --> c1
    c1 -- "HTTPS /api/v2" --> v2["FastAPI on Cloud Run"]
```

---

## 10. V1 → V2 migration map

What each V1 piece became. V1 code stays read-only under `legacy/`.

```mermaid
flowchart LR
    subgraph v1["V1 · legacy/"]
        web["React web app<br/>legacy/v1-web"]
        node["Node / Express<br/>legacy/v1-node"]
        flask["Flask<br/>legacy/v1-flask"]
        mongo[("MongoDB<br/>records + images")]
        ls["Browser localStorage<br/>session · reports"]
        doc["Hardcoded doctor login"]
        mem["In-memory chat sessions"]
    end

    subgraph v2["V2"]
        mobile["Expo mobile app"]
        fast["FastAPI"]
        intel["intelligence/ml + expert"]
        pg[("Supabase PostgreSQL")]
        obj[("Supabase Storage")]
        idp["Supabase Auth"]
        ss["Secure storage"]
        conv["Stateless chat<br/>(nothing stored yet)"]
    end

    web --> mobile
    node -- "auth, images, chat" --> fast
    flask -- "routes" --> fast
    flask -- "predictor, CF engine<br/>behind regression tests" --> intel
    mongo -- "records" --> pg
    mongo -- "images" --> obj
    ls --> ss
    doc --> idp
    mem --> conv
```

---

## 11. Implementation status

What exists as of 2026-12-08, against
[`docs/v2/IMPLEMENTATION_PLAN.md`](../v2/IMPLEMENTATION_PLAN.md). Dark: done.
Light: built, with a walkthrough or a test still open. White: not started.
Update this diagram when a milestone step lands.

```mermaid
flowchart LR
    m1["M1 Repository foundation<br/>done"]
    m2["M2 Intelligence migration<br/>built · walkthrough left"]
    m3["M3 Analysis API<br/>built · walkthrough left"]
    m4["M4 Mobile vertical slice<br/>built · phone test left"]
    m5["M5 Persistence<br/>in progress"]
    m6["M6 Identity and authorization<br/>in progress"]
    m7["M7 AI explanation<br/>chat on Gemini built"]
    m9["M9 Hosting<br/>deployed · phone test left"]
    m8["M8 Demo candidate<br/>not started"]

    m1 --> m2 --> m3 --> m4 --> m5 --> m6 --> m7 --> m9 --> m8

    style m1 fill:#1f6f8b,color:#ffffff
    style m2 fill:#f3d2bb
    style m3 fill:#f3d2bb
    style m4 fill:#f3d2bb
    style m5 fill:#f3d2bb
    style m6 fill:#f3d2bb
    style m7 fill:#f3d2bb
    style m9 fill:#f3d2bb
```

---

## 12. Deployment

Where each part runs (ADR 0006). The fuller picture, with the build steps and
where every key lives, is [`V2_DEPLOYMENT.svg`](V2_DEPLOYMENT.svg). Secrets live in Secret Manager and reach the
service as environment variables; none are in the image, the repository, or
the app.

```mermaid
flowchart LR
    phone["Phone<br/>Expo app"]

    subgraph gcp["Google Cloud · project cs460v2"]
        run["Cloud Run · skinai-api · us-east5<br/>1 vCPU · 2 GiB · 0–3 instances<br/>FastAPI + ResNet50 + expert system"]
        sm["Secret Manager<br/>database URL · service-role key · Gemini key"]
        ar["Artifact Registry<br/>API images"]
        cb["Cloud Build<br/>services/api/cloudbuild.yaml"]
        gem["Gemini API"]
    end

    subgraph supa["Supabase · AWS us-east-2"]
        sauth["Auth"]
        spg[("PostgreSQL")]
        sst[("Storage")]
    end

    gh["GitHub release<br/>model file + SHA-256 in manifest"]

    phone -- "HTTPS /api/v2" --> run
    phone -- "sign in" --> sauth
    run --> spg
    run --> sst
    run -- "token keys" --> sauth
    run --> gem
    sm -. "env vars at start" .-> run
    cb -- "build, verify model" --> ar --> run
    gh -- "download at build" --> cb
```
