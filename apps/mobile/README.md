# apps/mobile

The SkinAI V2 mobile app: React Native with Expo (SDK 58), TypeScript, and
Expo Router. A user signs in, photographs or picks a skin spot, answers a few
questions, and sees the result from the V2 API, then can ask the SkinAI
assistant about it.

> Educational and screening-support use only; not a diagnosis.

## What it does

| Area | Screens (`src/app/`) | Feature code (`src/features/`) |
|---|---|---|
| Sign-in | `(auth)/login`, `(auth)/register` | `auth` (Supabase Auth, email and password) |
| Analysis | `(tabs)/scan`, `camera`, `intake`, `results` | `analysis`, `camera`, `questionnaire` |
| Saved results | `history`, `analysis/[analysisId]` | `analysis` |
| Assistant | `chat` (modal; opened by the floating **Ask SkinAI** button or from a result) | `assistant` |
| Account | `(tabs)/account`, `personal-details`, `password-security`, `notifications`, `data-privacy` | `account`, `privacy`, `reminders` |
| Learn | `learn-more`, `about` | `learn-more`, `about` |

Screens only compose and navigate. All network calls go through the single
typed client in `src/api/v2-client.ts` (base URL, timeouts, structured
errors) and the per-resource modules beside it (`analyses`, `assistant`, `me`,
`privacy`). Server data is cached with TanStack Query; API responses are
checked with Zod.

The app talks only to the V2 API. Supabase is used for sign-in alone; the app
never reads the database or photo storage directly, and holds no secrets.

## Setup

Copy `.env.example` to `.env`. All values are public (Expo builds them into
the app):

| Variable | Value |
|---|---|
| `EXPO_PUBLIC_API_V2_URL` | `http://localhost:8000` for a local API, or the Cloud Run URL to use the hosted API (no local API needed) |
| `EXPO_PUBLIC_SUPABASE_URL` | The Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The project's publishable key (`sb_publishable_...`), never the service-role key |

## Run and test

From the repository root, `python scripts/development/start_app.py` installs
dependencies and starts the API and the app together (`--web` for the browser
preview, `--phone` for Expo Go on the same Wi-Fi). Full guide:
[`docs/v2/DEVELOPMENT.md`](../../docs/v2/DEVELOPMENT.md).

Inside this folder:

```bash
npm ci             # install exactly what package-lock.json lists
npx expo start     # start Metro (press w for web, scan the QR code with Expo Go)
npm test           # Jest + React Native Testing Library (__tests__/)
npx tsc --noEmit   # type check
npm run lint       # expo lint
```

CI runs the tests, type check, and lint on every pull request.

## Rules

Feature-first structure, file-size limits, and the review checklist are in
[`CLAUDE.md`](../../CLAUDE.md) and
[`docs/v2/CODING_STANDARDS.md`](../../docs/v2/CODING_STANDARDS.md). Tokens
live only in OS-backed secure storage; reports, histories, and photos are never
saved in ordinary device storage.
