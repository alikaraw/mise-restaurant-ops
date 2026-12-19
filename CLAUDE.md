# Mise – restaurant back-office

Read PAGES.md for what we're building. We create components as we go, page by page. There is no component list.

## Stack

React + Vite + TypeScript + Tailwind v4 + Supabase.
Hebrew UI, `dir="rtl"`. Use logical Tailwind classes (`ms-`, `me-`, `ps-`, `pe-`), never `ml-`/`mr-`.
Money is stored in agorot (integers).

## Theme

Defined in `@theme` in `src/index.css`. Always use these tokens, never hardcode hex values.

| Token | Value | Use |
| --- | --- | --- |
| `brand-red` | #8E1B17 | Primary buttons, headings, links |
| `brand-red-hover` | #6A130F | Hover on red |
| `brand-green` | #1D5A27 | Secondary buttons, accents |
| `brand-green-hover` | #154420 | Hover on green |
| `cream` | #F6F1E7 | Page background |
| `surface` | #FFFFFF | Cards, inputs |
| `ink` | #1F1A17 | Main text |
| `muted` | #6B625A | Secondary text |
| `border` | #D9D0C3 | Input and card borders |
| `divider` | #E6DED2 | Lines between rows and sections |
| `success` / `success-bg` | #1D5A27 / #E6F0E7 | Success badges and alerts |
| `warning` / `warning-bg` | #8A5300 / #FCEFD9 | Warning badges and alerts |
| `danger` / `danger-bg` | #8E1B17 / #F8E4E2 | Error badges and alerts |

Fonts: `font-heading` (Rubik) for headings and buttons, `font-body` (Assistant) for everything else.
Rounded corners: inputs `rounded-lg`, buttons `rounded-xl`, cards `rounded-2xl`.
Touch targets at least 44px high.

## How we work (important)

- I am learning. Work in small steps and explain what you do.
- Create or edit ONE file at a time. After each file, stop and wait for me to approve before the next one.
- Before writing code for a new page or feature, first give me a short plan: which files you'll create, in what order, and why. Wait for my OK.
- After each file, explain in 2–4 sentences what it does and anything non-obvious.
- Before creating a new component, check `src/components/` for an existing one to reuse or extend.
- Shared, reusable components go in `src/components/ui/`. Components used by one page go in `src/features/<page>/`.
- If a page-specific component starts being needed by a second page, suggest moving it to `src/components/ui/`.
- Don't install packages without asking first, and tell me why each one is needed.
- Don't touch files I didn't ask about. If you think another file needs changes, tell me instead of doing it.
- Keep components small. If a file grows past ~150 lines, suggest splitting it.
- Never commit, and never run git commands, unless I ask.
