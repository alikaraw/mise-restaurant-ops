-- 001_profiles.sql
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.

-- 1. Profiles: one row per user, linked to Supabase's own auth.users table.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique
    check (username ~ '^[a-z0-9._-]{3,30}$'), -- lowercase letters, digits, . _ -  (3 to 30 chars)
  full_name text not null default '',
  role text not null check (role in ('owner', 'warehouse')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Row Level Security: nobody can read or change rows unless a policy allows it.
alter table public.profiles enable row level security;

-- A signed-in user can read their own profile (to know their role).
create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- Table access. Postgres checks two locks before returning a row:
--   1. GRANT - may this role touch the table at all?
--   2. RLS   - which rows may it see? (the policy above: only your own)
-- New Supabase projects don't grant table access to browser roles automatically.
grant select on public.profiles to authenticated;

-- 3. Login helper: username -> email, so the app can call signInWithPassword.
--    "security definer" runs it with the owner's rights, so it can read auth.users,
--    but it only ever returns one email, and only for an active user.
create or replace function public.get_login_email(p_username text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select u.email
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.username = lower(trim(p_username))
    and p.is_active
$$;

-- Only this function is callable from the browser, not the tables behind it.
revoke execute on function public.get_login_email(text) from public;
grant execute on function public.get_login_email(text) to anon, authenticated;
