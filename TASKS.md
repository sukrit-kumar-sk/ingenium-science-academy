# TASKS.md — AI Job Breakdown for Ingenium Science Academy

> Splits the whole build into **jobs** an AI agent (or person) can pick up one at a time.
> Read `agents.md` → `PLAN.md` → `DESIGN.md` → `PROGRESS.md` before starting any job.
> Job IDs are referenced in `PROGRESS.md`. A job is only **done** when every acceptance check passes.

---

## How to use this file
1. Pick the lowest-numbered job whose **Depends on** jobs are all done.
2. In `PROGRESS.md`, mark the job `[~]` and write your name/agent ID.
3. Do the checklist. Don't add features that aren't in `PLAN.md`.
4. Run `npm run lint`, `npm run typecheck` and `npm run build`. Check the acceptance criteria.
5. Mark the job `[x]` and add a work-log line (what changed, any follow-ups).
6. **Ask the owner** whenever a job says 🙋 (it needs their account, content or decision).

## Dependency map
```mermaid
flowchart LR
    J1[J1 Project setup] --> J2[J2 Design system]
    J1 --> J4[J4 Database & RLS]
    J2 --> J3[J3 Brand assets]
    J2 --> J6[J6 Public pages]
    J3 --> J6
    J4 --> J5[J5 Auth & roles]
    J4 --> J6
    J5 --> J7[J7 Registration]
    J5 --> J8[J8 Staff dashboard]
    J7 --> J9[J9 Parent dashboard]
    J8 --> J10[J10 Student dashboard]
    J10 --> J11[J11 Homework]
    J11 --> J12[J12 Attendance, badges, certificate]
    J7 --> J13[J13 Emails & notifications]
    J12 --> J14[J14 QA & security]
    J13 --> J14
    J9 --> J14
    J6 --> J14
    J14 --> J15[J15 Launch & handoff]
```
**Can run in parallel:** J3 with J4. J6 with J5/J7. J8 and J9 once J7 is done.

---

## J1 — Project Setup & Tooling
**Goal:** an empty but production-ready project that deploys.
**Depends on:** nothing · 🙋 owner creates the GitHub, Vercel and Supabase accounts

- [ ] Create the Next.js app (App Router, TypeScript strict, `src/` dir, ESLint) with npm
- [ ] Install Tailwind, shadcn/ui, Framer Motion, React Three Fiber + drei, Zod, React Hook Form, date-fns-tz, Lucide, `@supabase/ssr`, `@supabase/supabase-js`
- [ ] Add Prettier, plus `typecheck` and `format` npm scripts
- [ ] Folder structure: `src/app`, `src/components/{ui,layout,marketing,dashboard,three}`, `src/lib/{supabase,validation,time,utils}`, `src/types`, `supabase/migrations`, `supabase/seed.sql`
- [ ] `.env.example` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `NEXT_PUBLIC_SITE_URL`. `.env.local` is in git-ignore
- [ ] Install the Supabase CLI and link it to the project. Set up local dev (`supabase start`)
- [ ] Connect GitHub → Vercel. Preview deploys on each branch. Add env vars in Vercel
- [ ] Add a `README.md` covering how to run, env vars and scripts

**Done when:** `npm run dev` shows a placeholder page, lint/typecheck/build pass, and the Vercel URL is live.

---

## J2 — Design System & Layout Shell
**Goal:** turn `DESIGN.md` into reusable code so every page looks consistent.
**Depends on:** J1

- [ ] Tailwind theme tokens: all colors (§3), radii, shadows/glows, spacing, breakpoints, font families
- [ ] Load Space Grotesk + Inter via `next/font`. Type scale utilities (§4)
- [ ] Global styles: background, selection color, focus ring, scrollbar, reduced-motion media query
- [ ] Base components (shadcn, restyled): Button (primary/secondary/ghost/danger + loading), Input, Textarea, Select, Checkbox, Radio cards, Label + error text, Card / GlassCard / FeaturedCard, Pill/StatusBadge, Tabs, Accordion, Dialog, Slide-over sheet, Toast, Skeleton, Tooltip, Avatar, ProgressBar, ProgressRing
- [ ] Layout components: public Navbar (transparent → glass on scroll, mobile overlay menu), Footer, Dashboard sidebar + mobile bottom tab bar, AnnouncementBanner, PageHeader, Section wrapper (spacing + scroll reveal)
- [ ] Effects: Starfield canvas (3 parallax layers, shooting star), Aurora glows, Blueprint grid, `<Reveal>` scroll animation, TiltCard, `useReducedMotion` handling throughout
- [ ] Shared states: empty state, error boundary, 404 "Houston, we have a problem", loading spinner (atom)
- [ ] A hidden `/dev/styleguide` page showing every component (removed or protected before launch)

**Done when:** the style guide page renders every component at 375/768/1280px, matches DESIGN.md, and reduced motion turns off the animations.

---

## J3 — Brand & Visual Assets
**Goal:** all images/icons the site needs, in one matching style.
**Depends on:** J2 (palette) · can run alongside J4

- [ ] Logo concepts with Nano Banana → owner picks one 🙋 → clean SVG: horizontal, stacked, mark-only, white
- [ ] Favicon set, Apple touch icon, `manifest.webmanifest`, Open Graph image (1200×630)
- [ ] One shared illustration style prompt (saved in `docs/illustration-prompt.md`)
- [ ] 10 subject illustrations, 3 empty-state/404 astronauts, login illustration (WebP, transparent, optimized) — **Nano Banana only** (no non-Nano-Banana stand-ins; Week 1 Discover 5/5 done, Week 2 Apply 0/5 waiting on quota reset)
- [ ] Badge SVG component (hexagon, gold border, subject icon, locked state) + XP level names
- [ ] Static fallback image of the 3D atom hero

**Done when:** all assets are in `public/` or `src/components`, every image has alt text defined, total image weight is reasonable (each < 200 KB), and the owner has approved the logo.

---

## J4 — Database, Security Rules & Seed Data
**Goal:** the full data model from PLAN §6 with Row Level Security.
**Depends on:** J1

- [ ] Migrations for: `profiles` (role: student/parent/staff), `divisions`, `students`, `emergency_contacts`, `consents` (type, accepted_at, by parent), `staff_teachers`, `subjects`, `sessions`, `assignments`, `submissions`, `attendance`, `badges_earned`, `announcements`, `contact_messages`, `feedback_responses`, `staff_invites`, `settings`
- [ ] `camp_year` column on core tables. Timestamps (`created_at`, `updated_at` trigger) everywhere
- [ ] Enums/checks: registration status (pending/approved/waitlist/rejected), submission status, week (1/2)
- [ ] Helper SQL functions: `is_staff()`, `is_parent_of(student_id)`, `current_student_id()`, `division_seats_left(division_id)`
- [ ] **RLS on every table:** students read only their own rows; parents only their children; staff everything; public (anon) only reads safe tables/views (subjects, teacher bios, session *times*, division seat counts, settings marked public)
- [ ] A `public_sessions` view that **excludes Meet/Classroom/recording links**. Links come only through a secure function for approved students
- [ ] Storage buckets: `homework-uploads` (private, per-student folder policy), `teacher-photos` and `subject-images` (public read, staff write). File type/size limits
- [ ] Seed: 3 divisions (Lower K–2, Upper 3–5, Middle 6–8, capacity 25), 10 placeholder subjects (Jul 12–23, 2027), sample sessions in ET, 4 placeholder teachers, settings (registration Mar 1 – Jul 5, 2027)
- [ ] Generate TypeScript types from the DB into `src/types/database.ts`
- [ ] SQL tests (or a script) proving each RLS rule, including "student A cannot read student B"

**Done when:** migrations apply cleanly on a fresh DB, the seed loads, RLS tests pass, and the types are generated.

---

## J5 — Authentication & Roles
**Goal:** secure login for 3 roles, and protected routes.
**Depends on:** J4

- [ ] Supabase clients: browser, server (cookies), admin (service role, server-only)
- [ ] Middleware that refreshes the session and protects `/student/*`, `/parent/*`, `/staff/*` by role. Wrong role → redirect
- [ ] Login page per DESIGN §9.6: Student tab (username + password) and Parent/Staff tab (email + password, Google for staff)
- [ ] Student username login: map username → hidden internal email on the server. Rate-limit failed attempts
- [ ] Parent sign-up (email verification), forgot/reset password flow
- [ ] Staff invite flow: the first staff member is seeded manually 🙋. Staff send invite → email link → set password → role = staff
- [ ] Logout, session expiry handling, "approved?" check (pending students see a friendly "waiting for approval" screen)

**Done when:** each role can log in and only reach its own area, unapproved students can't see class links, and password resets work.

---

## J6 — Public Marketing Pages
**Goal:** the beautiful, interactive public site.
**Depends on:** J2, J3 (assets can be placeholders at first), J4 (read-only data)

- [ ] **Home** (DESIGN §9.1): 3D atom hero (R3F, lazy-loaded, mouse tilt, click burst, mobile-lite, static fallback), flip countdown, trust strip, How It Works, Week 1 vs Week 2, subject cards, division cards with live seats left, "Which Scientist Are You?" quiz, team strip, FAQ teaser, final CTA, donate link
- [ ] **About & Team** (§9.2): mission, "founded by high schoolers" story, values, 4 teacher cards from DB, how virtual camp works
- [ ] **Curriculum** (§9.3): animated timeline, flip cards, Discover↔Apply pairing highlight, division filter, times in ET + local, vertical mobile layout
- [ ] **FAQ** (§9.5): categories, search, accordion. Placeholder answers written
- [ ] **Contact**: Zod-validated form → `contact_messages` + email to staff. Spam protection (honeypot + rate limit)
- [ ] **Donate**: placeholder page with a disabled button
- [ ] Registration-window logic shared across pages ("Opens in…", "Closes in…", "Full — join waitlist")
- [ ] SEO: metadata per page, Open Graph, `sitemap.xml`, `robots.txt` (block dashboards)
- [ ] All copy proofread. Camp name and dates are correct everywhere

**Done when:** all pages match DESIGN.md at 3 widths, all content comes from the DB/settings (nothing hard-coded), Lighthouse ≥ 90, and it works with JavaScript-heavy effects disabled or WebGL off.

---

## J7 — Registration Flow
**Goal:** parents register children safely and with consent.
**Depends on:** J5

- [ ] 6-step wizard (DESIGN §8 Forms, §9.4): Parent → Child(ren) → Division → Emergency contact → Consents → Review
- [ ] Fields exactly as PLAN #3. Google email optional with a helper text explaining why
- [ ] Division cards show recommended grades + live seats. Warn (don't block) if the grade doesn't match the recommendation
- [ ] Consents: parental consent (required), photo/recording (optional), Code of Conduct (required). All stored with timestamps
- [ ] Parent sets the child's username (uniqueness checked live) + password
- [ ] Add multiple children in one go
- [ ] Autosave progress (local storage, never containing passwords). Back/next with per-step validation
- [ ] Server action re-validates with Zod, creates rows in a transaction, sets status `pending` (or `waitlist` if the division is full)
- [ ] Closed/full states. Success screen with rocket animation
- [ ] Draft the Code of Conduct + consent wording 🙋 owner approves

**Done when:** a full registration creates the correct DB rows, invalid input is rejected client and server side, the capacity → waitlist switch works, and a confirmation email is triggered (J13).

---

## J8 — Staff Dashboard
**Goal:** the 4 staff can run the whole camp without touching code.
**Depends on:** J5 (J7 for real data)

- [ ] Layout + sidebar (DESIGN §9.10). Overview stats, today's sessions, registrations chart
- [ ] **Registrations:** table, search, filters, detail drawer, approve / waitlist / reject (single + bulk), CSV export per division (for Classroom invites), reset student password
- [ ] **Subjects & Schedule:** add/edit/delete/reorder days, week, teacher, description, real-world application, accent color, icon, image upload
- [ ] **Sessions:** per day × division, with start/end (ET, 1–1.5 hr), agenda, Meet link, Classroom link, recording link
- [ ] **Teachers:** edit bios/photos/subjects
- [ ] **Announcements:** create/expire banners, target (all/division), optional email to parents
- [ ] **Messages:** contact inbox (mark read)
- [ ] **Staff:** invite/remove staff
- [ ] **Settings:** camp dates, registration window, capacities, division names + recommended grades, Classroom codes, contact email, badge/certificate rules, donate toggle
- [ ] **Feedback:** view survey responses
- [ ] Every form validated with Zod. Optimistic UI + toasts. Confirmation dialog for destructive actions

**Done when:** staff can change every camp-specific value from the UI, and the changes show on the public site and student dashboard.

---

## J9 — Parent Dashboard
**Depends on:** J7

- [ ] A card per child: division, status pill, attendance x/10, homework x/10, badges
- [ ] Tabs: Overview · Info & Contacts (edit) · Password reset · Certificate download
- [ ] Camp info card: dates, Classroom code(s), Code of Conduct, contact email
- [ ] Announcement banner. End-of-camp feedback survey (visible after Day 10)
- [ ] Add another child (reuses the J7 steps)

**Done when:** a parent sees only their own children (RLS verified) and can edit info and reset passwords.

---

## J10 — Student Dashboard
**Goal:** a 2nd grader can find "Join Class" in 3 seconds.
**Depends on:** J8 (sessions exist)

- [ ] Greeting, XP ring + level, announcement banner
- [ ] **Today card:** subject, teacher, time (ET + local), agenda, countdown, **LIVE NOW** state, giant Join Class (Meet) + Open Google Classroom. Links fetched securely
- [ ] States: before camp ("Camp starts in…" + get-ready checklist), between sessions, weekend, after camp (certificate celebration)
- [ ] Homework list with status. Badges preview. 10-dot mission map. Recordings page ("Missed a class?")
- [ ] Mobile bottom tab bar. Large text (≥ 18px) and targets (≥ 56px)

**Done when:** each state is correct for simulated dates (time-travel helper for testing), links only appear for approved students, and it's usable at 375px.

---

## J11 — Homework System
**Depends on:** J10

- [ ] Staff: create an assignment per subject × division (rich-text instructions, images, optional quiz builder with multiple choice + explanation, allow upload, due time, link to Google Doc)
- [ ] Student homework page (DESIGN §9.8): instructions, one-question-at-a-time quiz with instant feedback, text answer, drag-drop upload (images/PDF, size limit) to the private bucket
- [ ] Submit → status + XP. Resubmit allowed until due/review
- [ ] Staff grading split view: submission list, signed-URL previews, score + feedback, J/K shortcuts, "needs grading" count
- [ ] Student sees feedback in a speech-bubble card. Parent sees status

**Done when:** the full loop works (assign → submit with file → grade → student sees feedback), and files are inaccessible without a signed URL.

---

## J12 — Attendance, Badges, XP & Certificate
**Depends on:** J11

- [ ] Attendance grid per division/session with quick toggles and bulk "all present"
- [ ] XP rules (e.g., attend +50, submit +20, quiz correct +5) stored in settings
- [ ] Badge engine: award a subject badge on attendance + homework submitted (DB trigger or server function). Idempotent. Locked/unlocked display
- [ ] Badge-earned celebration (spring pop, confetti, toast). Reduced-motion version
- [ ] Certificate PDF (`@react-pdf/renderer`) per DESIGN §8. Unlocks when the rule is met (default ≥ 8/10 attended), downloadable by student and parent

**Done when:** marking attendance and grading update XP and badges correctly, and the certificate renders with the correct name, dates, division and badges.

---

## J13 — Emails & Notifications
**Depends on:** J7 · 🙋 owner creates the Resend account + camp email

- [ ] Resend setup. Branded React Email templates (DESIGN §11)
- [ ] Emails: registration received, approved (login steps + Classroom code), waitlisted, camp-starts-Monday reminder (scheduled via Vercel Cron), announcement email, contact form → staff
- [ ] Send log table. Never put passwords or student details beyond first name in emails
- [ ] Dev mode sends to a test inbox only

**Done when:** each email sends from its trigger and renders well in Gmail on desktop and mobile.

---

## J14 — QA, Accessibility, Performance & Security
**Depends on:** J6–J13

- [ ] Playwright end-to-end tests: register → approve → student login → Join Class visible → submit homework → grade → badge → certificate
- [ ] Role tests: each role blocked from other areas. RLS test suite re-run
- [ ] Security review: no secrets in client bundles, class links absent from page source for logged-out/unapproved users, rate limits, file upload validation, security headers (CSP etc.)
- [ ] Accessibility: axe scan on all pages, keyboard-only walkthrough, screen-reader labels, contrast check, reduced motion
- [ ] Responsive screenshots at 375/768/1280 for every page (saved for the owner)
- [ ] Lighthouse ≥ 90 (Performance, Accessibility, Best Practices, SEO)
- [ ] Time zones: test with a non-ET browser time zone
- [ ] Proofread all public copy. Remove the style guide page and test data

**Done when:** all tests pass, there are no critical axe issues, and all screenshots have been reviewed by the owner 🙋.

---

## J15 — Launch & Handoff
**Depends on:** J14

- [ ] Production Supabase project + env vars. Run migrations + production seed (real settings, no fake students)
- [ ] Create the first staff account, invite the others 🙋
- [ ] Final deploy to Vercel. Custom domain later (document the steps)
- [ ] Turn on Supabase backups. Check storage/email free-tier limits
- [ ] Write `docs/STAFF_GUIDE.md`: how to approve registrations, edit the schedule, add Meet links, post homework, grade, take attendance, post announcements
- [ ] Update `PROGRESS.md`: everything done, known issues, ideas for next year

**Done when:** the live site works end-to-end with real staff accounts, and the owner signs off 🙋.

---

## Cross-cutting rules (apply to every job)
- Nothing camp-specific is hard-coded. It all comes from the DB/settings.
- Zod validation on client **and** server for every form.
- Every new table gets RLS in the same migration.
- Every UI piece follows `DESIGN.md` and works at 375/768/1280px with reduced motion.
- No personal data in console logs, analytics or URLs.
- Update `PROGRESS.md` when a job starts and ends.
