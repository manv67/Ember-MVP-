# 🔥 Ember — Simple Parental Controls

> **Safe, strong and secure.**

A focused, minimal parental controls app that replaces screen time battles with
motivation. Children earn screen time by completing real-world tasks — homework,
chores, offline activities — with clear limits and a calm bedtime rule.

**Live:** [ember-mvp-nine.vercel.app](https://ember-mvp-nine.vercel.app)

---

## The five screens

| Route | What it does |
| --- | --- |
| `/` | **Dashboard** — screen time today, tasks & rewards, bedtime mode, `Manage limits` |
| `/children` | **Children** — avatars, limits, time used today; add / edit / remove |
| `/tasks` | **Tasks & rewards** — parent approvals, child to-do → pending → approved loop |
| `/time-rules` | **Time rules** — per-child daily limit slider, bedtime schedule, weekends |
| `/settings` | **Settings** — account, change password, help & about, log out |

Bottom navigation is exactly four icons: **Dashboard · Children · Tasks · Settings**.

The child experience lives inside the Tasks page as a **Parent view / Child view**
switch, so the app keeps its four-item navigation.

## What works end to end

- Create a task → switch to Child view → **mark it done** → parent **approves** →
  earned time updates on the dashboard, the child hero and the parent totals.
- Add a child, edit their name/age/limit, remove them (tasks and rules go too).
- Sliders save daily limits (30m → 8h), weekend overrides, and bedtime schedules
  with a `✓ Rules updated` confirmation.
- Everything persists in `localStorage`; a new day resets usage automatically.
- First visit seeds one demo child and one sample task — never a blank screen.
- Deleting a child or resetting the demo always asks first; every save shows
  `✓ Saved`.

## Data safety

- Names are trimmed and capped (child 30, task 80 characters); limits stay
  between 30 minutes and 8 hours.
- Everything read back from `localStorage` is field-checked and repaired, so a
  malformed entry can never break a page.
- Destructive actions go through a confirmation dialog with Cancel focused.

## Design

- Cream `#F8F5F0` · navy `#0A2342` · gold `#D4A056` · sky `#3B7CB8` ·
  charcoal `#2C2C2C` · warm grey `#76726A` / `#E0DCD4` — nothing else.
- Inter (self-hosted variable font, no network dependency)
- Shield + eagle mark in the top-left of every page, linked home; matching
  favicon and Apple touch icon
- Active nav tab is gold; hover adds a soft gold glow rather than a shadow
- Mobile-first: thumb-reachable bottom bar, 44px+ targets, safe-area aware
- Quiet demo banner: "Demo Mode — data stays on this device only"
- No charts, graphs, wellbeing scores, social or chat — on purpose

## Tech

- Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4
- Client-side state with `localStorage` — no account, no tracking, no backend
- `lib/validate.ts` holds the limits, validators and the storage sanitiser
- Every route prerendered at build time (static, no server needed)

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build, all routes prerendered
```

## Project layout

```
app/            pages (dashboard, children, tasks, time-rules, settings)
components/     AppShell + nav, Logo, UI primitives, form controls
lib/            types, formatting helpers, seed household, store (context)
```

## Privacy

No ID data is stored, nothing is tracked and family data is never sold. For this
MVP the household lives only in the browser it was created in.

**Ember — Safe, strong and secure.**
