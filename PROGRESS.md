# Mise – progress

Last updated: 2026-12-26. Read this first when continuing on another computer.
Update it at the end of each work session.

## Setting up on a new computer

1. `git clone` (or `git pull`), then `npm install`.
2. Create `.env.local` in the project root. It is not in git. It needs three variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_APP_MODE=demo` (shows the guest button on the login page)

   The first two are in the Supabase dashboard, in the project's API settings.
3. Read `CLAUDE.md` (work rules, theme tokens) and `PAGES.md` (page list). Both come with the clone.
4. `npm run dev` → http://localhost:5173

Claude's memory and chat history also stay on the old computer.

## How we work

- Explain in Hebrew. The owner of the project is learning.
- Plan first, wait for OK. By default one file at a time; when asked to build everything, build it and then explain each file.
- Ask before installing packages. Git only when asked.
- Money in agorot (integers). RTL, logical Tailwind classes only. Theme tokens only, no hex values.

## Plan

Sidebar → every page, finished one by one → roles → demo account → PWA.
Until then, the priority is that the **owner** role works.

## Done

| Part | Main files | Checked |
| --- | --- | --- |
| Login (username + password) | `src/lib/auth.ts`, `src/features/auth/`, `src/pages/LoginPage.tsx` | Works with a real user |
| Layout, sidebar, mobile drawer | `src/components/layout/` | Type check and lint; no signed-in browser test by Claude |
| Workers page | `src/pages/WorkersPage.tsx`, `src/features/workers/` | Same |
| Tips page | `src/pages/TipsPage.tsx`, `src/features/tips/` | Used by the owner, who reported four fixes. The fixes are in, but not confirmed on screen yet. Newer changes: checked with fake data only |
| Schedule page | `src/pages/SchedulePage.tsx`, `src/features/schedule/` | In the browser with fake data. Saving to the real database is not confirmed yet |
| Worker details page | `src/pages/WorkerDetailsPage.tsx`, `src/features/workers/` | In the browser with fake data; the owner approved the look |

Home, Requests and all other pages are placeholders ("בקרוב").

## Database

The files in `supabase/sql/` are run by hand in the Supabase SQL Editor, in order.
The database is shared by all computers, so **do not run them again on a new computer**.

| File | Contents |
| --- | --- |
| `001_profiles.sql` | `profiles`, `get_login_email()` |
| `002_workers.sql` | `can()`, `workers`, `worker_pay`, `save_worker()` |
| `003_tips.sql` | `tips` |
| `004_schedule.sql` | `work_settings`, `schedule_days`, `schedule_entries`, `save_schedule_day()`, `mark_schedule_range()` |

If a page shows a loading error, first check that its table exists.

## Decisions

- **Workers are never deleted**, only marked inactive. Tips can be deleted.
- **Pay is a separate table** (`worker_pay`). A change adds a row with `valid_from`, so past days keep the old pay. It also lets a future manager role see workers without seeing pay.
- **ID number** is its own column (`id_number`); the key is an internal uuid.
- **Permissions live in two places that must match:** `src/lib/access.ts` (UI) and `can()` in SQL. Every new table needs RLS policies **and** an explicit `grant`; without the grant Supabase returns 403 / 42501.
- **Tips:** swiping a row right deletes it with no question, and the toast has "ביטול". Editing is through the row's button only.
- **Schedule statuses:** worked, vacation, sick, absent. No reserve duty. The status dropdown never changes color.
- **A day counts only once it was saved.** Closed days don't count, but what was entered on them is kept. Future days are read only, except "סימון כמה ימים".
- **Sick notes** are not uploaded in the schedule. They belong in the Accountant page: one file per sick period, not per day.
- **Tips on a closed day are blocked** (also Saturday, unless opened in the schedule). In the UI only, not in the database.
- **Workers on the Tips page** are ordered by number of tips in the 30 days before the shown day, so buttons never move mid-shift.
- **Estimated pay** (`workerMonth.ts`): worked days only, without vacation and sick pay. A global salary counts in full. If the pay type changed mid-month, no amount is shown.
- **Home is built last**, because it sums up all the other pages.
- **Light theme only** for now.

## Next

1. Confirm the four Tips fixes on a phone: delete without a question, undo button spacing, undo after an edit, no red edge on idle rows.
2. Save a real day in the schedule, refresh, and check that it stayed.
3. **Accountant** (`/accountant`), suggested next, not decided yet: monthly pay summary for all workers, then sick notes (needs SQL and file storage), later Z reports and sending.
   To ask first: what is sent today and how, who calculates vacation and sick pay, and whether tips are included.
4. Inventory, suppliers and orders. Home comes last.

## Open

- Vacation and sick pay: how they are calculated.
- Closing a future day in advance (e.g. a holiday) isn't possible yet.
- Schedule work days can only be changed in the database until the Settings page exists.
- How the guest (demo) button signs in. It does nothing yet.
- More roles (e.g. manager) and view/edit levels.
- `/forgot-password` is linked from the login page but has no page yet.

## Small cleanups, not urgent

- `ProtectedRoute` checks `roles`; it could use `canAccess` with an area, like the sidebar does.
- `LogoPanel.tsx` repeats the logo instead of using `Logo.tsx`.
- `public/favicon.svg` is unused, and the favicon `type` in `index.html` is wrong.
- `SchedulePage.tsx` (~240 lines), `DayPanel.tsx` (~185) and `TipsPage.tsx` (~160) could be split.
- Schedule day view is tight at 1024px wide when all 7 days are shown.
- `PAGES.md` is missing the newer sidebar pages: tips, reports, menu, pitas.

## Gotchas

- Don't create `.env.local` with PowerShell `Set-Content -Encoding utf8`: it adds a hidden BOM that breaks Vite.
- Restart `npm run dev` after changing `.env.local`.
