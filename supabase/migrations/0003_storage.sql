-- 0003_storage.sql
-- Creates the private `training-content` bucket and its read policy.
-- Idempotent — safe to re-run.

-- 1. The bucket itself (private: public=false)
insert into storage.buckets (id, name, public)
values ('training-content', 'training-content', false)
on conflict (id) do update set public = excluded.public;

-- 2. Let any signed-in user read objects in this bucket.
--    Writes happen via the service-role key (from the Supabase dashboard / admin tooling),
--    which bypasses RLS — so no INSERT/UPDATE/DELETE policy is needed here.
drop policy if exists "authenticated read training-content" on storage.objects;
create policy "authenticated read training-content"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'training-content');
