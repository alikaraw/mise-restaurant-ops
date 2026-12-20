-- 002_profiles_grant.sql
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.

-- Fix: signed-in users got "permission denied for table profiles" (error 42501).
-- Postgres checks two locks before returning a row:
--   1. GRANT  - may this role touch the table at all?   <- was missing
--   2. RLS    - which rows may it see?                   (001 already allows only your own row)
-- New Supabase projects no longer grant table access to the browser roles automatically,
-- so we give the signed-in role read access. RLS still limits it to the user's own row.
grant select on public.profiles to authenticated;
