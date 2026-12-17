# CEE Nepal — Production Deployment, Backup & Beta Launch Runbook

This guide explains step by step how to deploy **CEE Nepal** safely to production (Supabase + Vercel) and run a controlled beta launch with a small invited group of students.

---

## 1. Pre-Deployment Checklist (Code & Secrets)

- Ensure `.env.local` and any `.env*.local` files are **never** committed to Git (`.gitignore` excludes `.env*`).
- Never place `SUPABASE_SERVICE_ROLE_KEY` in `NEXT_PUBLIC_*` environment variables or browser code.
- Confirm local verification checks pass before pushing:
  - Unit tests (`node --test tests/*.test.mjs`)
  - TypeScript (`npx tsc --noEmit`)
  - ESLint (`npm run lint`)
  - Production build (`npm run build`)

---

## 2. Production Supabase Setup

1. **Create a dedicated Production Supabase Project** in the Supabase Dashboard (choose a region close to Nepal, such as Mumbai `ap-south-1` or Singapore `ap-southeast-1`).
2. **Apply Database Migrations in Exact Order** (via Supabase CLI `supabase db push` or SQL Editor, **never** dropping tables in production):
   1. `supabase/migrations/202612170001_initial_auth_profiles.sql`
   2. `supabase/migrations/202612170002_curriculum_and_progress.sql`
   3. `supabase/migrations/202612170003_lessons_resources_bookmarks.sql`
   4. `supabase/migrations/202612170004_mcq_and_exams.sql`
   5. `supabase/migrations/202612170005_admin_logs_suspension_exam_integrity.sql`
   6. `supabase/migrations/202612170006_security_hardening.sql`
3. **Verify Storage Buckets & Policies**:
   - Confirm `avatars` (public read, owner-scoped write), `question-images` (public read, admin write), and `lesson-resources` (**private bucket** — `public = false`, served only after authentication/suspension check via `/api/resources/[resourceId]`).
4. **Configure Authentication URLs** (`Authentication -> URL Configuration` in Supabase):
   - **Site URL**: `https://<your-vercel-domain>.vercel.app`
   - **Additional Redirect URLs**:
     - `https://<your-vercel-domain>.vercel.app/auth/callback`
     - `http://localhost:3000/auth/callback` (if testing locally against a staging project)
   - Verify email confirmation settings match your beta onboarding plan.
5. **Create the First Admin Account Safely**:
   - Public registration (`/register`) always sets `role = 'student'`.
   - Register your admin account normally through `/register`, then promote only that trusted user inside the Supabase SQL Editor:
     ```sql
     update public.profiles
     set role = 'admin'
     where email = 'your-admin-email@example.com';
     ```

---

## 3. Vercel Deployment & Environment Variables

1. Import the Git repository into **Vercel**.
2. Set the following **Environment Variables** in Vercel (`Project Settings -> Environment Variables`):
   - `NEXT_PUBLIC_SUPABASE_URL` = your production Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your production Supabase `anon` / publishable key
   - `NEXT_PUBLIC_SITE_URL` = `https://<your-vercel-domain>.vercel.app` (used for canonical metadata, `robots.txt`, and `sitemap.xml`)
3. Deploy and verify:
   - Open `https://<your-vercel-domain>.vercel.app/api/health` and confirm it returns HTTP `200` with `"status": "ok"` and `"supabaseConfigured": true`.
   - Verify HTTP response headers on `/` include `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`.

---

## 4. Database Backup & Recovery

- **Automated Backups**: Verify Supabase automated daily backups (or Point-in-Time Recovery if on Supabase Pro) are enabled in `Database -> Backups`.
- **Manual Snapshot Before Any Schema Change**:
  - Export a logical backup using `pg_dump` before running new migrations:
    ```bash
    pg_dump "$SUPABASE_DB_URL" --clean --if-exists --no-owner --no-privileges -f cee_nepal_backup_$(date +%Y%m%d).sql
    ```
  - Store backup files securely outside the Git repository.
- **Recovery Procedure**:
  1. Put Vercel into a maintenance notice or pause destructive writes.
  2. Restore from Supabase Dashboard backup snapshot (preferred) or `psql "$SUPABASE_DB_URL" -f <backup-file>.sql` into a staging database first to verify row counts (`profiles`, `questions`, `exams`, `exam_attempts`, `lesson_progress`) before promoting.

---

## 5. Rollback Plan

- **Application / Frontend Regression**:
  - In Vercel (`Deployments`), select the last known healthy deployment and click **Promote to Production** (instant rollback without rebuilding).
- **Database Migration Issue**:
  - Do **not** blindly run destructive `DROP` commands on live student data.
  - Roll back the application version first if compatible, then apply a forward-fix SQL migration or restore from the pre-migration snapshot taken in Section 4.

---

## 6. Monitoring & Bug Triage

- **Uptime & Health**: Monitor `GET /api/health` every 5 minutes using an uptime monitor (e.g., UptimeRobot or Better Stack).
- **Logs**:
  - **Vercel Logs**: Inspect Server Component errors, API route `500` responses, and `429` rate-limit events.
  - **Supabase Logs**: Monitor Auth failures, Postgres errors, and Storage errors.
  - **Admin Audit Trail**: Review `/admin` recent activity logs for unexpected admin mutations.
- **Bug Reporting Workflow (`/feedback`)**:
  - Beta testers submit bugs via the instructions on `/feedback` (including route URL, device/browser, timestamp, and screenshot).
  - Triage severity daily:
    - **P0 (Critical)**: Auth bypass, data leak, broken exam submission/scoring -> immediate rollback or hotfix.
    - **P1 (High)**: Broken lesson/PDF access, crashed dashboard page -> fix before inviting more testers.
    - **P2 (Normal)**: UI alignment, minor typo -> batch into weekly beta update.

---

## 7. Controlled Beta Launch Checklist

1. Seed clearly labelled **sample** curriculum, lessons, and MCQ questions via `/admin` (never publish unverified questions as official CEE past papers).
2. Invite **10–20 trusted beta students** first (do not advertise publicly yet).
3. Test end-to-end on the live URL with one student account and one admin account:
   - Register, verify email/login, select pathway (`CEE`, `NEB`, `PRC`), refresh page, log out.
   - Complete a lesson, download a PDF resource, bookmark a lesson.
   - Start a timed exam, refresh mid-exam to confirm autosave restoration, submit, verify negative marking and explanations **only appear after submission**.
   - Confirm `/admin` redirects student accounts back to `/dashboard?error=unauthorized`.
4. Review `/privacy` and `/terms` drafts with legal/domain reviewers before opening public registration.
