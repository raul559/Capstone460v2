# services/api/sql

Hand-written SQL applied before Alembic was set up. These files are the record of
what exists in the database; the schema design itself is
[`docs/architecture/DATA_MODEL.md`](../../../docs/architecture/DATA_MODEL.md).

| File | Creates |
|---|---|
| `0001_initial_schema.sql` | Roles `skinai_migrator` and `skinai_api` (no login), the private `app` schema, the five Milestone 5 tables, indexes, RLS, and the API-only policies |
| `0002_storage_buckets.sql` | The private `lesion-images` bucket (10 MB, JPEG and PNG) |
| `0003_intake_family_history.sql` | `intake_responses.family_history` (`yes`, `no`, `not_sure`; approved under D3) |
| `0004_user_profiles.sql` | `user_profiles` with optional first and last name, separate from health data (approved under D3) |

Alembic's first revision, `migrations/versions/0001_baseline.py`, stands for
these files and changes nothing. They create roles, which need the Supabase
admin rather than the migrator, so a new database runs them here first, and
every database is then recorded with `alembic stamp 0001_baseline`. After that,
every schema change is a normal Alembic revision; do not edit these files.

Never add passwords or keys here. Enable a role's login privately in the
Supabase SQL editor (see the header of `0001_initial_schema.sql`).
