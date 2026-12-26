-- 004_schedule.sql
-- Run once in Supabase, AFTER 003_tips.sql: SQL Editor -> New query -> paste -> Run.
-- The end-of-day schedule: who worked, their cash tips, notes, and closed days.

begin; -- all or nothing: if any line fails, nothing is created

-- 1. Regular work days. One row for the whole restaurant (the id can only be true).
create table public.work_settings (
  id boolean primary key default true check (id),
  -- 0 = Sunday ... 6 = Saturday. Default: Sunday to Friday.
  work_days smallint[] not null default '{0,1,2,3,4,5}'
    check (cardinality(work_days) > 0 and work_days <@ '{0,1,2,3,4,5,6}'::smallint[])
);

insert into public.work_settings default values;

-- 2. One row per date that was saved. A date with no row = not filled yet.
create table public.schedule_days (
  work_date date primary key,
  -- null = follow the regular work days. true / false = an exception for this date only.
  is_open boolean,
  note text not null default '',
  saved_at timestamptz not null default now(),
  saved_by uuid default auth.uid() references auth.users (id) on delete set null
);

-- 3. One row per worker per date.
--    A row can exist before its day is saved, e.g. a vacation marked in advance.
--    When a day is closed its rows stay (so reopening brings them back):
--    payroll and reports must ignore the rows of closed days.
create table public.schedule_entries (
  work_date date not null,
  worker_id uuid not null references public.workers (id),
  status text not null check (status in ('worked', 'vacation', 'sick', 'absent')),
  cash_tips_agorot integer not null default 0 check (cash_tips_agorot >= 0), -- money in agorot
  note text not null default '',
  primary key (work_date, worker_id), -- a worker can't appear twice on the same day
  check (status = 'worked' or cash_tips_agorot = 0) -- no cash tips for someone who didn't work
);

-- For "all the days of one worker" (worker details, payroll, sick periods).
create index schedule_entries_worker_idx on public.schedule_entries (worker_id, work_date);

-- 4. Permissions: the 'schedule' area (same name as in src/lib/access.ts).
--    No delete anywhere: these rows are the base for payroll.
alter table public.work_settings enable row level security;
alter table public.schedule_days enable row level security;
alter table public.schedule_entries enable row level security;

create policy "Schedule can read work settings"
  on public.work_settings for select to authenticated
  using (public.can('schedule'));

create policy "Settings can edit work settings"
  on public.work_settings for update to authenticated
  using (public.can('settings'))
  with check (public.can('settings'));

create policy "Schedule can read days"
  on public.schedule_days for select to authenticated
  using (public.can('schedule'));

create policy "Schedule can add days"
  on public.schedule_days for insert to authenticated
  with check (public.can('schedule'));

create policy "Schedule can edit days"
  on public.schedule_days for update to authenticated
  using (public.can('schedule'))
  with check (public.can('schedule'));

create policy "Schedule can read entries"
  on public.schedule_entries for select to authenticated
  using (public.can('schedule'));

create policy "Schedule can add entries"
  on public.schedule_entries for insert to authenticated
  with check (public.can('schedule'));

create policy "Schedule can edit entries"
  on public.schedule_entries for update to authenticated
  using (public.can('schedule'))
  with check (public.can('schedule'));

grant select, update on public.work_settings to authenticated;
grant select, insert, update on public.schedule_days to authenticated;
grant select, insert, update on public.schedule_entries to authenticated;

-- 5. "שמירת היום": saves the day and all its workers together, so a day is never half saved.
--    p_entries: [{ "worker_id": "...", "status": "worked", "cash_tips_agorot": 5000, "note": "" }, ...]
--    For a closed day, pass []: the existing rows are left alone.
--    Runs as the calling user (security invoker), so the RLS rules above still apply.
create function public.save_schedule_day(
  p_date date,
  p_is_open boolean,
  p_note text,
  p_entries jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- "today" in Israel, not in the server's UTC clock
  if p_date > (now() at time zone 'Asia/Jerusalem')::date then
    raise exception 'Cannot save a future day';
  end if;

  insert into public.schedule_days (work_date, is_open, note)
  values (p_date, p_is_open, coalesce(p_note, ''))
  on conflict (work_date) do update
  set is_open = excluded.is_open,
      note = excluded.note,
      saved_at = now(),
      saved_by = auth.uid();

  insert into public.schedule_entries (work_date, worker_id, status, cash_tips_agorot, note)
  select
    p_date,
    entry.worker_id,
    entry.status,
    case when entry.status = 'worked' then coalesce(entry.cash_tips_agorot, 0) else 0 end,
    coalesce(entry.note, '')
  from jsonb_to_recordset(p_entries)
    as entry (worker_id uuid, status text, cash_tips_agorot integer, note text)
  on conflict (work_date, worker_id) do update
  set status = excluded.status,
      cash_tips_agorot = excluded.cash_tips_agorot,
      note = excluded.note;
end;
$$;

-- 6. "סימון כמה ימים": one worker, one status, from date to date. Future dates are allowed.
--    Skips days the restaurant is closed, and never touches a day that already has cash tips
--    (that would erase money). Returns how many days were marked, and how many were skipped
--    because of cash tips, so the app can say so.
--    Status 'worked' cancels a range, e.g. a planned vacation that was called off.
create function public.mark_schedule_range(
  p_worker_id uuid,
  p_status text,
  p_from date,
  p_to date
)
returns table (marked_days integer, skipped_days integer)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_open_dates date[];
begin
  -- The limit protects from a typo in the year
  if p_to < p_from or p_to - p_from > 366 then
    raise exception 'Invalid date range';
  end if;

  -- Open = the exception saved for this date, or else the regular work days.
  select coalesce(array_agg(dates.d), '{}')
  into v_open_dates
  from (
    select generate_series(p_from::timestamp, p_to::timestamp, interval '1 day')::date as d
  ) as dates
  left join public.schedule_days as days on days.work_date = dates.d
  cross join public.work_settings as settings
  where coalesce(days.is_open, extract(dow from dates.d)::smallint = any (settings.work_days));

  insert into public.schedule_entries as existing (work_date, worker_id, status)
  select open_date, p_worker_id, p_status
  from unnest(v_open_dates) as open_date
  on conflict (work_date, worker_id) do update
  set status = excluded.status -- the note stays
  where existing.cash_tips_agorot = 0 or excluded.status = 'worked';

  get diagnostics marked_days = row_count;
  skipped_days := cardinality(v_open_dates) - marked_days;
  return next;
end;
$$;

revoke execute on function public.save_schedule_day(date, boolean, text, jsonb) from public;
revoke execute on function public.mark_schedule_range(uuid, text, date, date) from public;
grant execute on function public.save_schedule_day(date, boolean, text, jsonb) to authenticated;
grant execute on function public.mark_schedule_range(uuid, text, date, date) to authenticated;

commit;
