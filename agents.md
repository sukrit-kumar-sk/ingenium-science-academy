# agents.md — Rules for Building the Ingenium Science Academy Website

Any AI agent (or human) working on this project MUST follow these rules.

## 0. Project files
- `PLAN.md` — the approved website plan. **Source of truth.** Don't build features that aren't in it without asking.
- `PROGRESS.md` — live work tracker. **Update it at the start and end of every work session** (what changed, what's next, blockers).
- `DESIGN.md` — the visual design spec (colors, type, components, motion, page layouts). **All UI must follow it.**
- `TASKS.md` — the build split into jobs (J1–J15) with dependencies, checklists and "done when" criteria. **Pick work from here.**
- `agents.md` — this file.

## 1. Workflow
1. Read `PLAN.md` and `PROGRESS.md` before doing anything.
2. Work one phase at a time (see PLAN §8). Mark tasks `[~]` in progress, `[x]` done.
3. Ask the owner before: changing the tech stack, adding paid services, changing the data model in a breaking way, or collecting new personal data.
4. After each phase: run `npm run lint` and `npm run build` — both must pass before the phase is marked done.
5. Log every decision change in the **Decision Log** in `PROGRESS.md`.

## 2. Tech stack (do not change without approval)
- Next.js (App Router) + TypeScript (strict mode)
- Tailwind CSS + shadcn/ui
- Framer Motion for animation; React Three Fiber for the 3D hero only
- Supabase (Postgres, Auth, Storage) with Row Level Security on **every** table
- Vercel for hosting (Supabase Auth handles sign-up/password-reset emails; Resend removed)
- Package manager: npm

## 3. Code rules
- TypeScript everywhere; no `any` unless justified in a comment.
- Components in `src/components/`, pages in `src/app/`, Supabase helpers in `src/lib/supabase/`, types in `src/types/`.
- **Nothing camp-specific is hard-coded** (dates, subjects, teachers, times, links, capacity, divisions). It comes from the database/settings so staff can edit it.
- Validate all form input with Zod on both client and server.
- Secrets live only in `.env.local` (never committed). Keep `.env.example` up to date.
- Small, readable components; descriptive names; comment the "why", not the "what".

## 4. Kids' privacy & security (non-negotiable)
- Students are minors. Collect only the fields listed in PLAN §2 #3.
- Parent consent must be recorded (with timestamp) before a student record is created.
- Students can only see their own data; parents only their own children; staff see everything — enforced by RLS, not just the UI.
- Never show student full names, photos, or emails on public pages.
- Homework uploads go to **private** storage buckets accessed through signed URLs.
- Never log personal data to the console or analytics.
- Meet, Classroom and recording links are only sent to logged-in, **approved** students (never in public pages or page source).
- Students without a Google account are normal — never make the Google email required.

## 5. Design rules
- Theme: **"Modern lab / space explorer"** — deep navy backgrounds, **gold** (`#F5B935`) primary accent, electric cyan (`#38D6F5`) secondary, violet (`#7C5CFF`) glow.
- Fonts: Space Grotesk (headings), Inter (body).
- Rounded-2xl cards, subtle glow, glassmorphism panels, starfield/particle backgrounds.
- Must look **professional to parents** and **exciting to kids** (grades K–8).
- Student dashboard: big buttons, simple words, large text — a 2nd grader must be able to find "Join Class".
- Animations: smooth and subtle, and must respect `prefers-reduced-motion`.
- Fully responsive (mobile, tablet, desktop). Test at 375px, 768px, 1280px.
- Accessibility: WCAG AA contrast, keyboard navigable, alt text on all images, labeled form fields.
- Use the design tokens in the Tailwind config — no random one-off colors.
- Full details (palette, type scale, components, motion, wireframes) are in `DESIGN.md`.

## 6. Content rules
- Camp name: **Ingenium Science Academy** (always spelled exactly).
- Dates: **Monday July 12 – Friday July 23, 2027**. Week 1 = "Discover", Week 2 = "Apply".
- Times are stored in US Eastern and displayed in both ET and the viewer's local time.
- Proofread all text — no typos on the public site.

## 7. Done means
- Feature works end-to-end, lint + build pass, looks right on mobile and desktop, RLS verified, and `PROGRESS.md` updated.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
