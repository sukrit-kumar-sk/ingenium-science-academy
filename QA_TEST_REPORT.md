# QA Test Report — Ingenium Science Academy

- **Date:** 2027-01-01
- **Target URL:** `http://localhost:3000` (existing `next dev` server, Next.js 16.5.3 Turbopack)
- **Environment observed:** `.env.local` has `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` configured (pointing to a remote `*.supabase.co` project). `RESEND_API_KEY` is empty/placeholder.
- **Mode:** Updated post-fix pass — **15 bugs `[FIXED]`, 1 info item `[FIXED]`, 3 items `[OWNER ACTION]`** (code-side diagnostics added; blocked on remote Supabase migrations/seed & Resend setup). See Section 6 for the full verification summary.
- **Viewports tested:** Desktop (`1280x800`), Tablet (`768x1024`), Mobile (`375x812`)
- **Host-observed origins during browser test:** `http://localhost:3000` (Google OAuth redirect to `https://*.supabase.co` was blocked by the browser sandbox, which is expected and confirms the OAuth redirect initiated).

---

## 1. Executive Summary

- **Overall Status:** **Code Fixes Complete & Verified — 3 Backend Items Awaiting Owner DB/Auth Setup (`[OWNER ACTION]`)**
- **Issues Logged:** **19 total** (**16 `[FIXED]`** including `INFO-01` · **3 `[OWNER ACTION]`**: `BUG-01`, `BUG-02`, `BUG-03`)
  - **Critical:** 2 (`BUG-01`, `BUG-02` — `[OWNER ACTION]`)
  - **High:** 4 (`BUG-03` `[OWNER ACTION]`; `BUG-04`, `BUG-05`, `BUG-06` `[FIXED]`)
  - **Medium:** 7 (`BUG-07`–`BUG-13` — all `[FIXED]`)
  - **Low / Informational:** 6 (`BUG-14`–`BUG-18`, `INFO-01` — all `[FIXED]`)
- **Product Scope Pivot Applied (2027-01-01):** All homework, assignments, quizzes, materials, feedback, and session recordings live on **Google Classroom**; the website handles **Attendance**, the **Certificate of Completion**, and **Google Classroom** links (plus registration/login/admin). Zero breaking DB table drops were made.
- **Verification Gate (`@verifier`):** `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run db:verify` (25/25), and `npm run build` (47/47) all **PASSED** (`exit 0`).

> **Confirmed Root-Cause Diagnosis (`@backend-auth`, 2027-01-01 — BUG-01, BUG-02, BUG-03):**
> Connectivity and credentials in `.env.local` **work** (`auth.admin.listUsers` returned `{ ok: true, returnedUsersCount: 0 }`; PostgREST OpenAPI `/` returned HTTP `200`). However, **Supabase migrations have not been pushed to the remote project**: PostgREST OpenAPI exposes ONLY `["/", "/rpc/rls_auto_enable"]`. All 8 queried tables (`settings`, `divisions`, `students`, `contact_messages`, `profiles`, `staff_invites`, `consents`, `emergency_contacts`) return HTTP `404` / **`PGRST205`**, and RPC `division_seats_left(p_division_id)` returns HTTP `404` / **`PGRST202`**. `RESEND_API_KEY` is also unset. PII-free error-code logging has been added to all affected endpoints/actions, and `/register?preview=1` now degrades gracefully in preview mode. **Owner Action:** Push `supabase/migrations/*.sql`, run `supabase/seed.sql`, and configure Auth/email settings (`RESEND_API_KEY`).

---

## 2. Bug Summary Table

| ID | Status | Severity | Area | Summary |
|---|---|---|---|---|
| BUG-01 | `[OWNER ACTION]` | Critical | Auth (`/signup`) | Parent signup fails for valid input; 0 Auth users & migrations not pushed (`PGRST205`/`PGRST202`). PII-free error-code logging added to `parentSignUpAction` |
| BUG-02 | `[OWNER ACTION]` | Critical | Registration (`/register?preview=1`) | `/api/registration/check-username` & `/submit` hit remote Supabase missing tables/RPC (`PGRST205`/`PGRST202`). PII-free logging + graceful preview-mode handling added |
| BUG-03 | `[OWNER ACTION]` | High | Contact (`/contact`) | `POST /api/contact` hits missing `contact_messages` table (`PGRST205`) & `RESEND_API_KEY` unset. PII-free error-code logging added |
| BUG-04 | `[FIXED]` | High | Security (`/dev/styleguide`) | Calls `notFound()` in production and requires authenticated `staff` role inside `<Suspense>` in dev (verified streamed 404, zero internals exposed) |
| BUG-05 | `[FIXED]` | High | Security (`/login?tab=parent`) | Added sliding-window rate limiting to `parentSignInAction` (5/15m per IP+hashed email, 20/15m per IP) |
| BUG-06 | `[FIXED]` | High | SSR / Console | Wrapped dynamic server reads inside `<Suspense>` on `/`, `/about`, `/curriculum`, `/faq`, `/contact`, `/donate`, `/register`, and `/not-found` footer |
| BUG-07 | `[FIXED]` | Medium | Homepage (`/`) | Replaced deprecated `priority` with `preload`, added non-empty `src` guards, eager parallax loading; live `/` HTML verified zero `src=""` `<img>` tags |
| BUG-08 | `[FIXED]` | Medium | Registration (Step 3) | Added `findRecommendedDivisionId(grade, divisions)` to auto-select matching division with `Recommended` badge unless manually overridden |
| BUG-09 | `[FIXED]` | Medium | Content / Consistency | Consistent `NotFoundFooter`, unified `parseTeacherName`/`TeacherPlaceholderBadge`, Step 5 `"Pending Final Review"` badge (DB-driven `hello@ingeniumscience.example` awaits owner swap pre-launch) |
| BUG-10 | `[FIXED]` | Medium | Auth (`/auth/invite`) | Server-side SHA-256 token check inside `<Suspense>` before rendering form; `?token=invalid-qa-token` verified rendering invalid-link UI with zero form inputs |
| BUG-11 | `[FIXED]` | Medium | Registration (Autosave) | Persists `step`, `highestStep`, and `divisionManuallySelected` in `localStorage` (still excluding all passwords); adds password re-entry notice + `Clear draft & start over` |
| BUG-12 | `[FIXED]` | Medium | Copy (`/curriculum`) | Replaced hardcoded bottom `"Reserve Your Seat"` with `<RegistrationCtaBanner variant="band" />` matching hero registration window state |
| BUG-13 | `[FIXED]` | Medium | Registration (Step 2 UX) | Blocks Continue/Next on `checking`/`taken`/`invalid`/`error`, adds stale-response guard + **Retry check** button + graceful `?preview=1` fallback |
| BUG-14 | `[FIXED]` | Low | Visual (Navbar) | Strengthened scrolled navbar to `bg-space-950/95`, `backdrop-blur-2xl`, `border-white/12`, stronger shadow |
| BUG-15 | `[FIXED]` | Low | Layout (`/curriculum`, `/faq`) | Full-width 3-column `whitespace-nowrap` division switcher on `/curriculum`; single-row category tabs + separate count row on `/faq` |
| BUG-16 | `[FIXED]` | Low | Auth UX (`/login`) | `login-tabs.tsx` auto-selects `"parent"` tab when `next` starts with `/staff` or `/parent` unless explicit `?tab=student` |
| BUG-17 | `[FIXED]` | Low | Console / Accessibility | `'unsafe-eval'` strictly gated to `NODE_ENV === "development"` (excluded in prod CSP); footer/inline/navbar links given `min-h-[32px]`/`36px` tap padding |
| BUG-18 | `[FIXED]` | Low | Dev Server Logs | Added `data-scroll-behavior="smooth"` to `<html>`; `atom-hero-scene.tsx` uses `delta` accumulator (remaining `THREE.Clock` warning originates in `@react-three/fiber` internals) |
| INFO-01 | `[FIXED]` | Info | Timezone (`/curriculum`) | Clarified copy on `/curriculum` and `/faq` that times show in ET and local time appears automatically when outside ET |

---

## 3. Detailed Findings

### Critical

#### [BUG-01] Parent Signup Fails for Valid Input
- **Severity:** Critical
- **Route:** `http://localhost:3000/signup`
- **Category:** Authentication / Backend
- **Steps to Reproduce:**
  1. Open `http://localhost:3000/signup`.
  2. Fill `Full Name`: `QA Tester`, `Email`: `qa.tester.2027@example.com`, `Password`: `TestPassword123!`, `Confirm Password`: `TestPassword123!`.
  3. Click **Create Parent Account**.
- **Expected:** Account is created and user sees the email verification confirmation state.
- **Actual:** Error banner displays: `"We couldn't create that account right now. If you already registered with this email, try signing in or resetting your password."`
- **Follow-up Check:** Attempting to sign in at `/login?tab=parent` with `qa.tester.2027@example.com` / `TestPassword123!` returned `"That email or password doesn't match..."`, confirming no account was created (or Supabase rejected `example.com` / returned an auth error swallowed by `parentSignUpAction`).
- **Network:** `POST http://localhost:3000/signup` returned HTTP `200` with a Server Action failure payload.

#### [BUG-02] Registration Username Check & Submit Endpoints Return HTTP 500
- **Severity:** Critical
- **Routes:** `GET /api/registration/check-username?username=qa_astro_27`, `POST /api/registration/submit` (tested via `http://localhost:3000/register?preview=1`)
- **Category:** Registration / Backend / HTTP 500
- **Steps to Reproduce:**
  1. Navigate to `http://localhost:3000/register?preview=1`.
  2. Complete Step 1 and enter child info with username `qa_astro_27` on Step 2.
  3. Proceed through Steps 3–6 and click **Submit Registration**.
- **Expected:** Username availability check returns HTTP `200`, and preview submission either succeeds in preview mode or cleanly explains why live submission is disabled.
- **Actual:**
  - `GET /api/registration/check-username?username=qa_astro_27` → **HTTP 500**: `{"available":false,"valid":true,"error":"We couldn't check username availability right now. Please try again."}`
  - `POST /api/registration/submit` → **HTTP 500**: `{"ok":false,"error":"We couldn't verify student usernames right now. Please try again shortly."}`
- **Code Context:** In `src/app/api/registration/check-username/route.ts`, `createAdminSupabaseClient()` returns a real client because `.env.local` is configured, so the preview fallback branch is skipped and the Supabase `students` query returns an `error` object (likely unapplied schema/table or key/RLS issue), which returns a generic 500 without logging the error code.

---

### High

#### [BUG-03] Contact Form Submission Fails with HTTP 500
- **Severity:** High
- **Route:** `http://localhost:3000/contact` (`POST /api/contact`)
- **Category:** Public Form / Backend / HTTP 500
- **Steps to Reproduce:**
  1. Open `http://localhost:3000/contact`.
  2. Enter valid Name (`QA Tester`), Email (`qa.tester.2027@example.com`), Subject (`QA Test Inquiry`), and Message (> 10 chars).
  3. Click **Send Message**.
- **Expected:** Message is saved to `contact_messages` (HTTP `201`) and confirmation UI renders.
- **Actual:** **HTTP 500 Internal Server Error**: `{"ok":false,"error":"We could not save your message right now. Please try again shortly."}`
- **Code Context:** `src/app/api/contact/route.ts` inserts into `contact_messages` using `createPublicSupabaseClient()` (when `.env.local` is set); the Supabase insert error is converted to a generic 500. Also note `RESEND_API_KEY` is currently empty/placeholder in `.env.local`.

#### [BUG-04] Internal Dev Styleguide Publicly Accessible Without Auth
- **Severity:** High
- **Route:** `http://localhost:3000/dev/styleguide`
- **Category:** Security / Launch Readiness
- **Steps to Reproduce:**
  1. Open `http://localhost:3000/dev/styleguide` without logging in.
- **Expected:** Disabled (404) or gated behind staff authentication before launch.
- **Actual:** Returns **HTTP 200 OK**, displaying internal design tokens, component primitives, asset paths, and internal note: `"Internal Dev Route: /dev/styleguide is excluded from search engines and will be removed or protected before launch (J14)."`

#### [BUG-05] Parent/Staff Login Has No Rate Limiting
- **Severity:** High
- **Route:** `http://localhost:3000/login?tab=parent` (`parentSignInAction` in `src/lib/auth/actions.ts`)
- **Category:** Security / Authentication (Brute-force protection)
- **Steps to Reproduce:**
  1. Switch to **I'm a Parent or Staff** tab on `/login`.
  2. Submit `qa.tester.2027@example.com` with `WrongPass1!` 12 consecutive times rapidly.
- **Expected:** Rate limiting triggers after repeated failures (consistent with `/api/auth/student-login` and `/forgot-password`, both of which throttle on attempt 6).
- **Actual:** All 12 attempts returned `"That email or password doesn't match..."` with no rate-limit error or lockout.
- **Code Confirmation:** `parentSignInAction` in `src/lib/auth/actions.ts` does **not** invoke any rate-limit helper (unlike `requestPasswordResetAction`).

#### [BUG-06] Next.js Uncached Data Console Errors on Multiple Routes
- **Severity:** High
- **Routes:** `/about`, `/curriculum`, `/faq`, `/register`, `/register?preview=1`
- **Category:** Console Error / Next.js SSR (`cacheComponents: true`)
- **Steps to Reproduce:**
  1. Navigate to `/about`, `/curriculum`, `/faq`, or `/register`.
  2. Inspect browser console errors.
- **Expected:** Zero runtime/SSR console errors.
- **Actual:** Console logs Next.js uncached data errors (`fetch`/connection accessed outside a `<Suspense>` boundary) on those routes.

---

### Medium

#### [BUG-07] Homepage Decorative Background Images Render `src=""` & Abort
- **Severity:** Medium
- **Route:** `http://localhost:3000/`
- **Category:** Assets / Network
- **Actual:** Multiple decorative background `<img>` elements render with `src=""` and `srcset=""`, and 3 requests to `/_next/image` failed with `net::ERR_ABORTED` (`status: 0`):
  - `home-hero-backdrop.webp`
  - `bg-how-it-works.webp`
  - `bg-two-weeks.webp`
- **Workspace Check:** All files exist on disk under `public/images/scenes/` (note: earlier dev log timestamps `00:14–00:18` also showed 404s for 5 scene files before they were present). Investigate why decorative `<img>` tags render empty `src=""` / abort on load.

#### [BUG-08] Registration Step 3 Defaults to Lower Elementary for 3rd Grade
- **Severity:** Medium
- **Route:** `http://localhost:3000/register?preview=1` (Step 3)
- **Category:** Form Logic / UX
- **Steps to Reproduce:**
  1. Select **3rd Grade** for Child 1 on Step 2.
  2. Advance to Step 3.
- **Expected:** Division auto-defaults to **Upper Elementary (Grades 3–5)** (the recommended division).
- **Actual:** Defaults to **Lower Elementary (Grades K–2)** and immediately displays warning: `"Heads up: 3rd Grade is outside the recommended range (Grades K–2)."`

#### [BUG-09] Placeholder Copy, Draft Policy Badge & Inconsistent 404 Footer
- **Severity:** Medium
- **Routes:** `/`, `/about`, `/curriculum`, `/faq`, `/contact`, `/donate`, `/register?preview=1`, `/non-existent-page-qa`
- **Category:** Content / Launch Readiness / Consistency
- **Details:**
  - Public footer/FAQ/contact copy uses placeholder email `hello@ingeniumscience.example`.
  - The 404 page (`/non-existent-page-qa`) footer omits that email and shows `"Contact our team"` instead (inconsistent footer).
  - Instructor names on `/` and `/about` show `"(Placeholder)"` (`Maya Lin (Placeholder)`, `Jordan Patel (Placeholder)`, `Alex Rivera (Placeholder)`, `Samira Brooks (Placeholder)`), whereas `/curriculum` omits `"(Placeholder)"`.
  - Step 5 of `/register?preview=1` displays a `"Draft Policy"` badge on the Code of Conduct.

#### [BUG-10] `/auth/invite` Accepts Invalid Token Until Form Submission
- **Severity:** Medium
- **Route:** `http://localhost:3000/auth/invite?token=invalid-qa-token`
- **Category:** Auth / UX
- **Steps to Reproduce:**
  1. Visit `/auth/invite?token=invalid-qa-token`.
  2. Observe the page renders the full form (`Your Full Name`, `Set Staff Password`, `Confirm Password`).
  3. Fill and click **Accept Invite & Join Staff**.
- **Expected:** Token validity should ideally be checked upfront so users don't fill out the form for an expired/invalid link.
- **Actual:** Only on submit does it return HTTP `400` (`"This staff invite link is invalid, already used, or expired..."`). (Missing token with no `?token=` query param is already caught upfront.)

#### [BUG-11] Reloading `/register?preview=1` Resets Active Wizard Step to Step 1
- **Severity:** Medium
- **Route:** `http://localhost:3000/register?preview=1`
- **Category:** Autosave / UX
- **Steps to Reproduce:**
  1. Complete Steps 1–5 and land on Step 6 (Review).
  2. Reload the page.
- **Expected:** Restore the user's current step (or offer to resume at the furthest completed step) alongside saved fields.
- **Actual:** Non-password fields across Steps 1–5 are restored properly (and passwords are properly excluded from `localStorage`), but the wizard resets to Step 1 on reload.

#### [BUG-12] Conflicting Registration CTAs on `/curriculum`
- **Severity:** Medium
- **Route:** `http://localhost:3000/curriculum`
- **Category:** Copy / Consistency
- **Actual:** While registration is closed until March 1, 2027, the hero CTA reads `"Registration Opens Soon"`, but the bottom CTA banner reads `"Reserve Your Seat"`.

#### [BUG-13] Registration Step 2 Allows Advancing Despite Username Check HTTP 500
- **Severity:** Medium
- **Route:** `http://localhost:3000/register?preview=1` (Step 2)
- **Category:** Form Validation / UX
- **Actual:** Even though `GET /api/registration/check-username?username=qa_astro_27` returned HTTP `500` (`available: false`), the UI allowed clicking **Continue to Step 3**, deferring the failure until final submission on Step 6.

---

### Low / Informational

#### [BUG-14] Sticky Navbar Background Too Transparent on Scroll
- **Severity:** Low
- **Route:** `/about` (shared navbar)
- **Category:** Visual / Contrast
- **Actual:** When scrolled, headings and body text show visibly behind the translucent navbar, reducing logo and link legibility.

#### [BUG-15] Minor Button / Tab Wrapping on Desktop
- **Severity:** Low
- **Routes:** `/curriculum`, `/faq`
- **Category:** Layout (`1280px–1354px`)
- **Actual:** On `/curriculum`, **Middle School (Grades 6–8)** wraps onto a second row. On `/faq`, the 5 category tabs and `"Showing 14 of 14 questions"` wrap across lines.

#### [BUG-16] Protected Route Redirects Default to Student Login Tab
- **Severity:** Low
- **Routes:** `/login?next=%2Fstaff`, `/login?next=%2Fparent`
- **Category:** Auth UX
- **Actual:** Redirecting unauthenticated visitors from `/staff*` or `/parent` opens `/login` on the **I'm a Student** tab instead of automatically activating **I'm a Parent or Staff**.

#### [BUG-17] Dev-Mode CSP `eval()` Error & Small Link Target Heights
- **Severity:** Low
- **Routes:** All pages
- **Category:** Console / Accessibility
- **Details:**
  - Every page logs a Next.js dev-mode error: `"eval() is not supported in this environment..."` because the CSP excludes `unsafe-eval` (message notes React never uses `eval()` in production).
  - Footer/inline links (`Home`, `About`, `Curriculum`, `FAQ`, email, `/signup` `"Sign in"`) measure `17px–24px` tall. Primary buttons and student controls are appropriately sized.

#### [BUG-18] Warnings in `.next/dev/logs/next-development.log`
- **Severity:** Low
- **Category:** Deprecation / Framework Warnings
- **Details:**
  - `THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.` (3D hero on `/`).
  - `Detected scroll-behavior: smooth on the <html> element. To disable smooth scrolling during route transitions, add data-scroll-behavior="smooth" to your <html> element.`
  - Earlier dev log entries (`00:14–00:18`) recorded 404s for 5 scene WebPs before those files appeared on disk.

#### [INFO-01] `/curriculum` Local Time Zone Display Behavior
- **Severity:** Info (Copy Clarification)
- **Route:** `/curriculum`
- **Details:** Copy states `"Pick your division to preview live session times in US Eastern and your local time zone."`, and during QA only ET (`9:30–10:30 AM ET`, `11:00 AM–12:00 PM ET`, `1:00–2:30 PM ET`) was displayed. Code inspection of `src/lib/time/session-time-range.tsx` confirms this is **intentional**: local time is appended only when the viewer's timezone offset differs from US Eastern (the test host runs in `-05:00` EST). Consider verifying with a non-ET timezone override (e.g., `America/Los_Angeles`) and optionally noting `"shown in ET"` when offsets match.

---

## 4. Flows That Passed Cleanly

1. **Homepage (`/`)**: HTTP 200; starfield + 3D hero atom (`461x461` WebGL canvas) rendered and responded to click; live countdown ticked accurately toward July 12, 2027 (`191d 13h 43m`); Week 1/Week 2 split, 10 subject cards, seats remaining (`25 of 25 open` per division), team strip, FAQ teaser, and donate banner all rendered.
2. **"Which Scientist Are You?" Mini-Quiz (`/`)**: Completed Q1–Q5 end-to-end, showed result card, and **Retake Quiz** reset cleanly to Q1.
3. **`/about`**: HTTP 200 with observatory hero image, mission, values, and teacher cards.
4. **`/curriculum`**: Division switcher updated times across all 3 divisions, **Flip all cards** toggled all 10 cards, individual card flips worked, and all 10 subject images loaded.
5. **`/faq`**: All 14 questions loaded; accordion expand/collapse, category tabs (`Tech Requirements` → `3 of 14`), search (`"Google"` → `4 of 14`), empty state (`"zzzznonexistentqa"` → `0 of 14`), and **Reset filters** all worked.
6. **`/donate`**: HTTP 200; disabled `"Donations Coming Soon"` button, working `/contact` and `/register` links, and 3 impact cards rendered.
7. **404 Page (`/non-existent-page-qa`)**: HTTP 404 with custom astronaut UI and recovery links.
8. **SEO & PWA Files**: `/sitemap.xml`, `/robots.txt` (disallows `/student`, `/parent`, `/staff`, `/dev`, `/api`), `/manifest.webmanifest`, `/icon-192.png`, and `/icon-512.png` all returned HTTP 200 with valid contents.
9. **`/contact` Client Validation**: Empty submit, invalid email, and `<10`-char message showed inline validation without firing premature API calls.
10. **`/login` Tabs & Query Params**: Default tab = Student; `?tab=parent`, `?notice=setup-required`, `?notice=session-expired`, and `?error=auth-callback-failed` all rendered expected UI.
11. **`/login` Student Auth & Rate Limit**: Empty input, invalid username chars, short password validation, password show/hide toggle, HTTP `401` on nonexistent account (`qa_nonexistent_27`), and HTTP `429` rate limit on attempt 6 all worked.
12. **`/login` Staff Google OAuth Initiation**: Clicking **Continue with Google (Staff)** initiated a valid Supabase PKCE OAuth redirect to `https://<ref>.supabase.co/auth/v1/authorize?provider=google&redirect_to=http://localhost:3000/auth/callback?next=/staff`.
13. **`/signup` Client Validation & Toggles**: Empty submit, invalid email, `<8` chars, missing number, missing letter, mismatched confirm password, and both show/hide toggles worked.
14. **`/forgot-password` & Rate Limit**: Validation, neutral anti-enumeration `"Check your inbox"` state, and rate limiting on attempt 6 all worked.
15. **`/reset-password` Without Session**: Validation worked; valid password cleanly rejected with `"Your password reset link has expired. Please request a fresh reset link."`
16. **`/auth/invite` (Missing Token) & `/auth/callback`**: Missing token showed `"Invite link missing or expired"`; `/auth/callback` (no code and `?code=badcode`) redirected cleanly to `/login?error=auth-callback-failed`.
17. **Registration Window (`/register`)**: Correctly displayed closed window (`"Registration opens Mar 1, 2027"`, `58d` countdown) with preview link (`/register?preview=1`).
18. **Registration Wizard Client Logic (`/register?preview=1`)**: Step 1–5 validation, adding/removing Child 2 without losing Child 1, optional Google email validation, consent checkboxes, Step 6 review summary, and **autosave excluding passwords** across reload all worked.
19. **Protected Route Guards (19 routes + 3 `?preview=1` checks)**: `/student`, `/student/homework`, `/student/homework/1`, `/student/badges`, `/student/recordings`, `/parent`, `/pending-approval`, `/staff`, `/staff/registrations`, `/staff/schedule`, `/staff/sessions`, `/staff/teachers`, `/staff/homework`, `/staff/attendance`, `/staff/announcements`, `/staff/messages`, `/staff/staff`, `/staff/settings`, `/staff/feedback`, plus `/student?preview=1`, `/parent?preview=1`, `/staff?preview=1` all redirected unauthenticated requests cleanly to `/login?next=...` with zero leaked data.
20. **API Route Guards**: Direct GET requests returned `/api/staff/registrations/export` (`401`), `/api/cron/camp-reminder` (`401`), `/api/certificate/test-id` (`401`), `/api/homework/upload-url` (`405`) with zero stack traces or leaked data.
21. **Responsive Viewports (`1280x800`, `768x1024`, `375x812`)**: Zero horizontal overflow on `/`, `/curriculum`, `/login`, `/signup`, `/register` (`/register?preview=1`), and `/contact`; mobile hamburger menu opened and showed all links and CTAs cleanly.

---

## 5. Blocked / Untested End-to-End Areas

1. **Authenticated Dashboards (`/student/*`, `/parent`, `/staff/*`, `/pending-approval`)**: Blocked because `/signup` failed (BUG-01), `/api/registration/submit` returned HTTP 500 (BUG-02), and no verified test credentials exist yet.
2. **Email Delivery & Verification / Password-Reset Token Flows**: `RESEND_API_KEY` is unset in `.env.local`, and no test email inbox is available to click live confirmation or recovery links.
3. **Live (Non-Preview) Registration Submission**: Registration window is closed until March 1, 2027.
4. **Full Google OAuth Completion**: External redirect to `*.supabase.co` was blocked in the browser test sandbox (redirect initiation itself was verified).
5. **Non-ET Local Time Display**: Not re-tested with a spoofed timezone outside US Eastern (e.g., `America/Los_Angeles`).

---

## 6. Fix & Verification Summary (2027-01-01)

- **Quality Gates (`@verifier`, all `exit 0`):**
  - `npm run format:check` — **PASS**
  - `npm run lint` — **PASS**
  - `npm run typecheck` — **PASS**
  - `npm run db:verify` — **PASS** (25/25 checks)
  - `npm run build` — **PASS** (47/47 routes generated)
- **Diff & Security Audit:**
  - `any` types added: **0** · Secrets added/printed: **0** · Breaking DB migrations: **0** (`supabase/` only updated `seed.sql` copy + idempotent welcome announcement)
  - PII logging: **0** (error logging emits only `code`/`status`/`name`/`step` + email/URL-scrubbed message capped at 200 chars)
  - Production CSP: `'unsafe-eval'` strictly excluded outside `NODE_ENV === "development"`
- **Live Route Verification (`http://localhost:3000`):**
  - `/`, `/about`, `/curriculum`, `/faq`, `/contact`, `/donate`, `/register`, `/register?preview=1`, `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/invite?token=invalid-qa-token`: all HTTP `200`
  - `/auth/invite?token=invalid-qa-token`: renders invalid-link notice with zero form inputs
  - `/dev/styleguide`: streamed 404 (`NEXT_HTTP_ERROR_FALLBACK`, zero internal tokens exposed; synchronous `notFound()` in production)
  - `/does-not-exist-qa`: HTTP `404` with shared `Footer`
  - `/student/homework`, `/staff/homework`, `/student/recordings`: HTTP `307` → `/login?next=...` (code verified to render friendly Google Classroom handoff cards)
  - `/login?next=%2Fstaff%2Fhomework`: HTTP `200`, defaults to `"parent"` tab for `/staff` & `/parent` redirects
  - Live `/` HTML: zero `src=""` `<img>` tags and `data-scroll-behavior="smooth"` confirmed on `<html>`
- **Google Classroom-First Scope Check:** Consistent across marketing pages, registration, Student/Parent/Staff dashboards, email templates, seed data, and docs. *(Non-blocking follow-up copy notes from `@verifier`: `src/app/student/badges/page.tsx:32` `"Loading science badges"` and `src/app/staff/settings/page.tsx:23` `"XP rules"`.)*
- **Remaining Owner Actions (`docs/LAUNCH_CHECKLIST.md`):**
  1. Push `supabase/migrations/*.sql` + run `supabase/seed.sql` on the remote Supabase project (resolves `PGRST205`/`PGRST202` for `BUG-01`, `BUG-02`, `BUG-03`).
  2. Configure Supabase Auth URL/email provider settings and set `RESEND_API_KEY` + `RESEND_FROM_EMAIL` + `CRON_SECRET`.
  3. Replace placeholder contact email, teacher bios/headshots, Google Classroom links/codes, and Meet links before opening registration, and approve `docs/CODE_OF_CONDUCT.md`.
  4. Re-run authenticated end-to-end QA across `/signup`, `/register`, `/parent`, `/student/*`, `/staff/*`, Attendance, and Certificate PDF once Supabase & Resend are configured.

---

## 7. Round 2 QA, Security & User-Reported Bugs (2027-01-01)

- **Round 1 Re-Test:** `BUG-05`–`BUG-18` and `INFO-01` **VERIFIED FIXED**; `BUG-04` partially fixed (see `NEW-01`); `BUG-01`–`BUG-03` still `[OWNER ACTION]` (remote Supabase migrations not pushed yet).
- **Google Classroom-First Copy Audit:** **PASS** (0 leftover on-site homework/quiz/badge/recording claims on tested public & registration pages).
- **Security Probes:** Open redirects, XSS/injection, path traversal, `?preview=1` dashboard/PDF bypasses, HTML secret/PII scan, and security headers all **PASS**.

### New Findings Logged

| ID | Severity | Area | Status | Summary |
|---|---|---|---|---|
| **NEW-01** | Low | `/dev/styleguide` | `[OPEN]` | Renders `"Error 404 · Off Course"` UI with zero leaked design tokens, **but** returns HTTP `200` and `<title>` `"Design System Style Guide (Internal) \| Ingenium Science Academy"` because `notFound()` runs inside `<Suspense>`. |
| **NEW-02** | Low | `/auth/invite` | `[OPEN]` | Invalid/XSS `?token=` safely blocks the form with zero XSS, **but** logs 2 console errors in dev (token lookup error + Next.js `new Date()` outside cached/Suspense scope). |
| **NEW-03** | Info | `/login?tab=parent` | `[INFO]` | Rate limiting throttles attempt 6 per email; switching to a second email stays under the secondary `20/15m` per-IP cap. |
| **NEW-04** | Low / Info | Headers (`next.config.ts`) | `[OPEN]` | `x-powered-by: Next.js` header is exposed (recommend `poweredByHeader: false`). |
| **NEW-05** | Medium | CSS / Layout (`/register?preview=1` Step 2) | `[OPEN]` | **User-reported screenshot:** Registration Step 2 card container (`Student Website Login`, `+ Add Another Child`, `Back`, `Continue to Step 3`) is misaligned / shifted left instead of centered in the viewport, leaving a wide empty starfield gap on the right side (also verify `Student Website Login` inner panel & form layout containment). |
