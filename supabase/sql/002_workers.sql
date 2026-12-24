-- 002_workers.sql
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Workers, their pay history, permissions, and save_worker().

-- 1. Permissions helper, used by every table from now on.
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

-- 2. Workers: everyone who works in the restaurant. Most of them never log in,
--    so this is NOT linked to auth.users; each worker gets their own id.
create table public.workers (
  -- Internal key that never changes; other tables (schedule, tips) will point to it.
  id uuid primary key default gen_random_uuid(),
  -- Israeli ID number (teudat zehut): 9 digits, kept as text so leading zeros stay.
  id_number text not null unique check (id_number ~ '^[0-9]{9}$'),
  first_name text not null,
  last_name text not null,
  display_name text not null, -- nickname shown in the schedule and tips
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Pay history: a change never edits a row, it adds a new one from that day on.
--    The current pay is the row with the latest valid_from.
create table public.worker_pay (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id),
  pay_type text not null check (pay_type in ('daily', 'global')), -- per day, or fixed monthly salary
  amount_agorot integer not null check (amount_agorot > 0), -- money in agorot: 45000 = 450 NIS
  valid_from date not null,
  created_at timestamptz not null default now()
);

create index worker_pay_latest_idx on public.worker_pay (worker_id, valid_from desc, created_at desc);

-- 4. Workers permissions: the 'staff' area (same name as in src/lib/access.ts).
--    Workers are never deleted (their shifts, tips and pay history must stay): no delete policy and
--    no delete grant, so even a bug in the app can't delete one. Use active = false instead.
alter table public.workers enable row level security;

create policy "Staff can read workers"
  on public.workers for select to authenticated
  using (public.can('staff'));

create policy "Staff can add workers"
  on public.workers for insert to authenticated
  with check (public.can('staff'));

create policy "Staff can edit workers"
  on public.workers for update to authenticated
  using (public.can('staff'))
  with check (public.can('staff'));

grant select, insert, update on public.workers to authenticated;

-- 5. Pay permissions: the 'wages' area. Without it, a user can't read pay at all.
--    Only select and insert: history rows are never updated or deleted by users.
alter table public.worker_pay enable row level security;

create policy "Wages can read pay"
  on public.worker_pay for select to authenticated
  using (public.can('wages'));

create policy "Wages can add pay"
  on public.worker_pay for insert to authenticated
  with check (public.can('wages'));

grant select, insert on public.worker_pay to authenticated;

-- 6. Save a worker and (optionally) their pay in ONE transaction, so we never end up with
--    a worker saved but their pay missing. p_id null = new worker.
--    Pass p_pay_type / p_amount_agorot as null to leave pay alone (users without 'wages').
--    A new pay row is added only if the type or amount actually changed.
--    Runs as the calling user (security invoker), so all the RLS rules above still apply.
create or replace function public.save_worker(
  p_id uuid,
  p_id_number text,
  p_first_name text,
  p_last_name text,
  p_display_name text,
  p_active boolean,
  p_pay_type text default null,
  p_amount_agorot integer default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_last_type text;
  v_last_amount integer;
begin
  if p_id is null then
    insert into public.workers (id_number, first_name, last_name, display_name, active)
    values (p_id_number, p_first_name, p_last_name, p_display_name, p_active)
    returning id into v_id;
  else
    update public.workers
    set id_number = p_id_number,
        first_name = p_first_name,
        last_name = p_last_name,
        display_name = p_display_name,
        active = p_active
    where id = p_id
    returning id into v_id;

    if v_id is null then
      raise exception 'Worker not found';
    end if;
  end if;

  if p_pay_type is not null then
    select pay_type, amount_agorot into v_last_type, v_last_amount
    from public.worker_pay
    where worker_id = v_id
    order by valid_from desc, created_at desc
    limit 1;

    if v_last_type is distinct from p_pay_type or v_last_amount is distinct from p_amount_agorot then
      insert into public.worker_pay (worker_id, pay_type, amount_agorot, valid_from)
      -- "today" in Israel, not in the server's UTC clock
      values (v_id, p_pay_type, p_amount_agorot, (now() at time zone 'Asia/Jerusalem')::date);
    end if;
  end if;

  return v_id;
end;
$$;

revoke execute on function public.save_worker(uuid, text, text, text, text, boolean, text, integer) from public;
grant execute on function public.save_worker(uuid, text, text, text, text, boolean, text, integer) to authenticated;
