-- 003_workers.sql
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.

-- 1. Workers: everyone who works in the restaurant. Most of them never log in,
--    so this is NOT linked to auth.users; each worker gets their own id.
create table public.workers (
  -- Internal key that never changes; other tables (shifts, tips) will point to it.
  id uuid primary key default gen_random_uuid(),
  -- Israeli ID number (teudat zehut): 9 digits, kept as text so leading zeros stay.
  national_id text not null unique check (national_id ~ '^[0-9]{9}$'),
  first_name text not null,
  last_name text not null default '',
  nickname text not null default '',
  -- 'daily' = paid per day worked, 'monthly' = fixed monthly salary
  pay_type text not null default 'daily' check (pay_type in ('daily', 'monthly')),
  -- Money in agorot (350.50 NIS = 35050). Per day or per month, depending on pay_type.
  -- Empty until set. Moves to its own history table (worker_rates) later.
  pay_amount_agorot integer check (pay_amount_agorot > 0),
  -- Workers are never deleted (their shifts and pay history must stay), only archived.
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Permissions helper, used by every table from now on.
--    Mirrors src/lib/access.ts: change both together.
create or replace function public.can(p_area text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- For now: the owner can do everything, the warehouse only requests.
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid())
      and is_active
      and (role = 'owner' or (role = 'warehouse' and p_area = 'requests'))
  )
$$;

revoke execute on function public.can(text) from public;
grant execute on function public.can(text) to authenticated;

-- 3. Row Level Security: nobody sees or changes anything unless a policy allows it.
alter table public.workers enable row level security;

create policy "Allowed users can read workers"
  on public.workers for select to authenticated
  using (public.can('workers'));

create policy "Allowed users can add workers"
  on public.workers for insert to authenticated
  with check (public.can('workers'));

create policy "Allowed users can edit workers"
  on public.workers for update to authenticated
  using (public.can('workers'))
  with check (public.can('workers'));

-- No delete policy and no delete grant on purpose: archive with is_active = false instead.

-- 4. Table access for signed-in users (RLS above still decides which rows).
grant select, insert, update on public.workers to authenticated;
