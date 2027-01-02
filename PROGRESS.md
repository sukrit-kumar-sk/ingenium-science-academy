# PROGRESS.md — Ingenium Science Academy Work Tracker

**Current status:** 🟢 ALL JOBS J1–J15 + QA FIX PASS & GOOGLE CLASSROOM-FIRST PIVOT VERIFIED (ready for owner launch via `docs/LAUNCH_CHECKLIST.md`)
**Current phase:** Phase 9 — Launch & Handoff complete (code-ready; owner external DB/Auth/launch steps remain)
**Last updated:** 2027-01-01

Legend: `[ ]` not started · `[~]` in progress · `[x]` done · `[!]` blocked

---

## Now / Next / Blockers
- **Now:** **QA Fix Pass (`QA_TEST_REPORT.md`) + Google Classroom-first Product Scope Pivot (2027-01-01) COMPLETE & VERIFIED!** All homework, assignments, quizzes, materials, feedback, and recordings live on **Google Classroom**; the website handles **Attendance**, the **Certificate of Completion**, and **Google Classroom** links (plus registration/login/admin). Zero breaking DB table drops. `format:check`, `lint`, `typecheck`, `db:verify` (25/25), and `build` (47/47) all passed. **16 QA items `[FIXED]`, 3 `[OWNER ACTION]` (`BUG-01`–`BUG-03`).**
- **Next:** Owner executes remaining deployment steps in `docs/LAUNCH_CHECKLIST.md` — push `bootstrap-first-staff.sql` after creating first account, set Vercel env vars, and run live authenticated Playwright E2E + Lighthouse. (Remote Supabase migrations + `seed.sql` are now live; Resend & camp-reminder cron removed.)
- **Blockers / needed from owner (external accounts & approvals):**
  - **Code of Conduct approval:** Review & approve draft `docs/CODE_OF_CONDUCT.md` before registration opens.
  - **GitHub:** Create remote repository and push local repo (`git remote add origin ...` + `git push -u origin main`)
  - **Supabase:** Create free Supabase account & project, install Supabase CLI + start Docker Desktop, run `supabase init` & `supabase start` (local dev) and `supabase link` (remote project)
  - **Vercel:** Create Vercel account, connect GitHub repo (enable branch preview deploys), add the 5 env vars from `.env.example`, and verify the live `*.vercel.app` URL
  - *(Resend removed 2027-01-01 — Supabase Auth handles signup/password-reset emails; camp reminders live in Google Classroom)*

---

## Phase Checklist

> Detailed jobs live in `TASKS.md` (J1–J15). Mapping: Phase 0 = J1+J3 · Phase 1 = J2 · Phase 2 = J6 · Phase 3 = J4 · Phase 4 = J5+J7+J9 · Phase 5 = J8 · Phase 6 = J10+J11 · Phase 7 = J12 · Phase 8 = J13 · Phase 9 = J14+J15. Write the job ID next to an item when you start it.

### Planning
- [x] Requirements interview (16 questions)
- [x] Write `PLAN.md`, `agents.md`, `PROGRESS.md`
- [x] Owner approves plan

### Phase 0 — Setup
- [x] J1 (local): Create Next.js + TypeScript + Tailwind + shadcn project, J1 packages, scripts, folder structure, and placeholder homepage
- [x] J1 (local): `.env.example`, `supabase/migrations/.gitkeep`, `supabase/seed.sql`, `README.md`, and local CLI/Docker audit
- [!] J1 (owner): Install Supabase CLI + start Docker (`supabase init` / `supabase start`), create remote Supabase project & link
- [!] J1 (owner): Create GitHub repo + connect Vercel + add env vars for live deploy
- [x] J3 (Part 1): Shared illustration prompt (`docs/illustration-prompt.md`), 3 Nano Banana logo concepts, 5 scene/astronaut/hero-fallback WebPs, 5 Week 1 subject WebPs, `SubjectBadge` + `XP_LEVELS`, asset registry, and `/dev/styleguide` showcase
- [x] J3 (Part 2): Owner selected Concept B (Mission Crest) → 4 standalone SVG lockups (`horizontal`, `stacked`, `mark`, `white`), stylized `BrandLogo`, favicon set, Apple touch icon, PWA icons + `manifest.webmanifest`, and 1200×630 Open Graph image (`og-image.png`)
- [x] J3 (100% complete): All 5 Week 2 subject illustrations (`medicine-health`, `materials-food`, `engineering-robotics`, `climate-environment`, `space-exploration`) generated with Nano Banana, converted to `< 200 KB` transparent WebPs, and wired into `registry.ts`, `seed.sql`, `seed-fallback.ts`, `/curriculum`, and `/dev/styleguide` (10/10 subjects ready!)

### Phase 1 — Design system & layout
- [x] J2: Colors, fonts, tokens, and base UI components (`globals.css`, `src/components/ui/*`)
- [x] J2: Layout shell, effects, shared states, and `/dev/styleguide` (`src/components/layout/*`, `src/app/dev/styleguide`)

### Phase 2 — Public pages
- [x] J6: Home (3D atom hero, countdown, seats left, scientist quiz)
- [x] J6: About & Team
- [x] J6: Curriculum (interactive flip-card timeline)
- [x] J6: FAQ, Contact, Donate placeholder + SEO (`sitemap.ts`, `robots.ts`)

### Phase 3 — Database
- [x] J4: Schema, RLS policies, public views/RPCs, and storage buckets (`supabase/migrations/*.sql`, `supabase/config.toml`)
- [x] J4: Seed placeholder subjects, divisions, sessions, settings (`supabase/seed.sql`), RLS tests (`supabase/tests/rls_tests.sql`), `scripts/verify-db-sql.mjs`, and generated DB types (`src/types/database.ts`, `src/types/index.ts`)
- [!] J4 (local runtime — owner): Run live `supabase start` / `supabase db reset` and `psql ... -f supabase/tests/rls_tests.sql` once Docker Desktop & Supabase CLI are available

### Phase 4 — Auth & registration
- [x] J5: Parent sign-up/login, student username login, staff invites, password resets, and role-based route protection (live auth sign-in testing awaits owner Supabase project setup)
- [x] J7: Multi-step registration wizard (`/register`, live username check, transactional submit, draft `docs/CODE_OF_CONDUCT.md` awaiting owner review)
- [x] J9: Parent dashboard (`/parent`: child cards, tabs, edit info, password reset, Classroom codes, feedback survey)

### Phase 5 — Staff dashboard
- [x] J8: Overview, Registrations (approve / waitlist / reject / bulk / CSV export / password reset)
- [x] J8: Subjects, schedule, sessions & teachers editors
- [x] J8: Announcements, contact inbox, staff invites, feedback & camp/division settings

### Phase 6 — Student dashboard
- [x] J10: Today card + Join Class / Open Classroom, mission map, time-travel preview, homework list, badges & recordings (`/student/*`)
- [x] J11: Homework view + submit (text, signed-URL upload, one-at-a-time quiz) & staff split-view grading (`/student/homework/[day]`, `/staff/homework`)

### Phase 7 — Grading & gamification
- [x] J11: Grading + feedback (J/K keyboard shortcuts, signed-URL previews)
- [x] J12: Attendance grid (`/staff/attendance` with Mark All Present)
- [x] J12: Badges / XP engine / celebration confetti
- [x] J12: Certificate PDF (`/api/certificate/[studentId]`)

### Phase 8 — Emails
- [x] J13: Resend templates, send helper, `email_logs` migration & camp-starts-Monday cron (`/api/cron/camp-reminder`)

### Phase 9 — Polish & launch
- [x] J14: Security headers (CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy), bundle leak audit & J11 contrast polish
- [x] J15: `docs/STAFF_GUIDE.md`, `docs/LAUNCH_CHECKLIST.md` & handoff checkpoint (code-ready; owner launch actions listed in `docs/LAUNCH_CHECKLIST.md`)
- [!] Owner production launch (`docs/LAUNCH_CHECKLIST.md`: Supabase push, Resend domain, Vercel env vars, Playwright live E2E & Lighthouse)

---

## Work Log
| 2027-01-01 | AI agent | Built J11 (Homework System) & J12 (Attendance, Badges, XP, Certificate PDF); saved WIP checkpoint before final visual-qa/verifier pass due to quota limit |
| 2026-12-31 | AI agent | Interviewed owner, finalized requirements, created `PLAN.md`, `agents.md`, `PROGRESS.md` |
| 2026-12-31 | AI agent | Created `TASKS.md` (15 jobs, dependency map, acceptance criteria) |
| 2026-12-31 | AI agent | Created `DESIGN.md` (detailed visual spec + wireframes); linked from `agents.md` and `PLAN.md` |
| 2026-12-31 | AI agent | Second interview (11 questions): sessions, safety, recordings, accounts, announcements, feedback. Updated `PLAN.md` decisions #19–32 |
| 2026-12-31 | J1 swarm (`infra`) | Started J1 (Project Setup & Tooling): marked Phase 0 / J1 in progress, setting up `.env.example`, `supabase/`, CLI/Docker checks, and `README.md` |
| 2026-12-31 | J1 swarm (`infra`) | Completed J1 infra/docs deliverables: created `.env.example`, `supabase/migrations/.gitkeep`, `supabase/seed.sql`, and `README.md`; audited local tools (`git` 2.55.0, `node` v26.13.1, `npm` 11.20.0, `docker` CLI 29.10.1 w/ daemon stopped; `gh`/`vercel`/`supabase` CLIs not installed); documented owner-blocked GitHub/Vercel/Supabase steps in `PROGRESS.md` |
| 2026-12-31 | J1 swarm (`scaffold` + `infra`) | Completed local Next.js 16 + TS strict + Tailwind 4 + shadcn scaffold, J1 dependencies, folder structure, `.gitignore`, and placeholder homepage; updated `PROGRESS.md` to reflect local J1 completion pending verification and owner remote setup |
| 2026-12-31 | J1 swarm (`verifier`) | Verified all 8 local J1 checks (`lint`, `typecheck`, `format:check`, `build`, `dev` HTTP 200 smoke test, strict TS, folder structure, `.env.example`/`.gitignore`); only owner remote account steps remain |
| 2026-12-31 | J2 swarm (`infra`) | Started J2 (Design System & Layout Shell): marked Phase 1 / J2 in progress; awaiting `@scaffold` UI exports and `@visuals` layout exports to build `/dev/styleguide` |
| 2026-12-31 | J2 swarm (`scaffold` + `visuals` + `infra` + `visual-qa` + `verifier`) | Completed and verified J2 (Design System & Layout Shell): Tailwind v4 DESIGN.md tokens/utilities, all base UI primitives (`src/components/ui/*`), layout shell/effects/shared states (`src/components/layout/*`, `layout.tsx`, `page.tsx`, `not-found.tsx`, `error.tsx`, `loading.tsx`), and hidden `noindex` `/dev/styleguide`. Passed visual QA across 375/768/1280px + `prefers-reduced-motion: reduce`, HTTP route smoke tests, and `format:check` / `lint` / `typecheck` / `build` (all exit 0) |
| 2026-12-31 | J3 swarm (`infra`) | Started J3 (Brand & Visual Assets): marked J3 in progress in `PROGRESS.md` and authored shared Nano Banana style guide in `docs/illustration-prompt.md` |
| 2026-12-31 | J3 swarm (`infra`) | Logged owner rule (100% Nano Banana artwork only — no non-Nano-Banana stand-ins) and marked the 5 Week 2 subject illustrations `[!]` blocked on Nano Banana quota reset (~23:30 ET) |
| 2026-12-31 | J3 swarm (`infra`) | Created `src/lib/assets/registry.ts` (13 ready Nano Banana WebPs + 5 pending Week 2 subject slots + 4 pending final SVG logo slots, all with descriptive alt text) and added Section 10 (Assets, Illustrations, `SubjectBadge` & `XP_LEVELS`) to `/dev/styleguide` |
| 2026-12-31 | J3 swarm (`visuals` + `infra`) | Completed J3 Part 2 for owner-selected Concept B (Mission Crest) + stylized "Ingenium Science Academy" wordmark: 4 standalone SVG lockups (`public/logo-*.svg`), favicon/PWA icon set, `manifest.webmanifest`, 1200×630 `og-image.png`, root metadata wiring, updated `src/lib/assets/registry.ts`, and `/dev/styleguide` brand files & OG card preview |
| 2026-12-31 | J4 swarm (`infra`) | Created clean local git checkpoint commit `70851e6` saving all verified J1–J3 work (zero secrets staged); marked Phase 3 / J4 `[~]` in progress; confirmed Docker daemon stopped & `supabase`/`psql` CLIs not installed locally |
| 2026-12-31 | J4 swarm (`db-architect` + `scaffold` + `infra` + `verifier`) | Completed and verified J4 (Database, Security Rules & Seed Data): `supabase/config.toml`, 3 SQL migrations (17 tables, 5 enums, 6 `SECURITY DEFINER` helpers, RLS on all 17 tables, 3 safe public views, 2 approved-only RPCs, 3 storage buckets), idempotent `supabase/seed.sql`, transactional `supabase/tests/rls_tests.sql`, `scripts/verify-db-sql.mjs` (`db:verify` 20/20), and strict `src/types/database.ts` + `src/types/index.ts`. Passed `db:verify`, `format:check`, `lint`, `typecheck`, and `build` (all exit 0); live `supabase db reset` + `rls_tests.sql` execution awaits Docker Desktop / Supabase CLI |
| 2026-12-31 | J6 swarm (`infra`) | Started J6 (Public Marketing Pages): marked Phase 2 / J6 `[~]` in progress in `PROGRESS.md`; standing by for `@verifier` gate completion before final update & J6 git checkpoint commit |
| 2026-12-31 | J6 swarm (`scaffold` + `visuals` + `marketing-pages` + `visual-qa` + `verifier` + `infra`) | Completed and verified J6 (Public Marketing Pages): public Supabase data layer + seed fallback (zero hard-coded camp data or leaked links), ET + local `SessionTimeRange` & registration window logic, Zod + honeypot + rate-limited `/api/contact`, `sitemap.ts` & `robots.ts`, interactive R3F 3D Atom Hero w/ reduced-motion & WebGL Nano Banana fallback, `FlipCountdown`, `ScientistQuiz`, and all 6 public pages (`/`, `/about`, `/curriculum`, `/faq`, `/contact`, `/donate`). Passed visual QA 18/18 route×viewport checks + reduced motion + WebGL fallback, `format:check`, `lint`, `typecheck`, `build`, and live HTTP/API smoke tests |
| 2026-12-31 | J5 swarm (`infra`) | Started J5 (Authentication & Roles): marked Phase 4 / J5 `[~]` in progress in `PROGRESS.md`; standing by for `@db-architect` auth trigger check and `@verifier` gate completion |
| 2026-12-31 | J5 swarm (`db-architect` + `scaffold` + `visuals` + `visual-qa` + `verifier` + `infra`) | Completed and verified J5 (Authentication & Roles): migration `20270101000004_auth_triggers.sql` (`handle_new_auth_user()` hard-coding `role = 'parent'`), `supabase/bootstrap-first-staff.sql`, Supabase browser/server/admin clients, Next.js 16 `src/proxy.ts` role & approval guard, rate-limited `/api/auth/student-login` & `/api/auth/staff-invite/accept`, `/auth/callback`, `/auth/signout`, split-screen `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/invite`, `/pending-approval`, and role-guarded `/student`, `/parent`, `/staff` shells. Passed `db:verify` 24/24, bundle leak scan (43/43 chunks clean), `format:check`, `lint`, `typecheck`, `build` (26/26), live route/API smoke tests, and visual QA 18/18 (live sign-in testing awaits owner Supabase setup) |
| 2026-12-31 | J7 swarm (`infra`) | Started J7 (Registration Flow) & final 5 Week 2 Nano Banana subjects: marked J7 `[~]` in progress in `PROGRESS.md` and drafted `docs/CODE_OF_CONDUCT.md` (awaiting owner review/approval) |
| 2026-12-31 | J7 swarm (`scaffold` + `visuals` + `illustrator` + `infra` + `visual-qa` + `verifier`) | Completed and verified J7 (6-step Registration Wizard `/register`, live `/api/registration/check-username`, rate-limited transactional `/api/registration/submit`, zero-password `localStorage` autosave, optional Google email, grade-recommendation advisory, rocket confirmation screen, draft `docs/CODE_OF_CONDUCT.md`) AND completed J3 100% (all 5 Week 2 Nano Banana transparent WebPs `< 200 KB`, 10/10 subjects wired across `registry.ts`, `seed.sql`, `seed-fallback.ts`, `/curriculum`, `/dev/styleguide`). Passed `db:verify` 24/24, `format:check`, `lint`, `typecheck`, `build` 29/29, live API/route smoke tests, and visual QA across 1280/768/375px |
| 2026-12-31 | J8 swarm (`infra`) | Started J8 (Staff Dashboard): marked Phase 5 / J8 `[~]` in progress in `PROGRESS.md`; standing by for `@verifier` gate completion before final update & J8 git checkpoint commit |
| 2027-01-01 | J8 swarm (`scaffold` + `visuals` + `marketing-pages` + `verifier` + `infra`) | Completed and verified J8 (Staff Dashboard): staff Zod schemas (`src/lib/validation/staff.ts`), server loader (`getStaffDashboardData()`), 14 staff-only CRUD actions (`src/lib/staff/actions.ts`), formula-safe CSV export (`/api/staff/registrations/export`), `StaffShell`, and all 10 `/staff/*` pages (Overview, Registrations, Schedule, Sessions, Teachers, Announcements, Messages, Staff, Settings, Feedback). Passed `db:verify` 24/24, `format:check`, `lint`, `typecheck`, `build` (39/39), route-guard 307 redirects, CSV export 200, and zero client leaks/PII logs/`any` |
| 2027-01-01 | J9/J10 swarm (`infra`) | Started Jobs 9 & 10 (Parent & Student Dashboards): marked J9 & J10 `[~]` in progress in `PROGRESS.md`; standing by for `@verifier` gate completion before final update & git checkpoint commit |
| 2027-01-01 | J9/J10 swarm (`scaffold` + `marketing-pages` + `visuals` + `visual-qa` + `verifier` + `infra`) | Completed and verified Jobs 9 & 10 (Parent Portal `/parent` & kid-first Student Mission Control `/student*`): ownership-checked parent actions & approved-only `get_parent_approved_child_links()` RPC, `get_approved_student_sessions()` RPC, preview-only `resolveSimulatedNow()` time-travel engine, 5-state Today Card (`18px` text, `60px` gold `JOIN CLASS NOW`, `64px` mobile tab bar), Mission Map, Badges/XP ladder, Recordings, and Feedback Survey. Passed `db:verify` 24/24, `format:check`, `lint`, `typecheck`, `build` (42/42), bare `307` / preview `200` checks, and visual QA 13/13 across 1280/768/375px |
| 2027-01-01 | J11/J12 swarm (`infra`) | Started Jobs 11 & 12 (Homework System + Attendance, Badges, XP & Certificate PDF): marked J11 & J12 `[~]` in progress in `PROGRESS.md`; standing by for `@verifier` gate completion before final update & git checkpoint commit |
| 2027-01-01 | J11/J12 swarm (`scaffold` + `visuals` + `marketing-pages` + `visual-qa` + `verifier` + `infra`) | Completed and verified Jobs 11 & 12 (Homework System + Attendance, Badges, XP & Certificate PDF): Zod schemas, private `homework-uploads` signed-URL route (`/api/homework/upload-url`), interactive one-question-at-a-time student mission view (`/student/homework/[day]`), staff Assignments Builder & J/K split-view grading (`/staff/homework`), 10-day Attendance Grid w/ bulk Mark All Present (`/staff/attendance`), idempotent badge/XP engine & reduced-motion-safe confetti celebration, and landscape Certificate PDF (`/api/certificate/[studentId]`). Passed `db:verify` 24/24, `format:check`, `lint`, `typecheck`, `build` (46/46), live `.env.local` auth enforcement (`307` -> `/login`, `401` on API routes), preview PDF `200 application/pdf` (`9,528 bytes`, `%PDF-`), and visual QA 9/9 across 1280/768/375px |
| 2027-01-01 | J13–J15 swarm (`infra`) | Started J13–J15: created `docs/STAFF_GUIDE.md` and `docs/LAUNCH_CHECKLIST.md`, marked J13/J14/J15 `[~]` in progress in `PROGRESS.md`; standing by for `@verifier` final gate before marking `[x]` and committing checkpoint |
| 2027-01-01 | J13–J15 swarm (`db-architect` + `scaffold` + `infra` + `verifier`) | Completed and verified **J13 (Emails & Notifications)**, **J14 (Security Hardening & Polish)**, and **J15 (Launch & Handoff Docs)**: `20270101000005_email_log.sql` (`email_logs` staff-only RLS), 6 branded Resend templates (zero passwords, first name only), `sendCampEmail()`, `CRON_SECRET`-protected `/api/cron/camp-reminder` + `vercel.json`, `next.config.ts` security headers/CSP, `homework-manager.tsx` badge contrast fix, `.env.example` & DB types updates, `docs/STAFF_GUIDE.md`, and `docs/LAUNCH_CHECKLIST.md`. Passed `db:verify` 25/25, `format:check`, `lint`, `typecheck`, `build` (47/47), `71/71` static chunk leak scan, all 5 security headers on `/`, cron `401`, and all 10 public routes `200`. **All J1–J15 code complete!** |
| 2027-01-01 | QA fix & pivot swarm (`docs-sync` + peers) | Started QA fix pass (`QA_TEST_REPORT.md`) and owner-requested **Google Classroom-first scope pivot** (homework, assignments, quizzes, materials, feedback, and recordings live on Google Classroom; website = Attendance, Certificate of Completion, Google Classroom links + registration/login/admin; zero breaking DB drops). Updated `PLAN.md`, `DESIGN.md`, `README.md`, `docs/STAFF_GUIDE.md`, `docs/LAUNCH_CHECKLIST.md`, `supabase/seed.sql`, `src/lib/supabase/seed-fallback.ts`, and `PROGRESS.md`. Awaiting `@verifier` results to finalize `QA_TEST_REPORT.md`. |
| 2027-01-01 | QA fix & pivot swarm (`backend-auth` + `marketing-ui` + `registration` + `dashboards` + `docs-sync` + `verifier`) | Completed & verified **QA Fix Pass + Google Classroom-first scope pivot**: `format:check`, `lint`, `typecheck`, `db:verify` (25/25), and `build` (47/47) all exited `0`; live route checks & diff audits passed (0 `any`, 0 secrets, 0 PII logs, 0 breaking DB migrations). Finalized `QA_TEST_REPORT.md`: **16 `[FIXED]`** (`BUG-04`–`BUG-18`, `INFO-01`) and **3 `[OWNER ACTION]`** (`BUG-01`–`BUG-03`: remote Supabase migrations/seed not pushed -> `PGRST205`/`PGRST202`, `RESEND_API_KEY` unset). |

---

## Decision Log
| Date | Decision |
|---|---|
| 2026-12-31 | Stack: Next.js + Supabase + Vercel |
| 2026-12-31 | Parent registers children; students use username/password |
| 2026-12-31 | 3 divisions (Lower Elem, Upper Elem, Middle), ~25 each, 75 total; parent picks division with recommended grades |
| 2026-12-31 | Same subject daily for all divisions; separate session time + homework per division |
| 2026-12-31 | One Google Classroom per division (3 total) |
| 2026-12-31 | Homework on website + button to Google Classroom |
| 2026-12-31 | Free camp, donate placeholder; staff approve registrations |
| 2026-12-31 | Style: navy + gold + cyan "space explorer" |
| 2026-12-31 | Sessions 1–1.5 hr; no hands-on experiments |
| 2026-12-31 | Registration window ~Mar 1 – Jul 5, 2027 (editable) |
| 2026-12-31 | Google email optional; Meet links only for approved logged-in students; Code of Conduct at registration |
| 2026-12-31 | Sessions recorded; links on dashboard |
| 2026-12-31 | Run by high school students; camp email TBD |
| 2026-12-31 | Parents reset kid passwords; staff invite-only |
| 2026-12-31 | Added announcements + end-of-camp feedback survey |
| 2026-12-31 | `camp_year` in data model for possible future seasons; English only; AI writes placeholder content |
| 2026-12-31 | Brand & illustration artwork must be 100% Nano Banana generated (no custom SVG/3D stand-ins); 5 Week 2 subject illustrations deferred until Nano Banana quota resets |
| 2026-12-31 | Owner selected Logo Concept B (Mission Crest) with stylized "Ingenium Science Academy" wordmark (metallic white-to-gold Space Grotesk + cyan diamond-flanked Inter) |
| 2027-01-01 | Owner requested removing Resend completely; deleted `src/lib/email/`, `/api/cron/camp-reminder`, `vercel.json` cron, and `resend` dependency. Supabase Auth handles signup/password-reset emails; camp updates live in Google Classroom. |
| 2027-01-01 | **Google Classroom-first scope pivot (replaces prior decision #7):** All homework, assignments, quizzes, materials, feedback, and session recordings live exclusively on **Google Classroom**. The website handles **Attendance**, the **Certificate of Completion** (attendance-driven, default ≥ 8/10 sessions), and **Google Classroom** links (plus registration, login, and staff admin). Legacy DB tables (`assignments`, `submissions`, `badges_earned`) are retained without breaking drops. |

## Open Questions
- Lower Elementary grade range? (default K–2)
- Final subject list & who teaches what?
- Session times per division?
- Donation provider? Custom domain?
- Add a Privacy Policy page? (recommended)
- Camp contact email (team creating later)
- Will the camp run again next year?
