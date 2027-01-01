# Ingenium Science Academy — Production Launch Checklist

Use this checklist to take the verified codebase live on **GitHub + Supabase + Vercel + Resend**. No secrets belong in Git — keep all keys strictly in `.env.local` (local dev) and Vercel Environment Variables (production/preview).

---

## 1. GitHub Repository Setup
- [ ] Create a GitHub repository (e.g. `ingenium-science-academy`).
- [ ] Push your local branch:
  ```bash
  git remote add origin https://github.com/<your-org-or-user>/<repo-name>.git
  git branch -M main
  git push -u origin main
  ```
- [ ] Confirm `.env.local` is **not** committed (`.gitignore` already ignores `.env*.local`).

---

## 2. Supabase Production Project & Database
- [ ] Create a free project at [supabase.com](https://supabase.com).
- [ ] From **Project Settings → API**, copy:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` *(server-only secret!)*
- [ ] Link your local CLI workspace and push **all 5 SQL migrations**:
  ```bash
  supabase login
  supabase link --project-ref <your-project-ref>
  supabase db push
  ```
  Migrations included in `supabase/migrations/`:
  1. `20270101000001_enums_and_core_schema.sql` (17 tables, 5 enums, triggers)
  2. `20270101000002_helper_functions_and_rls.sql` (RLS on all 17 tables, anti-escalation policies)
  3. `20270101000003_public_views_rpc_and_storage.sql` (safe public views, approved-only RPCs, 3 storage buckets)
  4. `20270101000004_auth_triggers.sql` (`handle_new_auth_user()` hard-coding `role = 'parent'`)
  5. `20270101000005_email_log.sql` (`email_logs` table, strictly staff-only RLS)
- [ ] Seed initial camp configuration (**no fake students**):
  - Run `supabase/seed.sql` in the Supabase SQL Editor (or `supabase db reset` locally).
  - Verify all 3 divisions, 10 subjects (July 12–23, 2027), 30 sessions, 4 placeholder teachers, and public/private `settings` loaded cleanly.
- [ ] *(Recommended local verification)* With Docker Desktop running, run:
  ```bash
  supabase start
  supabase db reset
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_tests.sql
  ```
- [ ] Configure **Supabase Auth → URL Configuration**:
  - **Site URL:** `https://<your-domain-or-vercel-app>`
  - **Redirect URLs:** `https://<your-domain-or-vercel-app>/auth/callback` (and `http://localhost:3000/auth/callback` for local dev).
- [ ] *(Optional)* Enable **Google OAuth** in Supabase Auth → Providers for staff login.
- [ ] **Backups:** Review automated backup settings under **Database → Backups** (Supabase free tier provides daily backups on eligible plans or manual SQL dumps via `pg_dump` before/during camp).

---

## 3. Bootstrap the First Staff Account & Invite Team
- [ ] Sign up once on the live site (`/signup`) with the founder's email and verify the email address.
- [ ] Open `supabase/bootstrap-first-staff.sql` in the Supabase SQL Editor, replace `'founder@example.invalid'` with the founder's real email, and run it to promote that single profile to `role = 'staff'`.
- [ ] Log in at `/login` → open `/staff/staff` → invite the other 3 team members by email using single-use invite links (`/auth/invite?token=...`).

---

## 4. Resend Email Setup (Transactional Emails & Reminders)
- [ ] Create a free account at [resend.com](https://resend.com).
- [ ] Generate an API key (`RESEND_API_KEY`).
- [ ] Verify your sender domain (or use Resend's sandbox sender for testing) and set `RESEND_FROM_EMAIL` (e.g. `Ingenium Science Academy <hello@yourdomain.com>`).
- [ ] For local/staging testing without emailing real families, set `EMAIL_DEV_OVERRIDE` to a single test inbox (ignored in production).
- [ ] Review `/api/cron/camp-reminder` and `vercel.json` schedule (`0 13 * * 1` — Mondays at 13:00 UTC / 9:00 AM EDT).

---

## 5. Vercel Project, Environment Variables & Cron
- [ ] Sign in to [vercel.com](https://vercel.com) and import the GitHub repository (enables automatic Preview deploys on every branch/PR).
- [ ] Add all required environment variables in **Settings → Environment Variables** (Production & Preview):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` *(Production/Preview server-only — never expose publicly)*
  - `RESEND_API_KEY`
  - `RESEND_FROM_EMAIL` *(optional; defaults safely)*
  - `CRON_SECRET` *(generate a strong random secret; Vercel sends `Authorization: Bearer $CRON_SECRET` to `/api/cron/camp-reminder`)*
  - `NEXT_PUBLIC_SITE_URL` *(set to `https://<your-project>.vercel.app` or your custom domain)*
- [ ] Trigger a production deploy and verify:
  - `/` loads cleanly over HTTPS with security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`).
  - `/sitemap.xml` and `/robots.txt` return HTTP `200` (and `/robots.txt` disallows `/student`, `/parent`, `/staff`, `/dev`, `/api`).
  - `/student`, `/parent`, `/staff` redirect unauthenticated visitors to `/login`.
  - `/api/cron/camp-reminder` returns HTTP `401` without `Authorization: Bearer $CRON_SECRET`.
  - `/api/certificate/preview?preview=1` returns HTTP `401` in live production mode.

---

## 6. Content, Safety & Final Pre-Launch Cleanup
- [ ] Review and approve `docs/CODE_OF_CONDUCT.md` (policy version `2027-v1`).
- [ ] Replace placeholder contact email, teacher bios/headshots, Google Classroom codes/links, and Meet links in `/staff`.
- [ ] *(Recommended in `PLAN.md` §10)* Add a dedicated `/privacy` Privacy Policy page before opening registration.
- [ ] **Remove or protect `/dev/styleguide`:** Delete `src/app/dev/styleguide/` (or gate it behind `staff` auth / `notFound()` in production) before public launch.
- [ ] **End-to-end smoke test:** Register a test parent + child → approve in `/staff/registrations` → log in as student → verify `JOIN CLASS` appears → submit homework with a file upload → grade in `/staff/homework` → mark attendance → verify badge + XP → verify Certificate PDF downloads when attendance threshold is met → delete test records before opening registration!

---

## 7. Free-Tier Limits to Monitor
- **Supabase Free Tier:** 500 MB Postgres DB, 1 GB Storage (`homework-uploads` capped at 10 MB/file, images 5 MB/file), 50,000 MAUs. For ~75 campers, usage stays well within free tier.
- **Vercel Hobby Tier:** Check serverless function invocations, bandwidth, and Cron job limits (`1` daily/weekly cron easily fits).
- **Resend Free Tier:** 3,000 emails/month (100 emails/day). Batch camp reminders carefully so total daily sends stay below 100/day for ~75 families.

---

## 8. Optional Custom Domain (Later — No Code Changes Needed)
1. Buy or connect your domain in **Vercel → Settings → Domains**.
2. Add the DNS records Vercel provides.
3. Update `NEXT_PUBLIC_SITE_URL` in Vercel env vars and redeploy.
4. Update **Site URL** and **Redirect URLs** in Supabase Auth → URL Configuration to the new domain.
5. Update your verified sender domain in Resend (`RESEND_FROM_EMAIL`).
