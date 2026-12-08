-- SkinAI V2: initial PostgreSQL schema (Milestone 5).
-- Source of truth for the design: docs/architecture/DATA_MODEL.md.
-- Applied to the Supabase dev project on 2026-12-03. The first Alembic revision
-- runs this file, and existing databases are stamped as already at that revision.
--
-- Roles are created WITHOUT login. Enable login and set a password privately in
-- the Supabase SQL editor; never put passwords in this file, chat, or Git:
--   alter role skinai_api with login password '<from the team password manager>';

begin;

-- Roles ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'skinai_migrator') then
    create role skinai_migrator nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'skinai_api') then
    create role skinai_api nologin;
  end if;
end $$;

-- The connecting admin role must be a member to create objects as the owner.
grant skinai_migrator to current_user;

-- Private schema, not exposed through Supabase's Data (REST) API ---------------
create schema app authorization skinai_migrator;
revoke all on schema app from public;
grant usage on schema app to skinai_api;

-- Everything below is owned by skinai_migrator.
set local role skinai_migrator;

-- Tables ----------------------------------------------------------------------
create table app.users (
  id uuid primary key default gen_random_uuid(),
  identity_subject text unique,
  role text not null default 'patient'
    check (role in ('patient', 'clinician', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table app.users is
  'Owner of analyses. identity_subject is the identity provider user ID (Milestone 6).';

create table app.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app.users (id) on delete cascade,
  idempotency_key uuid not null,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'completed', 'failed', 'deleted')),
  risk_level text
    check (risk_level in ('high_risk', 'moderate_risk', 'low_risk', 'clinician_review')),
  failure_code text,
  model_version text,
  rule_set_version text,
  preprocessing_version text,
  image_object_key text unique,
  image_mime_type text not null
    check (image_mime_type in ('image/jpeg', 'image/png')),
  image_size_bytes integer not null check (image_size_bytes > 0),
  image_sha256 text not null check (image_sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  deleted_at timestamptz,
  constraint analyses_user_idempotency_key_key unique (user_id, idempotency_key),
  -- A failure can never be read back as a result.
  constraint analyses_failed_has_code_no_risk check (
    status <> 'failed' or (failure_code is not null and risk_level is null)
  ),
  -- Only completed (or later deleted) analyses carry a risk level.
  constraint analyses_risk_only_when_completed check (
    risk_level is null or status in ('completed', 'deleted')
  ),
  -- Every completed analysis is traceable (CLAUDE.md).
  constraint analyses_completed_is_traceable check (
    status <> 'completed' or (
      risk_level is not null
      and model_version is not null
      and rule_set_version is not null
      and preprocessing_version is not null
      and image_object_key is not null
      and completed_at is not null
    )
  ),
  constraint analyses_deleted_has_time check (
    status <> 'deleted' or deleted_at is not null
  )
);
comment on table app.analyses is
  'One row per submitted image. Completed results are never updated.';

-- History list, read with keyset pagination; also covers the user_id foreign key.
create index analyses_user_history_idx
  on app.analyses (user_id, created_at desc, id desc);

create table app.intake_responses (
  analysis_id uuid primary key references app.analyses (id) on delete cascade,
  age_range text
    check (age_range in ('under_30', '30_49', '50_69', '70_plus', 'prefer_not_to_say')),
  sex_at_birth text
    check (sex_at_birth in ('female', 'male', 'prefer_not_to_say')),
  body_location text
    check (body_location in (
      'head_neck', 'trunk', 'upper_extremity', 'lower_extremity', 'other'
    )),
  duration_range text
    check (duration_range in ('under_1_month', '1_to_12_months', 'over_1_year', 'not_sure')),
  -- Three answers, not boolean: "not sure" must never become "no". Null = unanswered.
  rapid_change text check (rapid_change in ('yes', 'no', 'not_sure')),
  bleeding text check (bleeding in ('yes', 'no', 'not_sure')),
  itching text check (itching in ('yes', 'no', 'not_sure')),
  pain text check (pain in ('yes', 'no', 'not_sure')),
  created_at timestamptz not null default now()
);
comment on table app.intake_responses is
  'Questionnaire answers used as expert-system evidence. No defaults: null means unanswered.';

create table app.predictions (
  analysis_id uuid not null references app.analyses (id) on delete cascade,
  label text not null
    check (label in ('akiec', 'bcc', 'bkl', 'df', 'mel', 'nv', 'vasc')),
  rank smallint not null check (rank between 1 and 7),
  probability double precision not null check (probability between 0 and 1),
  primary key (analysis_id, label),
  constraint predictions_analysis_rank_key unique (analysis_id, rank)
);
comment on table app.predictions is
  'Model output: one row per class (all seven kept), ranked.';

create table app.expert_results (
  analysis_id uuid primary key references app.analyses (id) on delete cascade,
  primary_result text not null
    check (primary_result in ('high_risk', 'moderate_risk', 'low_risk', 'clinician_review')),
  high_risk_cf numeric(5, 4) not null check (high_risk_cf between -1 and 1),
  moderate_risk_cf numeric(5, 4) not null check (moderate_risk_cf between -1 and 1),
  low_risk_cf numeric(5, 4) not null check (low_risk_cf between -1 and 1),
  clinician_review_cf numeric(5, 4) not null check (clinician_review_cf between -1 and 1),
  reasoning_trace jsonb not null,
  created_at timestamptz not null default now()
);
comment on table app.expert_results is
  'Deterministic certainty-factor result and reasoning trace for one analysis.';

-- Access ------------------------------------------------------------------------
-- The API role may read and write rows; it cannot change the schema.
grant select, insert, update, delete on all tables in schema app to skinai_api;
alter default privileges for role skinai_migrator in schema app
  grant select, insert, update, delete on tables to skinai_api;

-- RLS on every table. Only skinai_api has a policy; anon and authenticated have
-- neither grants nor policies. Per-user ownership is enforced by the API.
alter table app.users enable row level security;
alter table app.analyses enable row level security;
alter table app.intake_responses enable row level security;
alter table app.predictions enable row level security;
alter table app.expert_results enable row level security;

create policy api_full_access on app.users
  for all to skinai_api using (true) with check (true);
create policy api_full_access on app.analyses
  for all to skinai_api using (true) with check (true);
create policy api_full_access on app.intake_responses
  for all to skinai_api using (true) with check (true);
create policy api_full_access on app.predictions
  for all to skinai_api using (true) with check (true);
create policy api_full_access on app.expert_results
  for all to skinai_api using (true) with check (true);

commit;
