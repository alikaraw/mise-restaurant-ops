# Mise – progress

Last updated: 2026-12-24. Read this first when continuing on another computer.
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
| Tips page | `src/pages/TipsPage.tsx`, `src/features/tips/` | Used by the owner, who reported four fixes. The fixes are in, but not confirmed on screen yet |

Home, Requests and all other pages are placeholders ("בקרוב").

## Database

The files in `supabase/sql/` are run by hand in the Supabase SQL Editor, in order.
The database is shared by all computers, so **do not run them again on a new computer**.

| File | Contents |
| --- | --- |
| `001_profiles.sql` | `profiles`, `get_login_email()` |
| `002_workers.sql` | `can()`, `workers`, `worker_pay`, `save_worker()` |
| `003_tips.sql` | `tips` |

If a page shows a loading error, first check that its table exists.

## Decisions

- **Workers are never deleted**, only marked inactive. Tips can be deleted.
- **Pay is a separate table** (`worker_pay`). A change adds a row with `valid_from`, so past days keep the old pay. It also lets a future manager role see workers without seeing pay.
- **ID number** is its own column (`id_number`); the key is an internal uuid.
- **Permissions live in two places that must match:** `src/lib/access.ts` (UI) and `can()` in SQL. Every new table needs RLS policies **and** an explicit `grant`; without the grant Supabase returns 403 / 42501.
- **Tips:** swiping a row right deletes it with no question, and the toast has "ביטול". Editing is through the row's button only.
- **Light theme only** for now.

## Next

1. Confirm the four Tips fixes on a phone: delete without a question, undo button spacing, undo after an edit, no red edge on idle rows.
2. **Schedule** (`/schedule`). It needs a design spec first. It then connects to Tips:
   - the grid shows only workers marked "עבד" that day (now: all active workers),
   - add the "עובד שלא מופיע ברשימה" picker,
   - cash tips are entered there at the end of the day.
3. Worker details (`/workers/:id`) and the real Home page.

## Open

- How the guest (demo) button signs in. It does nothing yet.
- More roles (e.g. manager) and view/edit levels.
- `/forgot-password` is linked from the login page but has no page yet.

## Small cleanups, not urgent

- `ProtectedRoute` checks `roles`; it could use `canAccess` with an area, like the sidebar does.
- `LogoPanel.tsx` repeats the logo instead of using `Logo.tsx`.
- `public/favicon.svg` is unused, and the favicon `type` in `index.html` is wrong.
- `PAGES.md` is missing the newer sidebar pages: tips, reports, menu, pitas.

## Gotchas

- Don't create `.env.local` with PowerShell `Set-Content -Encoding utf8`: it adds a hidden BOM that breaks Vite.
- Restart `npm run dev` after changing `.env.local`.
