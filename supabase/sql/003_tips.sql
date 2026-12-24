-- 003_tips.sql
-- Run once in Supabase, AFTER 002_workers.sql: SQL Editor -> New query -> paste -> Run.
-- Credit card tips, entered one by one during the shift. (Cash tips live in the schedule, later.)

create table public.tips (
  id uuid primary key default gen_random_uuid(),
  -- No cascade: workers are never deleted, and a tip must always know whose it is.
  worker_id uuid not null references public.workers (id),
  -- The work day the tip belongs to (can be a past day when fixing mistakes).
  tip_date date not null,
  amount_agorot integer not null check (amount_agorot > 0), -- money in agorot: 2500 = 25 NIS
  -- When it was added: shown as HH:MM in the list.
  created_at timestamptz not null default now(),
  -- Who added it. Filled automatically with the signed-in user.
  created_by uuid default auth.uid() references auth.users (id) on delete set null
);

-- The page always asks for one day, newest first.
create index tips_day_idx on public.tips (tip_date, created_at desc);

-- Permissions: the 'tips' area (same name as in src/lib/access.ts).
-- Unlike workers, a tip CAN be deleted: a tip entered by mistake should disappear.
alter table public.tips enable row level security;

create policy "Tips can read tips"
  on public.tips for select to authenticated
  using (public.can('tips'));

create policy "Tips can add tips"
  on public.tips for insert to authenticated
  with check (public.can('tips'));

create policy "Tips can edit tips"
  on public.tips for update to authenticated
  using (public.can('tips'))
  with check (public.can('tips'));

create policy "Tips can delete tips"
  on public.tips for delete to authenticated
  using (public.can('tips'));

grant select, insert, update, delete on public.tips to authenticated;
