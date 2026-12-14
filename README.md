# JobTrack Pro

A production-ready job application tracker. Manage every application, wishlist company, interview, contact, document, reminder and note in one place, with analytics and CSV / Excel / PDF export.

Stack: **React 18 + TypeScript + Vite**, **Supabase** (Auth, Postgres, RLS, Storage, Realtime, Edge Functions), **Tailwind CSS + shadcn/ui (Radix)**.

---

## Features

| Area | What you get |
| --- | --- |
| **Auth** | Email/password sign-up & login, Google & GitHub OAuth, email verification (with resend), forgot / reset password, persistent sessions, protected routes, `/auth/callback` handler, profile auto-created by a DB trigger |
| **Dashboard** | Total / active / upcoming interviews / offers / success-rate cards, applications this week, status donut, 30-day timeline, recent activity, upcoming interviews, follow-ups due, "no response for 14 days" alerts |
| **Applications** | Kanban (drag & drop with optimistic update + rollback + toast), table (sortable, 20 per page, bulk delete / status change / export, card layout on mobile), calendar (month/week/day, color-coded, drag to reschedule) |
| **Search / filter / sort** | Global ⌘/Ctrl+K search (company, position, location, skills, notes). Filters: status, priority, job type, location type, location, applied date range, salary range, archived. Sort by applied / created / updated date, salary min/max, company, status, priority |
| **Application form** | One reusable dialog for create & edit. RHF + Zod validation: required fields, URLs, emails, phone numbers, dates, salary min ≤ max, applied date required after wishlist. Tiptap rich text (sanitized with DOMPurify), skills tags, quick recruiter / hiring manager contacts, resume / cover letter / other uploads |
| **Detail page** | Header with status switcher, edit and delete. Tabs: Overview (details, skills, status timeline, quick stats), Contacts (CRUD, `mailto:` / `tel:`), Documents (upload / preview / download / delete, type badge, size), Notes (autosave + "last updated"), Interviews (CRUD). Plus reminders and the full activity log |
| **Analytics** | Filters (30/60/90 days or custom range, status, location, job type, priority). Applications over time, status distribution, success-rate gauge, average response time (from the activity log, falling back to `updated_at`), top companies, salary insights normalized to yearly amounts |
| **Notifications** | Bell with a live unread badge (Supabase Realtime), notification center sheet, mark read / mark all read / delete / clear all |
| **Reminders** | Interview reminder 1 day before (created and moved by a DB trigger), custom follow-up / deadline reminders, Edge Functions for delivery and a daily summary |
| **Export** | CSV (with formula-injection protection), Excel (`xlsx`, Applications + Summary sheets), PDF report (`jsPDF` + `autotable`), for all / filtered / selected applications. Full JSON data export in Settings |
| **Settings** | Profile, preferences (default view, theme, language EN/UZ, email notifications, reminder frequency), change password, TOTP 2FA (Supabase MFA), export all data, delete account (type `DELETE`) |
| **UX** | Light / dark / system theme, responsive from 320px (sidebar → drawer + bottom nav), skeletons, empty and error states with retry, toasts, keyboard-accessible dialogs, focus rings, ARIA labels, skip link |

## Tech stack

- **Frontend:** React 18, TypeScript (strict), Vite 6, React Router 6, TanStack Query 5, React Hook Form + Zod, Zustand, Tailwind CSS 3, shadcn/ui on Radix primitives, Lucide icons
- **Charts:** Recharts · **Drag & drop:** `@dnd-kit/core`, `@dnd-kit/sortable` · **Calendar:** FullCalendar (dayGrid, timeGrid, interaction) · **Rich text:** Tiptap · **Export:** `xlsx`, `jspdf`, `jspdf-autotable`
- **Backend:** Supabase Auth, PostgreSQL with RLS, Storage, Realtime, Edge Functions (Deno)
- **Deploy:** Vercel (frontend) + Supabase (backend)

## Project structure

```
jobtrack-pro/
├── src/
│   ├── app/            App.tsx, router.tsx, RouteErrorBoundary.tsx
│   ├── components/     layout, auth, dashboard, applications, contacts, documents,
│   │                   interviews, notes, reminders, analytics, notifications, settings, common, ui
│   ├── pages/          Dashboard, Applications, ApplicationDetailPage, Analytics, Settings,
│   │                   Login, Register, ForgotPassword, ResetPassword, AuthCallback, NotFound
│   ├── hooks/          TanStack Query hooks (queries + optimistic mutations), realtime, theme
│   ├── services/       The only layer that talks to Supabase (validated with Zod)
│   ├── lib/            supabase client, constants, validators, export, storage, filters, i18n, sanitize
│   ├── store/          Zustand: auth, ui (persisted), filters, application form
│   ├── types/          Database types + domain types
│   └── styles/         globals.css (theme tokens)
├── supabase/
│   ├── migrations/0001_initial_schema.sql
│   ├── functions/      send-reminders, daily-summary, delete-account, _shared
│   ├── seed.sql
│   └── config.toml
└── vercel.json
```

---

## Installation

Requirements: Node.js 18+ (tested on Node 26) and a Supabase project (the free tier works).

```bash
cd jobtrack-pro
npm install
cp .env.example .env      # then fill in the values (see below)
npm run dev               # http://localhost:5173
```

If the env vars are missing, the app shows a "Supabase is not configured" screen instead of crashing.

## Environment variables

| Variable | Where | Description |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | frontend `.env` / Vercel | Project URL, from Supabase → Project Settings → API |
| `VITE_SUPABASE_ANON_KEY` | frontend `.env` / Vercel | **anon / public** key. Never put the service-role key here |
| `VITE_APP_URL` | frontend `.env` / Vercel | Base URL used in auth redirect links (`http://localhost:5173` locally, your Vercel URL in production) |
| `RESEND_API_KEY` | Edge Function secret | Optional; enables email through Resend |
| `SENDGRID_API_KEY` | Edge Function secret | Optional; enables email through SendGrid (used when Resend isn't set) |
| `EMAIL_FROM` | Edge Function secret | e.g. `JobTrack Pro <noreply@yourdomain.com>` |
| `CRON_SECRET` | Edge Function secret | Shared secret that protects the scheduled functions |
| `APP_URL` | Edge Function secret | Used for the "Open JobTrack Pro" button in emails |

`SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are injected into Edge Functions by Supabase automatically.

---

## Supabase setup

### 1. Apply the database migration

**Option A — SQL editor (simplest):** open Supabase → SQL Editor, paste the contents of `supabase/migrations/0001_initial_schema.sql` and run it.

**Option B — Supabase CLI:**

```bash
npm i -g supabase            # or: npx supabase ...
supabase login
supabase link --project-ref <your-project-ref>
supabase db push             # applies supabase/migrations/*
```

The migration creates:
- the `pgcrypto` extension, all enums, and 8 tables (`profiles`, `applications`, `contacts`, `documents`, `interviews`, `activity_log`, `reminders`, `notifications`)
- `updated_at` triggers, the required indexes, plus `user_id` indexes on child tables
- RLS on every table, with select / insert / update (`using` + `with check`) / delete policies on `user_id = auth.uid()`. Child-row inserts also check that the parent application belongs to the user
- `handle_new_user` (profile auto-create) and email-sync triggers on `auth.users`
- activity-log triggers (created / updated / status changed / notes / contacts / documents / interviews / reminders / deleted)
- an interview → reminder trigger (1 day before; moves when the interview is rescheduled)
- the private `documents` storage bucket and its policies
- realtime publication for `applications`, `notifications` and `reminders`

> One deliberate deviation from the original spec: `activity_log.application_id` is **nullable with `ON DELETE SET NULL`** so that the "application deleted" entry survives the deletion.

### 2. Storage bucket

The migration creates it. To verify: Storage → `documents` should be **private**, with a 5 MB limit and MIME types PDF / DOC / DOCX / PNG / JPEG. Files are stored at `{user_id}/{application_id}/{timestamp}-{filename}`. Policies only allow access when the first path segment equals `auth.uid()`. If your project doesn't allow creating buckets from SQL, create it in the dashboard with those settings and re-run only the `storage.objects` policy statements.

### 3. Auth settings

Supabase → Authentication → URL Configuration:
- **Site URL:** `http://localhost:5173` (production: your Vercel URL)
- **Redirect URLs:** add `http://localhost:5173/auth/callback` and `https://<your-app>.vercel.app/auth/callback`

Email confirmation is on by default (Authentication → Providers → Email → "Confirm email"). Supabase's built-in mailer is heavily rate-limited, so configure custom SMTP for production.

**MFA (optional):** Authentication → Multi-Factor → enable TOTP to activate the 2FA section in Settings.

### 4. OAuth providers

**Google**
1. Google Cloud Console → APIs & Services → Credentials → *Create OAuth client ID* (Web application).
2. Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
3. Paste the Client ID and Secret into Supabase → Authentication → Providers → Google and enable it.

**GitHub**
1. GitHub → Settings → Developer settings → OAuth Apps → *New OAuth App*.
2. Authorization callback URL: `https://<project-ref>.supabase.co/auth/v1/callback`
3. Paste the Client ID and Secret into Supabase → Authentication → Providers → GitHub and enable it.

### 5. Seed data (optional)

1. Register a user in the app.
2. Open `supabase/seed.sql` and set `seed_email` to that user's email.
3. Run it in the SQL editor. It creates 8 applications across all statuses, plus contacts, interviews (future ones get automatic reminders), reminders, notifications and status history for analytics.

---

## Edge Functions

| Function | Purpose | Auth |
| --- | --- | --- |
| `send-reminders` | Finds due, unsent reminders → creates notifications → emails users with `email_notifications = true` → sets `is_sent = true` → logs `reminder_sent` | `Authorization: Bearer <CRON_SECRET>` |
| `daily-summary` | Per user: upcoming interviews (7 days), follow-ups due (24h), no-response alerts (status `applied` and 14+ days old, throttled by `reminder_frequency`), applications updated today → notification + optional email | `Authorization: Bearer <CRON_SECRET>` |
| `delete-account` | Called from Settings: verifies the user's JWT, deletes their storage files, then deletes the auth user (all rows cascade) | user JWT |

### Deploy

```bash
supabase functions deploy send-reminders --no-verify-jwt
supabase functions deploy daily-summary --no-verify-jwt
supabase functions deploy delete-account

supabase secrets set CRON_SECRET=$(openssl rand -hex 32) APP_URL=https://<your-app>.vercel.app
# Email (pick one):
supabase secrets set RESEND_API_KEY=re_xxx EMAIL_FROM="JobTrack Pro <noreply@yourdomain.com>"
# or
supabase secrets set SENDGRID_API_KEY=SG.xxx EMAIL_FROM="JobTrack Pro <noreply@yourdomain.com>"
```

Without an email key, functions still create **in-app** notifications and simply skip email.

**Resend:** create an API key at resend.com, verify your sending domain, and set `RESEND_API_KEY` + `EMAIL_FROM`.
**SendGrid:** create an API key with "Mail Send" permission, verify a sender or domain, and set `SENDGRID_API_KEY` + `EMAIL_FROM`.

### Schedule (pg_cron + pg_net)

Enable the `pg_cron` and `pg_net` extensions (Database → Extensions), then run:

```sql
select cron.schedule('send-reminders', '*/15 * * * *', $$
  select net.http_post(
    url := 'https://<project-ref>.supabase.co/functions/v1/send-reminders',
    headers := jsonb_build_object('Authorization', 'Bearer <CRON_SECRET>', 'Content-Type', 'application/json')
  );
$$);

select cron.schedule('daily-summary', '0 7 * * *', $$
  select net.http_post(
    url := 'https://<project-ref>.supabase.co/functions/v1/daily-summary',
    headers := jsonb_build_object('Authorization', 'Bearer <CRON_SECRET>', 'Content-Type', 'application/json')
  );
$$);
```

---

## Scripts

```bash
npm run dev        # start the Vite dev server
npm run typecheck  # tsc, strict mode
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build locally
```

## Deployment to Vercel

1. Push the project to GitHub, GitLab or Bitbucket.
2. Vercel → *Add New Project* → import the repo. If the repo root is the parent folder, set **Root Directory** to `jobtrack-pro`.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Add the env vars `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_APP_URL` (your Vercel URL).
5. Deploy. `vercel.json` already contains the SPA rewrite (deep links like `/applications/123` work) and basic security headers.
6. Add `https://<your-app>.vercel.app/auth/callback` to the Supabase redirect URLs and update the Site URL.

---

## Security notes

- Every table has RLS. The browser only ever uses the anon key; the service-role key appears only in Edge Functions.
- Child rows (contacts, documents, interviews, reminders, notifications, activity) can only reference applications the user owns.
- Storage is private. Downloads use short-lived signed URLs (10 min).
- Rich text is sanitized with DOMPurify on save and on render; links are forced to `rel="noopener noreferrer nofollow"`.
- URLs, emails, phones, file types (MIME + extension) and file sizes (≤ 5 MB) are validated on the client, in the service layer (shared Zod schemas), and again in the DB (check constraints, bucket limits).
- CSV export escapes formula-injection characters.
- Deleting an account requires typing `DELETE` and runs server-side.

## Known limitations

- Supabase's built-in email sender is rate-limited. Use custom SMTP for auth emails in production.
- Email delivery for reminders and summaries needs a Resend or SendGrid key plus a scheduled cron job (see above).
- Filtering and sorting run on the client after loading the user's applications. That is fast for thousands of rows; for much larger datasets, move to server-side pagination.
- The UI translation covers navigation, page titles and common actions (EN / UZ); detailed form labels are English.
- The Excel export uses SheetJS `xlsx@0.18.5` from npm, which has known advisories when **parsing** untrusted files. The app only **writes** files. To be safe, install the latest build from the SheetJS CDN: `npm i https://cdn.sheetjs.com/xlsx-latest/xlsx-latest.tgz`.
- `src/types/database.ts` is maintained by hand. After schema changes, regenerate it with `supabase gen types typescript`.

## Future improvements

- Browser extension to save jobs from LinkedIn and other job boards in one click
- Server-side pagination and full-text search (`tsvector`)
- Google Calendar / Outlook sync for interviews
- AI-assisted cover letters and job-description skill extraction
- Shared boards for career coaches
- PWA with offline support and push notifications
- Unit tests (Vitest) for `analytics.service` / `filters` and e2e tests (Playwright)
