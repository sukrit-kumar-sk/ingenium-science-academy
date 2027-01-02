# Ingenium Science Academy

Web platform for **Ingenium Science Academy**, a free virtual science summer camp running **Monday July 12 – Friday July 23, 2027** (10 weekdays: Week 1 *Discover*, Week 2 *Apply*).

The platform supports three roles (**Google Classroom-first scope, updated 2027-01-01** — all homework, assignments, quizzes, materials, feedback, and recordings live on Google Classroom; the website handles **Attendance**, the **Certificate of Completion**, and **Google Classroom** links plus registration/login/admin):
- **Parents:** Create an account, register one or more children with required consents, view Google Classroom link/code & attendance, manage child/contact details, reset child passwords, submit feedback, and download the Certificate of Completion.
- **Students (Grades K–8):** Log in with a simple username and password, view today's subject and countdown, jump straight into **Google Classroom** and live Google Meet sessions, track **Attendance**, and download their **Certificate of Completion** when eligible.
- **Staff:** Approve/waitlist registrations, export division rosters (CSV) for Google Classroom invites, manage editable subjects/schedule/sessions & Classroom/Meet links, take **Attendance**, post announcements, review feedback/messages, and configure camp settings without code changes.

> **Database note:** No tables were dropped for the Google Classroom-first pivot (`assignments`, `submissions`, and `badges_earned` remain dormant in the Postgres schema to avoid breaking changes).

> Project docs: [`PLAN.md`](./PLAN.md) (source of truth) · [`DESIGN.md`](./DESIGN.md) (visual spec) · [`TASKS.md`](./TASKS.md) (job breakdown) · [`PROGRESS.md`](./PROGRESS.md) (live tracker) · [`agents.md`](./agents.md) (build rules)

---

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript (strict mode)
- **Styling & UI:** Tailwind CSS, shadcn/ui, Lucide icons
- **Motion & 3D:** Framer Motion, React Three Fiber (`three`, `@react-three/fiber`, `@react-three/drei`)
- **Forms & Validation:** React Hook Form + Zod (client & server)
- **Dates & Time Zones:** `date-fns` + `date-fns-tz` (stored in US Eastern, displayed in ET + viewer local time)
- **Backend:** Supabase (Postgres, Auth, Storage, Row Level Security)
- **Email:** Supabase Auth built-in emails only (sign-up verification & password reset); camp updates live in Google Classroom
- **Hosting:** Vercel
- **Package Manager:** `npm`

---

## Prerequisites

- **Node.js** (LTS / 20+ recommended) and **npm**
- **Git**
- **Docker Desktop** + **Supabase CLI** (for local Postgres/Auth/Storage via `supabase start`)
- **Accounts (for remote deployment):** GitHub, Vercel, and Supabase

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your values. Never commit `.env.local` to Git.

**PowerShell:**
```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux / Git Bash:**
```bash
cp .env.example .env.local
```

| Variable | Scope | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project API URL (`http://127.0.0.1:54321` for local dev, or your project URL from Supabase Dashboard -> Project Settings -> API). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous/publishable key. Safe for browser use; Postgres Row Level Security (RLS) enforces all access rules. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only secret** | Supabase service role key (bypasses RLS). Used only in trusted server routes/actions (e.g., creating hidden internal student auth accounts). Never expose to client components. |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL (`http://localhost:3000` locally, or `https://<your-app>.vercel.app` in production). |

---

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example` and populate the environment variables.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Supabase Local Development

Database migrations live in `supabase/migrations/` and starter seed data lives in `supabase/seed.sql` (schema, RLS policies, and seed records are added in Job J4).

1. **Install the Supabase CLI** (if not already installed):
   - Windows (Scoop): `scoop bucket add supabase https://github.com/supabase/scoop-bucket.git && scoop install supabase`
   - macOS (Homebrew): `brew install supabase/tap/supabase`
   - Or run on demand via `npx supabase <command>`
2. **Start Docker Desktop** and verify `docker info` succeeds.
3. **Initialize local config** (only needed once if `supabase/config.toml` does not exist yet):
   ```bash
   supabase init
   ```
   *(Keep the existing `supabase/migrations/` directory and `supabase/seed.sql` file.)*
4. **Start the local Supabase stack:**
   ```bash
   supabase start
   ```
5. **Copy local credentials into `.env.local`:**
   ```bash
   supabase status
   ```
   Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from the printed `API URL`, `anon key`, and `service_role key`.
6. **Apply migrations and seed data** (once J4 migrations exist):
   ```bash
   supabase db reset
   ```
7. **Stop local containers** when finished:
   ```bash
   supabase stop
   ```

---

## npm Scripts

| Script | Command | Purpose |
|---|---|---|
| `dev` | `npm run dev` | Start the Next.js development server on `http://localhost:3000` |
| `build` | `npm run build` | Build the production Next.js bundle |
| `start` | `npm run start` | Run the built production server locally |
| `lint` | `npm run lint` | Run ESLint across the codebase |
| `typecheck` | `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `format` | `npm run format` | Format code and docs with Prettier |
| `format:check` | `npm run format:check` | Verify formatting with Prettier (CI / pre-commit check) |

---

## Folder Structure

```text
.
├── src/
│   ├── app/                    # Next.js App Router pages, layouts, and route handlers
│   ├── components/
│   │   ├── ui/                 # Base shadcn/ui primitives
│   │   ├── layout/             # Navbar, footer, dashboard shell, banners
│   │   ├── marketing/          # Public landing, curriculum, team, FAQ, quiz components
│   │   ├── dashboard/          # Student, parent, and staff dashboard components
│   │   └── three/              # React Three Fiber 3D hero components
│   ├── lib/
│   │   ├── supabase/           # Browser, server, and service-role Supabase clients
│   │   ├── validation/         # Shared Zod schemas (client & server)
│   │   ├── time/               # US Eastern <-> local time conversion helpers
│   │   └── utils/              # General utilities (e.g., Tailwind class merging)
│   └── types/                  # Shared TypeScript interfaces & generated DB types
├── supabase/
│   ├── migrations/             # Postgres schema & RLS SQL migrations (populated in J4)
│   └── seed.sql                # Starter seed script (populated in J4)
├── .env.example                # Documented environment variable template
├── PLAN.md                     # Approved product & architecture plan
├── DESIGN.md                   # Visual design system & wireframes
├── TASKS.md                    # J1-J15 build job breakdown
├── PROGRESS.md                 # Live project progress & decision log
└── agents.md                   # Engineering, privacy, and design rules
```

---

## Deployment Setup (GitHub, Supabase & Vercel)

### 1. GitHub Repository
1. Create a new repository on GitHub (e.g. `ingenium-science-academy`).
2. Connect your local Git repository and push the `main` branch:
   ```bash
   git remote add origin https://github.com/<your-org-or-user>/<repo-name>.git
   git branch -M main
   git push -u origin main
   ```

### 2. Remote Supabase Project
1. Create a free Supabase project at [supabase.com](https://supabase.com).
2. From **Project Settings -> API**, copy the **Project URL**, **anon key**, and **service_role key**.
3. Link your local workspace to the remote project:
   ```bash
   supabase login
   supabase link --project-ref <your-project-ref>
   ```
4. Once J4 migrations are ready, push them with `supabase db push`.

### 3. Vercel Hosting & Preview Deploys
1. Sign in to [vercel.com](https://vercel.com) and click **Add New -> Project**.
2. Import the GitHub repository (Vercel automatically detects Next.js and enables preview deployments on every branch/PR).
3. Under **Settings -> Environment Variables**, add all 5 variables from `.env.example` for both **Production** and **Preview** (set `NEXT_PUBLIC_SITE_URL` to your `https://<project>.vercel.app` URL).
4. Trigger a deploy and confirm the placeholder homepage loads cleanly over HTTPS.

---

## Privacy & Security Rules

Because this platform serves minors (grades K–8):
- Every Supabase table enforces **Row Level Security (RLS)**.
- Parental consent is recorded with a timestamp before student accounts are activated.
- Google Meet, Google Classroom, and recording links are never exposed on public pages and are only returned to logged-in, staff-approved students.
- Homework, assignments, quizzes, materials, feedback, and recordings live in **Google Classroom** (the legacy private `homework-uploads` storage bucket remains secured with signed URLs and zero breaking schema drops).
- Camp-specific values (dates, divisions, subjects, teachers, session times, links, capacity) live in the database/settings rather than being hard-coded.
