-- SkinAI V2: optional first and last name for the account screen.
-- Approved by the student lead on 2026-12-03 (DATA_MODEL.md decision D3).
-- Applied to the Supabase dev project on 2026-12-03.
--
-- Kept in its own table, apart from analyses and intake answers, so names never
-- sit in the same rows as health data and can be deleted on their own. Email is
-- not stored here: the identity provider holds it. Age and sex stay per analysis
-- in intake_responses (D2), never on the profile.

begin;

set local role skinai_migrator;

create table app.user_profiles (
  user_id uuid primary key references app.users (id) on delete cascade,
  -- Optional; when present, 1 to 100 characters and not only whitespace.
  first_name text check (
    first_name is null or char_length(btrim(first_name)) between 1 and 100
  ),
  last_name text check (
    last_name is null or char_length(btrim(last_name)) between 1 and 100
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table app.user_profiles is
  'Optional display identity (first and last name), separate from health data.';

-- skinai_api gets select/insert/update/delete through the default privileges
-- set in 0001. RLS and the API-only policy match the other tables.
alter table app.user_profiles enable row level security;
create policy api_full_access on app.user_profiles
  for all to skinai_api using (true) with check (true);

commit;
