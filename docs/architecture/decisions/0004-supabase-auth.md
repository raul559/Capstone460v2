# ADR 0004: Supabase Auth for accounts, verified by the API

File: `docs/architecture/decisions/0004-supabase-auth.md`

- **Status:** Accepted for development by the student lead on 2026-12-03.
  The mobile side (slice 2) is built; the API side (slice 3) is pair-programmed
  next.
- **Milestone:** 6 (Identity and Authorization), started early.
- **Builds on:** [ADR 0002](0002-supabase-postgresql-and-storage.md) (Supabase
  behind the API) and [`DATA_MODEL.md`](../DATA_MODEL.md) (`users`,
  `user_profiles`).

## Context

[`V2_ARCHITECTURE.md`](../V2_ARCHITECTURE.md) requires a managed identity
provider rather than custom password storage, tokens in OS-backed secure
storage, and authorization enforced only on the server. The candidates were
Auth0, Firebase Authentication, AWS Cognito, Microsoft Entra External ID, and
Supabase Auth. The project already uses Supabase for the database and storage.

## Decision

Use **Supabase Auth** (email and password first) as the identity provider.

```text
App ──email + password──> Supabase Auth ──> session (access + refresh token)
App stores the session encrypted (SecureStore-backed) and sends the access
token to the API as Authorization: Bearer
API verifies the token, then find-or-create app.users by identity_subject
```

### Rules

1. **Passwords, sessions, and email verification belong to Supabase Auth** (its
   own `auth` schema). The app has no password or session tables.
2. **The app uses the Supabase SDK for authentication only.** Never for data or
   storage (ADR 0002); the client in `features/auth/services` documents this.
3. **Only the publishable key ships in the app** (`EXPO_PUBLIC_SUPABASE_*`).
   The secret key stays server-side.
4. **Sessions are encrypted on the device** with Supabase's documented
   SecureStore + AES pattern (SecureStore caps values at 2048 bytes). The web
   preview build uses supabase-js's default browser storage.
5. **The API verifies every token itself** against the project's public keys
   (`/auth/v1/.well-known/jwks.json`), checking signature, issuer, audience
   (`authenticated`), and expiry, and caching keys for at most about 10 minutes.
   This requires **asymmetric JWT signing keys** on the project; with the legacy
   shared secret the key set is empty.
6. **Identity comes only from the verified token's `sub`.** It is stored in
   `app.users.identity_subject` (text, no foreign key to `auth.users`, to keep
   the schema provider-agnostic). Roles come only from `app.users.role`, never
   from `user_metadata`, which users can edit.
7. **Names live in `app.user_profiles`**, written by the API from the
   create-account form, not in Supabase `user_metadata`.
8. **Account deletion** is two steps: the API deletes `app.users` (cascading to
   profiles and analyses) and the user's images, then deletes the Supabase Auth
   user. Tokens already issued stay valid until they expire, so access tokens
   stay short-lived and sessions are revoked on deletion.

### Email confirmation

Off in the development project so sign-up works without a deep link. Before
real users or a production project, turn it on and add deep-link handling so
the confirmation email opens the app. The app already handles a sign-up that
returns no session ("Check your email to confirm your account").

## Implementation slices

| Slice | Scope | Status |
|---|---|---|
| 1 | This ADR; dashboard settings: asymmetric signing keys, email confirmation off in dev | ADR written; dashboard settings by the student lead |
| 2 | Mobile: Supabase Auth behind `AuthService`, encrypted session, session provider, signed-in state and sign-out on the account screen | Built (PR #43) |
| 3 | API: settings and database session, token verification (`core/security.py`), `GET /api/v2/me` (find-or-create user), saving profile names, ownership tests | Pair-programmed next |

## Alternatives considered

| Option | Why not |
|---|---|
| Auth0, Firebase Authentication, Cognito, Entra External ID | Equivalent capabilities, but a second vendor and console beside Supabase, which already hosts the database and storage |
| Own password and session tables | Security-critical code (hashing, resets, token rotation) the team would own and defend; explicitly ruled out by V2_ARCHITECTURE.md |
| Calling Supabase data APIs from the app with RLS | A second authorization system; ruled out by ADR 0002 |

## Consequences

- One provider and dashboard for auth, database, and storage.
- The API needs a JWT library and a cached key set (slice 3); verification adds
  no database or network call per request beyond periodic key refreshes.
- Moving to another provider changes the mobile `AuthService` implementation
  and the API's verification settings; the database stores only the provider's
  user ID.
