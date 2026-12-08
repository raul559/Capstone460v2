-- SkinAI V2: private image storage (Milestone 5). See ADR 0002.
-- Applied to the Supabase dev project on 2026-12-03.
--
-- lesion-images: original photos submitted for analysis, one object per
-- analysis at analyses/<analysis_id>/original.<jpg|png>. Written and deleted
-- only by the API with the service-role key; read by the app only through
-- short-lived signed URLs issued after an ownership check.
--
-- Private bucket, and deliberately NO policies on storage.objects: Supabase
-- enables RLS on storage.objects, so without policies the public roles can do
-- nothing. The limits match the app (JPG or PNG, up to 10 MB) and back up the
-- API's own validation.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lesion-images',
  'lesion-images',
  false,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
