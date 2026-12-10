# SkinAI V2 Development and Testing

**Path:** `docs/v2/DEVELOPMENT.md`

How to install, run, and test V2 locally. Coding rules and the list of required
checks live in [`CODING_STANDARDS.md`](CODING_STANDARDS.md).

## Start everything with one command

After the one-time setup below (Node 22, Python 3.12 or 3.13, and both `.env`
files), one command installs whatever changed, checks the database, starts the
API, and starts the Expo dev server:

```bash
python scripts/development/start_app.py           # Expo menu: w (web), a, i, or scan the QR code
python scripts/development/start_app.py --web     # open the web preview directly
python scripts/development/start_app.py --phone   # Expo Go on a phone on the same Wi-Fi
python scripts/development/start_app.py --api-only
python scripts/development/start_app.py --model   # also install TensorFlow to run real analyses
```

- Dependencies are reinstalled only when `pyproject.toml` (API, intelligence)
  or `package-lock.json` change, so pulling a merge that adds a package no
  longer leaves the API unable to start.
- The database check uses the API's own settings and fails within about 10 s
  with a clear message (never the password) if `DATABASE_URL` is wrong or the
  Supabase project is paused.
- `--phone` listens on the network and points the app at this computer's IP for
  that run only; `apps/mobile/.env` is not changed.
- API output goes to `services/api/.venv/api-dev.log`. Ctrl+C stops both.

The manual steps below are what the script runs.

## Teammate setup (first run on a new computer)

Commands are given for PowerShell (Windows) first, then Bash (Mac, Linux, Git
Bash). Run them from the repository root unless a line says otherwise.

### 1. Install the tools

| Tool | Version | Notes |
|---|---|---|
| Git | any | to clone the repository |
| Node.js | 22 | newer majors (for example 26) are untested and Metro has crashed on them |
| Python | 3.12 or 3.13 | TensorFlow does not support 3.14 yet |

The GitHub CLI is **not** required. The model download script uses plain
HTTPS.

Check the versions:

```powershell
git --version; node --version; python --version
```

### 2. Clone the repository

```powershell
git clone https://github.com/raul559/Capstone460v2.git
cd Capstone460v2
```

### 3. Create the two `.env` files

Both are Git-ignored, so a clone does not include them. Without
`services/api/.env`, the start script stops with
`services/api/.env is missing`.

```powershell
Copy-Item services\api\.env.example services\api\.env
Copy-Item apps\mobile\.env.example apps\mobile\.env
```

```bash
cp services/api/.env.example services/api/.env
cp apps/mobile/.env.example apps/mobile/.env
```

Fill in the values (never commit them, and never put a backend secret in
`apps/mobile/.env`):

| File | Variable | Source |
|---|---|---|
| `services/api/.env` | `DATABASE_URL` | The Supabase project's database settings. Session pooler or direct, port 5432, user `skinai_api`. A secret: get it from the project owner through a password manager. |
| `services/api/.env` | `SUPABASE_URL` | Supabase API settings. Not a secret. |
| `services/api/.env` | `SUPABASE_SERVICE_ROLE_KEY` | Supabase API settings. A secret that bypasses row-level security. |
| `services/api/.env` | `SUPABASE_STORAGE_BUCKET`, `SIGNED_URL_TTL_SECONDS`, `CORS_ORIGINS` | Copy the example's values or the project owner's. |
| `services/api/.env` | `GEMINI_API_KEY` | Optional. Your own key from a Google Cloud project with billing on. Without it only the chat assistant is off. |
| `apps/mobile/.env` | `EXPO_PUBLIC_API_V2_URL` | `http://localhost:8000` for the web preview. |
| `apps/mobile/.env` | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase API settings. Public, not secrets. |

Use a development Supabase project, never the production one. If teammates
share one project, their test accounts and analyses share it too. A free
project pauses when idle: open its dashboard to wake it.

### 4. Start the project

```powershell
python scripts\development\start_app.py --web --model
```

```bash
python scripts/development/start_app.py --web --model
```

The first run creates the API virtual environment, installs the Python and
npm packages, installs TensorFlow, and checks the database, which takes
several minutes. If the model file is missing, download and verify it (217 MB,
SHA-256 checked) and start again:

```powershell
python scripts\models\download_model_artifact.py
```

Without `--model` everything works except analyses, which answer 503
`model_unavailable`.

### 5. Check that it works

```powershell
curl.exe http://localhost:8000/api/v2/health
```

The answer is `{"status":"ok"}`. Then open `http://localhost:8081`, register,
and run a scan. Ctrl+C in the terminal stops both servers.

### Common problems

| Message or symptom | Cause and fix |
|---|---|
| `services/api/.env is missing` | Step 3 was skipped. |
| Database check fails within about 10 s | Wrong `DATABASE_URL` (use port 5432, not 6543, and user `skinai_api`), or the Supabase project is paused. |
| `Port 8081 is being used by another process` | An old Expo is still running. Stop it, or find the owner with `netstat -ano \| findstr :8081`. |
| Node crash with a V8 stack trace | Use Node 22. |
| PowerShell blocks `Activate.ps1` | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once. Not needed when using `start_app.py`. |
| Analyses answer 503 | The model is not installed: add `--model` and download it. |
| Chat assistant answers 503 | No `GEMINI_API_KEY`. |

## Install

Mobile app (Node 22):

```powershell
cd apps\mobile
npm ci
```

```bash
cd apps/mobile
npm ci
```

API (Python 3.12 or 3.13; TensorFlow does not support 3.14 yet). The API
imports the intelligence package from `intelligence/`, so install both:

```powershell
cd services\api
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -e ..\..\intelligence -e ".[dev]"
```

```bash
cd services/api
python3 -m venv .venv
source .venv/bin/activate
pip install -e ../../intelligence -e ".[dev]"
```

To run real analyses, also install TensorFlow and download the model
(`models/README.md`), or use `start_app.py --model`, which does the install and
tells you the download command if the file is missing:

```powershell
pip install -e "..\..\intelligence[inference]"
python ..\..\scripts\models\download_model_artifact.py
```

```bash
pip install -e "../../intelligence[inference]"
python ../../scripts/models/download_model_artifact.py
```

(`gh release download model-resnet50-v4 -D models/artifacts` from the
repository root also works if the GitHub CLI is installed.)

The API verifies the model's checksum and loads it once at startup (about 8 s).
If TensorFlow or the file is missing, or the checksum does not match, the
server log says why and the API still starts: accounts, history and the privacy
notice work, and `POST /api/v2/analyses` answers 503 `model_unavailable`. Set
`LOAD_MODEL=false` in `services/api/.env` to skip loading for a faster start.

Run the API (from `services/api`, with the virtual environment active), then
open `http://localhost:8000/api/v2/health`:

```bash
uvicorn app.main:app --reload
```

## Supabase development project (Milestone 5)

The API will use Supabase for PostgreSQL and image storage. Only the API talks
to Supabase; the mobile app never does
([ADR 0002](../architecture/decisions/0002-supabase-postgresql-and-storage.md)).
The API reads these settings for accounts (`/api/v2/me`) and, once
`SUPABASE_SERVICE_ROLE_KEY` is set, for private image storage.

1. Create a free Supabase project for development (one per developer, or one
   shared dev project; never the production project).
2. In Storage, create a bucket named `lesion-images` with public access
   **off**.
3. Copy `services/api/.env.example` to `services/api/.env` and fill in:
   - `DATABASE_URL`: the direct or session-pooler connection string (port
     5432) from the project's database settings.
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`: from the project's API
     settings. The service-role key bypasses row-level security, so treat it
     like a password.
4. Never put any of these values in `apps/mobile/.env`, an `EXPO_PUBLIC_*`
   variable, a screenshot, or a commit.

### Database migrations (Alembic)

Schema changes are Alembic revisions in `services/api/migrations/versions/`.
They run as `skinai_migrator`, the schema owner, through
`MIGRATION_DATABASE_URL`; the running API never uses that login.

- The schema before Alembic is `services/api/sql/0001`-`0004`. Revision
  `0001_baseline` stands for those files and changes nothing.
- A database that already ran those files (the shared dev project) is
  recorded once with `alembic stamp 0001_baseline`.
- A new database runs `sql/0001`-`0004` in order as the Supabase admin (they
  create roles), then is stamped the same way.
- After that: `alembic revision -m "..."` to add a change, `alembic upgrade head`
  to apply it, from `services/api`. Prefer expand-then-contract changes
  (`DATA_MODEL.md`, Schema evolution).

Free projects pause after a period of inactivity; open the dashboard to wake
the project before a demo.

## SkinAI assistant (Gemini)

The chat's answers come from `POST /api/v2/assistant/messages`, which calls
Gemini (ADR 0003). To turn it on, add your key to `services/api/.env`, which
Git ignores. Never paste it anywhere else:

```bash
GEMINI_API_KEY=your-key
# GEMINI_MODEL=gemini-3.5-flash   # change when Google replaces the model
```

Use a key from a Google Cloud project **with billing enabled** (the paid tier):
on the free tier, prompts may be used to improve Google's products. Without a
key, everything else works and the assistant answers 503.

Before a demo, and after any change to `app/services/assistant_prompt.py`, run
the live safety test. It asks the real model to change a result or give a
diagnosis and fails if it agrees:

```bash
cd services/api
pytest tests/integration/test_real_assistant.py -v
```

## Deploy to Cloud Run (Milestone 9)

The hosted API is the same code as on your computer, run as one container on
Google Cloud Run ([ADR 0006](../architecture/decisions/0006-hosting-cloud-run-supabase-gemini.md)).
Supabase (database, photos, sign-in) and Gemini (chat replies) stay where
they are. The image is built from `services/api/Dockerfile` by **Cloud Build**,
in Google's cloud, so Docker on your computer is not needed. The build
downloads the model from the GitHub release named in `models/manifest.json`
and fails if its SHA-256 does not match.

Replace `PROJECT_ID` and `REGION` below. For `REGION`, pick the Google region
nearest your Supabase project (for example Supabase `us-east-1` → `us-east4`).

### One-time setup

1. Install the Google Cloud CLI (`winget install Google.CloudSDK`), open a new
   terminal, then sign in: `gcloud auth login` and
   `gcloud config set project PROJECT_ID`.
2. In the Cloud Console, **Billing → Budgets & alerts**: add a budget of about
   $10 a month with email alerts. Ask the instructor about education credits.
3. Turn on the services and create the image repository:

   ```bash
   gcloud services enable run.googleapis.com cloudbuild.googleapis.com \
     artifactregistry.googleapis.com secretmanager.googleapis.com
   gcloud artifacts repositories create skinai --repository-format=docker --location=REGION
   ```

4. Create the secrets in the Console (**Security → Secret Manager → Create
   secret**), pasting each value there so it never lands in shell history:
   `database-url` (the API's `DATABASE_URL`, session pooler, port 5432),
   `supabase-service-role-key`, and `gemini-api-key` (from a project with
   billing on). `MIGRATION_DATABASE_URL` is **never** given to the service.
5. Give the service its own account that can read only those secrets:

   ```bash
   gcloud iam service-accounts create skinai-api
   for s in database-url supabase-service-role-key gemini-api-key; do
     gcloud secrets add-iam-policy-binding $s \
       --member=serviceAccount:skinai-api@PROJECT_ID.iam.gserviceaccount.com \
       --role=roles/secretmanager.secretAccessor
   done
   ```

### Each deploy

Run database migrations first, from your computer (`alembic upgrade head` in
`services/api`, see above). Then, from the repository root:

```bash
IMAGE=REGION-docker.pkg.dev/PROJECT_ID/skinai/api:$(git rev-parse --short HEAD)
gcloud builds submit --config services/api/cloudbuild.yaml \
  --ignore-file=services/api/cloudbuild.gcloudignore --region=REGION \
  --substitutions=_IMAGE=$IMAGE .
gcloud run deploy skinai-api --image $IMAGE --region REGION \
  --service-account skinai-api@PROJECT_ID.iam.gserviceaccount.com \
  --allow-unauthenticated --cpu 1 --memory 2Gi --cpu-boost \
  --min-instances 0 --max-instances 3 --timeout 60 \
  --set-env-vars SUPABASE_URL=https://<project-ref>.supabase.co,SUPABASE_STORAGE_BUCKET=lesion-images,SIGNED_URL_TTL_SECONDS=600,LOAD_MODEL=true,GEMINI_MODEL=gemini-3.5-flash \
  --set-secrets DATABASE_URL=database-url:latest,SUPABASE_SERVICE_ROLE_KEY=supabase-service-role-key:latest,GEMINI_API_KEY=gemini-api-key:latest
```

`--allow-unauthenticated` is correct: the API checks Supabase sign-in tokens
itself (ADR 0004), and Cloud Run's own sign-in would block the app.

### After deploying

- `curl https://<service-url>/api/v2/health` answers `{"status":"ok"}`. The
  first call after idle waits for a cold start: about 25 s measured on
  2026-12-08 (TensorFlow import plus model load).
- The build uploads only what `services/api/cloudbuild.gcloudignore` allows
  (about 90 files): never `.env` files, the mobile app, or legacy code.
- On Windows, keep parentheses out of `gcloud` arguments such as
  `--description`: `gcloud.cmd` hands them to the command shell, which fails.
- Point the app at it: `EXPO_PUBLIC_API_V2_URL=https://<service-url>` in
  `apps/mobile/.env`, then restart Expo.
- Logs: `gcloud run services logs read skinai-api --region REGION`.
- **Demo day:** `gcloud run services update skinai-api --region REGION --min-instances 1`
  beforehand (no cold start, costs while on), and `--min-instances 0` after.

### Operating the hosted API

| Task | How |
|---|---|
| See errors and requests | `gcloud run services logs read skinai-api --region REGION --limit 100`, or Cloud Run → skinai-api → Logs. Logs never contain message text, photos, or tokens |
| Roll back a bad deploy | `gcloud run revisions list --service skinai-api --region REGION`, then `gcloud run services update-traffic skinai-api --region REGION --to-revisions <previous-revision>=100` |
| Rotate a secret (leaked key, new password) | Add a new version in Secret Manager (Console, so the value stays out of shell history), then start a new revision so it is read: `gcloud run services update skinai-api --region REGION --update-labels rotated=$(date +%Y%m%d)`. Disable the old version afterwards |
| Check spending | Billing → Reports for the project; the budget alert emails at the thresholds set. Gemini calls and Cloud Run time are the main costs |
| Free space in Artifact Registry | Delete old image tags in Artifact Registry → skinai → api, keeping the one the live revision uses |
| Stop everything | `gcloud run services delete skinai-api --region REGION` (images and secrets remain until deleted) |
| Before a demo | Open the Supabase dashboard so a paused free project wakes; set min-instances 1; call `/api/v2/health` |

Not automated yet: deploys run by hand from a developer's computer. A GitHub
Actions workflow that builds on merge to `main` would need a Google service
account key or Workload Identity Federation; add it only when manual deploys
become a bottleneck.

## Automated tests

| What | Command | Where tests live |
|---|---|---|
| Mobile unit tests | `npm test` in `apps/mobile` (`npm run test:watch` while coding) | `apps/mobile/__tests__/`, mirroring `src/` |
| API tests | `pytest` in `services/api` | `services/api/tests/` |

Mobile tests use Jest with the `jest-expo` preset. React Native Testing Library
is installed for component tests. Name test files `<module>.test.ts` or
`<module>.test.tsx`.

CI runs these on every pull request, together with lint and type checks.

The root `tests/` folder is only for tests that span projects, such as API
contract and ML or expert-system regression tests.

## Manual testing of the analysis flow

The app sends analyses to the V2 API (`POST /api/v2/analyses`); V1 is no longer
needed. Start the API with the model and the app, then sign in:

```bash
python scripts/development/start_app.py --web --model     # browser
python scripts/development/start_app.py --phone --model   # phone with Expo Go
```

For a phone, set `EXPO_PUBLIC_API_V2_URL=http://<computer LAN IP>:8000` in
`apps/mobile/.env`, let port 8000 through the computer's firewall, and restart
Expo with `--clear` (Expo bakes `EXPO_PUBLIC_*` values into the bundle).

### What to check

- Upload: pick a photo, Continue to questions, answer them, Analyze photo; the
  result screen opens and the analysis appears in History.
- Required answers: leave a warning-sign question unanswered; the missing
  questions are listed and Analyze photo stays disabled.
- Camera: take a photo, use it, and analyze it the same way.
- Signed out: Analyze shows "Sign in to analyze a photo".
- Model unavailable: start without `--model` (or `LOAD_MODEL=false`); Analyze
  photo says the photo was not analyzed, and no result is shown.
- Bad photo: a tiny or unreadable image is refused with a message, never a
  result.
- Errors: stop the API and analyze; a connection message appears.
- Chat: from a completed result, open Chat with SkinAI.
