-- SkinAI V2: store the questionnaire's family-history answer.
-- Approved by the student lead on 2026-12-03 (DATA_MODEL.md decision D3).
-- Applied to the Supabase dev project on 2026-12-03.
--
-- Same shape as the other symptom answers: yes / no / not_sure, nullable with
-- no default, because "not sure" and "unanswered" must never become "no".
-- Adding a nullable column with no default is a metadata-only change in
-- Postgres: no table rewrite and no long lock (safe for a live table).

begin;

set local role skinai_migrator;

alter table app.intake_responses
  add column family_history text
    check (family_history in ('yes', 'no', 'not_sure'));

comment on column app.intake_responses.family_history is
  'Close family member had skin cancer: yes, no, not_sure. Null means unanswered.';

commit;
