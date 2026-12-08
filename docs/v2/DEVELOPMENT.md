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

## Install

Mobile app (Node 22):

```bash
cd apps/mobile
npm ci
```

API (Python 3.12 or 3.13; TensorFlow does not support 3.14 yet). The API
imports the intelligence package from `intelligence/`, so install both:

```bash
cd services/api
python3 -m venv .venv
source .venv/bin/activate
pip install -e ../../intelligence -e ".[dev]"
```

To run real analyses, also install TensorFlow and download the model
(`models/README.md`), or use `start_app.py --model`, which does the install and
tells you the download command if the file is missing:

```bash
pip install -e "../../intelligence[inference]"
gh release download model-resnet50-v4 -D ../../models/artifacts
```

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

The mobile app still calls the V1 Flask backend (`POST /analyze_skin`) until the
V2 analysis endpoint exists. To test upload and results end to end, run V1
locally.

### 1. Make the model available

The V1 server loads
`back-end/src/models/resnet50_skin_disease_finetuned_v4.keras` from the
repository root. The model is about 200 MB and is not in Git. Link your local
copy into that path; `*.keras` files are gitignored, so the link cannot be
committed.

```bash
mkdir -p back-end/src/models
ln -s /path/to/resnet50_skin_disease_finetuned_v4.keras back-end/src/models/
```

### 2. Start the V1 backend on port 3720

The root `.env` sets `PORT=3000` for the V1 Node server, so set `BACKEND_PORT`
explicitly. The Python environment needs TensorFlow and Flask (the repository's
root `.venv` has both).

```bash
cd legacy/v1-flask/src
BACKEND_PORT=3720 python -m expertSystem.app
```

The first analysis takes a few seconds while the model loads. MongoDB and
Gemini are optional; `/analyze_skin` works without them.

### 3. Point the app at the backend

Create `apps/mobile/.env` (gitignored) with the address for your device:

| Running the app on | `EXPO_PUBLIC_API_URL` |
|---|---|
| Web browser on the same computer | `http://localhost:3720` |
| Android emulator | `http://10.0.2.2:3720` (also the default when unset) |
| Phone with Expo Go on the same Wi-Fi | `http://<computer LAN IP>:3720` |

For a phone, the computer's firewall must allow port 3720.

### 4. Start the app

```bash
cd apps/mobile
npx expo start --clear
```

Restart with `--clear` after changing `.env`, because Expo bakes
`EXPO_PUBLIC_*` values into the bundle.

### What to check

- Upload: pick an image, analyze, see the results screen.
- Camera: open the camera, take a photo, use it, analyze.
- Errors: stop the backend and analyze; an error message appears and no result
  is shown.
- Chat: send a message, use the feedback buttons.
- Account: switch light, dark, and system themes.

**Known limitation:** V1 has no image quality check, so any image, even a blank
one, gets a confident prediction. Do not treat results from test images as
meaningful. The V2 analysis endpoint adds a quality gate.
