# Ingenium Science Academy — Website Plan

> Virtual science summer camp · **Mon July 12 – Fri July 23, 2027** · 10 weekdays · ~75 students in 3 divisions · 4 staff
> Status: **Code-complete (J1–J15) — Google Classroom-first scope updated 2027-01-01.** See `PROGRESS.md` for live status, `agents.md` for build rules.

---

## 1. Goal

A polished, professional, somewhat interactive website where:
1. **Parents** register their children (with consent), manage their info, view attendance, and download the certificate.
2. **Staff** approve registrations, manage subjects/schedule & Google Classroom links, and take attendance.
3. **Students** log in, see today's subject, click straight into their **Google Classroom / Google Meet**, track their **attendance**, and earn their **Certificate of Completion**.

> **Product Scope Pivot (2027-01-01 — Google Classroom-first):**
> Everything for classwork — **homework, assignments, quizzes, materials, feedback, and session recordings** — lives on **Google Classroom**. The website itself focuses strictly on **Attendance**, the **Certificate of Completion**, and **Google Classroom** (plus registration, login, and staff admin). Existing DB tables (`assignments`, `submissions`, `badges_earned`) are retained without breaking schema drops.

Week 1 = **Discover** (the science itself). Week 2 = **Apply** (real-world applications).

---

## 2. Decisions Made (from interview)

| # | Topic | Decision |
|---|---|---|
| 1 | Tech stack | **Next.js (App Router, TypeScript) + Supabase** (Postgres, Auth, Storage) hosted free on **Vercel** |
| 2 | Sign-up | **Parent creates account**, registers 1+ children, gives consent. Parent creates each child's simple **username + password** |
| 3 | Data collected | Student: first/last name, grade, birth date, school, science interests, Google email (for Classroom invite). Parent: name, email, phone. Emergency contact name + phone. Photo/recording consent |
| 4 | Divisions | **Lower Elementary, Upper Elementary, Middle School** (~25 each). Parent **picks division** at registration, with *recommended* grade ranges shown (staff-editable; defaults: Lower K–2, Upper 3–5, Middle 6–8) |
| 5 | Daily structure | **Same subject each day for all divisions**, but each division has its **own live session time slot** and **its own homework version** |
| 6 | Google Classroom | **One Classroom per division (3 total)**; each day/subject is a Topic. Dashboard shows a big **Join Class** button (Classroom + Meet link for that division & day) |
| 7 | Homework & classwork | **All on Google Classroom (updated 2027-01-01):** homework, assignments, quizzes, materials, feedback, and recordings live exclusively on **Google Classroom**. The website handles **Attendance**, the **Certificate of Completion**, and **Google Classroom** links (plus registration/login/admin). Legacy DB tables remain intact (no breaking drops). |
| 8 | Roles | **Student, Parent, Staff.** All 4 staff have equal admin power. Each subject has an "owner" teacher shown publicly |
| 9 | Cost | **Free**, with an optional **Donate** section (placeholder for now — provider decided later) |
| 10 | Capacity | **75 total (~25 per division)**, then waitlist. Configurable by staff |
| 11 | Approval | **Staff approve every registration** before student accounts activate |
| 12 | Attendance | **Staff mark attendance** per session (checkbox list per division). Attendance drives **Certificate of Completion** eligibility (default ≥ 8/10 sessions) |
| 13 | Subjects | Placeholders for now; **fully editable in Staff dashboard** (nothing hard-coded) |
| 14 | Emails | Supabase Auth built-in emails (signup verification & password reset); camp updates & reminders sent via Google Classroom (Resend removed) |
| 15 | Domain | Free `*.vercel.app` URL for now; custom domain later (no code changes needed) |
| 16 | Time zone | Stored in **US Eastern**, auto-shown in the viewer's local time too |
| 17 | Style | **"Modern lab / space explorer"** — deep navy, **gold** + electric cyan accents, glowing gradients, star/particle background |
| 18 | Logo | Generated with Nano Banana (Gemini image gen) → cleaned into SVG. Atom/lightbulb mark + wordmark, blue & gold |
| 19 | Session length | Usually **1 hour**, sometimes **1.5 hours** — length set per session by staff. Each day card shows a short agenda |
| 20 | Experiments | **No hands-on experiments** — no supply lists or kits |
| 21 | Registration window | Opens **Jan 1, 2027 (open now)**, closes **July 5, 2027** or when full (staff-editable). Homepage shows "Registration opens in…" / "Closes in…" |
| 22 | Google accounts | Student Google email is **optional**. Kids without one join via the division's Classroom code on a parent's account; Join button also links straight to Meet as fallback |
| 23 | Online safety | Meet/Classroom links **only visible to logged-in, approved students**. Staff use Meet host controls. Parents agree to a **Camp Code of Conduct** at registration |
| 24 | Recordings | Sessions recorded and posted directly in **Google Classroom** (only kids with recording consent appear on camera). Website links straight to Google Classroom rather than hosting recordings |
| 25 | Who runs it | **Founded and taught by high school students passionate about science** (shown on About page) |
| 26 | Contact email | Dedicated camp email to be created later (placeholder in settings) |
| 27 | Password reset | Parent resets child's password from Parent dashboard; staff can too |
| 28 | Staff accounts | **Invite-only**: first staff set up manually, they invite the other 3 by email. Staff log in with email + password (or Google) |
| 29 | Announcements | Staff post banners shown on student & parent dashboards; optional email to parents |
| 30 | Feedback | Optional end-of-camp survey for parents & students on the site (testimonials for next year) |
| 31 | Future years | Undecided — data model includes a `camp_year` so a future season is easy, but no "new year" UI is built now |
| 32 | Content | AI writes placeholder text (bios, descriptions, FAQ); owner replaces with real names/photos later. **English only** |

---

## 3. Sitemap

```mermaid
flowchart TD
    Home["Home /"] --> About["About & Team /about"]
    Home --> Curr["Curriculum /curriculum"]
    Home --> Reg["Register /register"]
    Home --> FAQ["FAQ /faq"]
    Home --> Contact["Contact /contact"]
    Home --> Donate["Donate /donate (placeholder)"]
    Home --> Login["Login /login"]
    Login --> SD["Student Dashboard /student"]
    Login --> PD["Parent Dashboard /parent"]
    Login --> STF["Staff Dashboard /staff"]
    SD --> Att["Attendance /student/attendance"]
    SD --> Cert["Certificate /student/badges"]
    STF --> S1["Registrations"]
    STF --> S2["Subjects & Schedule"]
    STF --> S3["Sessions & Classroom Links"]
    STF --> S4["Attendance"]
    STF --> S5["Settings (dates, capacity, divisions, links)"]
```

---

## 4. Pages in Detail

### Public pages
| Page | Contents & interactivity |
|---|---|
| **Home** | Full-screen hero with **interactive 3D/particle atom** that reacts to the mouse; tagline; **countdown to July 12**; "Register Now" CTA with seats-remaining per division; Week 1 Discover / Week 2 Apply split; subject preview cards; meet-the-team strip; **"Which Scientist Are You?" mini quiz**; FAQ teaser; donate banner; footer |
| **About & Team** | Mission, "founded and taught by high school students", how the camp works (virtual, Google Classroom/Meet), 4 teacher profile cards (photo, bio, subjects they teach) with hover tilt |
| **Curriculum** | **Interactive 10-day timeline**: Week 1 "Discover" → Week 2 "Apply". Click a day to **flip a card**: subject, teacher, what you'll learn, real-world application, division session times (shown in ET + your local time) |
| **Register** | Only open during the registration window. Multi-step wizard with progress bar: (1) Parent account → (2) Add child(ren) (Google email optional) → (3) Pick division (recommended grades shown, live seats left) → (4) Emergency contact → (5) Consents (parental consent, photo/recording, Code of Conduct) → (6) Review & submit. Autosaves between steps |
| **FAQ** | Animated accordion, grouped (General, Tech requirements, Safety & Privacy, Schedule) |
| **Contact** | Form → stored in DB + emailed to staff |
| **Donate** | Placeholder section ("Support young scientists — coming soon") ready to plug in PayPal/Stripe/etc. |

### Student dashboard (kid-friendly, big buttons)
- Greeting + **"Next session starts in…"** countdown
- **Announcement banner** (if staff posted one)
- **Today card**: subject, teacher, time, short agenda → giant **Open Google Classroom** & **Join Class (Meet)** buttons
- **Friendly Google Classroom card**: *"Homework, quizzes, materials & recordings are all on Google Classroom!"* with direct link & join code (no on-site homework submission or quiz widgets)
- **Attendance summary**: sessions attended out of 10 + 10-day mini timeline (past days checkmarked)
- **Certificate of Completion** (PDF download) unlocks once attendance requirement is met (default ≥ 8/10 sessions)
- Legacy routes (`/student/homework`, `/student/homework/[day]`, `/student/recordings`) stay alive as friendly "Moved to Google Classroom" redirect/info cards (no 404s)

### Parent dashboard
- Registration status per child (Pending / Approved / Waitlist)
- Announcement banner
- **Google Classroom** card (direct link + join code) + note that all homework, quizzes, materials, feedback, and recordings live on Google Classroom
- Edit child & contact info, **reset child password**
- End-of-camp feedback survey
- View child's **attendance** (sessions attended out of 10)
- Download **Certificate of Completion** (PDF)

### Staff dashboard
- **Registrations**: table with filters (division, status), approve/waitlist/reject, export CSV (for adding students to Google Classroom)
- **Subjects & Schedule**: add/edit/reorder days, subject, week (Discover/Apply), owner teacher, description, real-world application, image
- **Sessions & Classroom Links**: per day × division → start/end time, Meet link, Google Classroom link (materials & recordings posted directly in Classroom)
- **Attendance**: quick checkbox grid per session (drives Certificate of Completion eligibility)
- **Settings**: camp dates, capacity per division, division names & recommended grades, Classroom links/codes, certificate min attendance
- **Messages**: contact-form inbox
- **Announcements**: post/remove banners (optional parent email)
- **Staff**: invite other staff by email
- **Feedback**: view survey responses
- Legacy `/staff/homework` stays alive as a friendly "Assignments Are on Google Classroom" handoff page (no 404s)

---

## 5. User Flows

```mermaid
sequenceDiagram
    participant P as Parent
    participant W as Website
    participant S as Staff
    participant C as Google Classroom
    participant K as Student
    P->>W: Register (parent acct + child + consent)
    W->>P: Email "Registration received"
    S->>W: Review & approve
    W->>P: Email "Approved" + child login reminder
    S->>C: Invite student's Google email to their division's Classroom (from CSV export)
    K->>W: Log in with username/password
    W->>K: Dashboard: today's subject + Open Google Classroom / Join Class
    K->>C: Click → Classroom (homework, quizzes, materials, feedback, recordings) & Meet
    S->>W: Mark attendance per session
    W->>K: Attendance updates → Certificate of Completion unlocks (≥ 8/10)
```

---

## 6. Technical Architecture

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | Pages + server logic in one project, great on Vercel |
| Styling | **Tailwind CSS** + **shadcn/ui** components | Fast, consistent, accessible, professional |
| Animation | **Framer Motion** (page/scroll/flip), **React Three Fiber** (3D atom hero) | Smooth interactive visuals |
| Backend | **Supabase**: Postgres DB, Auth, Storage (homework uploads, photos), Row Level Security | Free tier, secure by default |
| Forms | React Hook Form + Zod validation | Reliable multi-step registration |
| Email | Supabase Auth (built-in) | Sign-up verification & password reset (Resend removed) |
| PDF | `@react-pdf/renderer` | Certificates |
| Hosting | **Vercel** (free) | Auto-deploy from GitHub |
| Dates | `date-fns-tz` | ET ↔ local time |

**Student login without email:** kids sign in with **username + password**. Under the hood each student gets a private placeholder auth email (e.g. `username@students.ingenium.internal`) created only by the server — kids never see it.

### Data model (Supabase / Postgres)

```mermaid
erDiagram
    profiles ||--o{ students : "parent has"
    profiles { uuid id PK; text role; text full_name; text email; text phone }
    divisions ||--o{ students : contains
    divisions { int id PK; text name; text recommended_grades; int capacity }
    students { uuid id PK; uuid parent_id FK; uuid auth_user_id; text username; text first_name; text last_name; int grade; date birth_date; text school; text interests; text google_email; int division_id FK; text status; bool photo_consent }
    students ||--|| emergency_contacts : has
    emergency_contacts { uuid student_id FK; text name; text phone }
    staff_teachers ||--o{ subjects : owns
    staff_teachers { uuid id PK; text name; text bio; text photo_url }
    subjects ||--o{ sessions : "scheduled as"
    subjects { int id PK; int day_number; date date; int week; text title; text description; text real_world_application; uuid teacher_id FK; text image_url }
    sessions { int id PK; int subject_id FK; int division_id FK; timestamptz starts_at; timestamptz ends_at; text meet_link; text classroom_link; text recording_link; text agenda }
    sessions ||--o{ attendance : records
    attendance { int session_id FK; uuid student_id FK; bool present }
    subjects ||--o{ assignments : has
    assignments { int id PK; int subject_id FK; int division_id FK; text instructions; jsonb quiz; bool allow_upload; timestamptz due_at }
    assignments ||--o{ submissions : receives
    submissions { int id PK; int assignment_id FK; uuid student_id FK; text answer; text file_path; jsonb quiz_answers; int score; text feedback; text status }
    students ||--o{ badges_earned : earns
    badges_earned { uuid student_id FK; text badge_key; timestamptz earned_at }
```

Plus `settings` (camp dates, registration open/close, contact email, toggles), `contact_messages`, `announcements`, `feedback_responses`, `staff_invites`. Core tables carry a `camp_year` column so a future season can be added without a redesign.

### Security & privacy (kids' data)
- **Row Level Security** on every table: students see only their own data; parents only their children; staff everything.
- Parental consent checkbox stored with timestamp; registration inactive until staff approve.
- Meet/Classroom/recording links returned only to logged-in, approved students (never in public pages or page source).
- Parents accept the Code of Conduct at registration (timestamped).
- Minimal data; homework uploads in private storage buckets (signed URLs).
- No public student names/photos anywhere.
- Secrets only in environment variables, never committed.

---

## 7. Design System

> Summary only — the full visual spec (palette, typography, components, motion, page wireframes) is in **`DESIGN.md`**.

| Token | Value |
|---|---|
| Background | Deep navy `#0A1230` → `#111B45` gradients |
| Primary accent | **Gold** `#F5B935` (CTAs, highlights, badges) |
| Secondary accent | Electric cyan `#38D6F5`; touches of violet `#7C5CFF` for glow |
| Text | `#F4F6FF` on dark, `#0A1230` on light cards |
| Fonts | **Space Grotesk** (headings), **Inter** (body) |
| Shape | Rounded-2xl cards, soft glow borders, glassmorphism panels |
| Motion | Fade/slide-in on scroll, card flips, hover tilt; respects `prefers-reduced-motion` |
| Subject colors | Each subject gets its own accent + icon (Biology green, Chemistry purple, Physics cyan, etc.) |

**Placeholder subjects** (editable later): Day 1–5 *Discover*: Biology, Chemistry, Physics, Earth Science, Astronomy. Day 6–10 *Apply*: Medicine & Health, Materials & Food Science, Engineering & Robotics, Climate & Environment, Space Exploration.

---

## 8. Build Phases

| Phase | Deliverable |
|---|---|
| 0 | Project setup: Next.js, Tailwind, shadcn, Supabase project, GitHub, Vercel; logo generation |
| 1 | Design system + layout (navbar, footer, starfield background) |
| 2 | Public pages: Home (3D hero, countdown, quiz), About/Team, Curriculum timeline, FAQ, Contact, Donate placeholder |
| 3 | Database schema + RLS + seed data (placeholders) |
| 4 | Auth + multi-step registration + parent dashboard |
| 5 | Staff dashboard: registrations, subjects/schedule, sessions, settings, CSV export |
| 6 | Student dashboard: today card, Join Class, recordings, announcements, homework submit |
| 7 | Grading, attendance, badges/XP, certificate PDF |
| 8 | Emails (Resend) + announcements email + feedback survey |
| 9 | Polish: responsive, accessibility, performance, testing, deploy |

---

## 9. Verification Plan
- **Automated**: `npm run lint`, `npm run build`, type-check; Playwright end-to-end tests for: register → staff approve → student login → see Join Class → submit homework → staff grade → badge appears.
- **RLS tests**: confirm a student cannot read another student's data; parent cannot see other families.
- **Visual**: screenshots of each page at mobile / tablet / desktop; Lighthouse score target ≥ 90 (performance, accessibility).
- **Manual (you)**: click through registration as a parent, log in as a test student, check that times show correctly in your time zone.

---

## 10. Open Items (to decide later — not blocking)
- Camp contact email (team will create)
- Whether the camp runs again in future years
- Code of Conduct wording (AI drafts, owner approves)
- Final subject list & teacher assignments (editable in dashboard)
- Lower Elementary grade range (default K–2)
- Exact session times per division
- Donation provider
- Custom domain name
- **Privacy Policy page** — strongly recommended because we collect children's data (can be added any time)
- Badge/certificate criteria (default: certificate if attended ≥ 8/10 sessions)
