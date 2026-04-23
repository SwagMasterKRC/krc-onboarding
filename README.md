# KRC New Hire Onboarding Training

A zero-budget, custom-built learning management system for Kurtin Robotics Company. Built with Next.js 15, Supabase (auth + Postgres + storage), and deployed on Vercel.

---

## Stack

| Piece | Tech | Cost |
|---|---|---|
| Frontend | Next.js 15 (App Router) + React | Free |
| Styling | Tailwind CSS | Free |
| Auth | Supabase Auth (email/password) | Free tier |
| Database | Supabase Postgres | Free tier (500MB) |
| File storage | Supabase Storage | Free tier (1GB) |
| Video | Loom embeds (or YouTube) | Free plan: 25 videos, 5-min max |
| Hosting | Vercel | Free tier |

Total monthly cost: **$0** as long as you stay in free tiers.

---

## First-time setup

### 1. Prerequisites

Install Node.js 20+ and pnpm (or npm):
```bash
node --version   # should be 20+
npm --version
```

### 2. Create your Supabase project

1. Go to https://supabase.com and sign up (free)
2. Click "New Project"
3. Name it `krc-onboarding`, pick a region close to Spring, TX (e.g., `us-east-1`)
4. Save your database password somewhere safe
5. Once created, grab these from **Settings → API**:
   - Project URL
   - `anon` public key
   - `service_role` key (keep this secret)

### 3. Clone & install

```bash
# In this project directory
npm install
cp .env.example .env.local
```

Edit `.env.local` and paste in your Supabase URL and keys.

### 4. Run the database migration

In Supabase dashboard → SQL Editor → paste the contents of `supabase/migrations/0001_initial.sql` and run it. This creates your users, modules, items, and progress tables with proper Row-Level Security.

### 5. Seed the starter content

SQL Editor → run `supabase/migrations/0002_seed.sql`. This loads the 5 onboarding modules from the prototype.

### 6. Run locally

```bash
npm run dev
```

Open http://localhost:3000. Create an account, then in Supabase dashboard manually flip your user's `is_admin` to `true` to access the admin view.

---

## Deploying to Vercel

1. Push this repo to GitHub
2. Go to vercel.com → Import Project
3. Add the same env vars from `.env.local`
4. Deploy

You'll get a `yourproject.vercel.app` URL. Later you can point a custom domain (like `training.kurtinrobotics.com`) at it.

---

## Adding training content

### Videos (Loom)

Loom is the recommended video host — better privacy controls than YouTube and built-in viewing analytics.

1. Record/upload to Loom
2. Set sharing permissions (Workspace access recommended for internal content)
3. Copy the share URL — it looks like `https://www.loom.com/share/abc123def456...`
4. In Supabase dashboard → `module_items` table → paste the full URL into `content_ref`

Shortcuts that also work in `content_ref`:
- Full share URL: `https://www.loom.com/share/abc123...`
- Embed URL: `https://www.loom.com/embed/abc123...`
- Prefixed ID: `loom:abc123...`

### Videos (YouTube — alternative)

If you hit Loom's free plan limits (25 videos, 5-min max) you can mix in YouTube:
1. Upload as **Unlisted**
2. Paste the full watch URL, or just the 11-char ID, into `content_ref`

### PowerPoint decks & PDFs
1. Supabase dashboard → Storage → `training-content` bucket
2. Upload the file
3. Copy the file path into the item's `content_ref`

### Quizzes
Edit `src/lib/quiz-data.ts` and add your questions. (Later we can move this to the database so HR can edit without code changes.)

---

## What's built vs. what's left

**Working:**
- Email/password auth
- Dashboard with progress tracking
- Module viewer
- Quiz engine
- Admin roster view
- Per-user progress persistence

**Known gaps to address later:**
- No "forgot password" flow yet (Supabase supports it, just needs wiring)
- Video player assumes YouTube — swap to Mux/Cloudflare Stream if you need real privacy
- Admin content editor is view-only; content changes happen in Supabase dashboard or via SQL for now
- No email notifications on assignment or completion
- No SCORM/xAPI support — if KRC ever needs compliance reporting, this is a significant add

---

## Project structure

```
src/
  app/
    login/          # Sign in / sign up page
    dashboard/      # New hire's module list
    modules/[id]/   # Individual module page + quiz
    admin/          # Admin roster view
    api/progress/   # Progress update endpoint
    layout.tsx      # Root layout, auth check
  components/       # Shared UI (BrandMark, ProgressBar, etc.)
  lib/
    supabase-*.ts   # Supabase client helpers
    quiz-data.ts    # Quiz questions (temporary)
supabase/
  migrations/       # Database schema & seed data
```
