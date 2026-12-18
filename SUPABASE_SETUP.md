# Supabase setup (database + Google sign-in)

## 1. Create the project
1. Go to <https://supabase.com/dashboard> → **New project**. Pick a region close to your learners
   (for South-East Asia, Singapore). Save the database password.
2. **Project Settings → API**: copy the **Project URL** and the **anon public** key into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
   Never use the `service_role` key in this app — it is not needed, and it must never reach the browser.

## 2. Create the database
Choose **one** method.

**A. SQL editor (no tools needed)** — in **SQL Editor**, run these files in order, pasting each one's contents:
1. `supabase/migrations/20261218000001_schema.sql`
2. `supabase/migrations/20261218000002_functions.sql`
3. `supabase/seed.sql` (content: 10 units, 51 lessons, 1,043 words, 124 questions, achievements, challenges)

**B. Supabase CLI**
```bash
npm i -g supabase
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push                       # applies supabase/migrations
psql "$(supabase db url)" -f supabase/seed.sql   # or paste seed.sql into the SQL editor
```

Check it worked: **Table Editor → vocabulary** should show 1,043 rows.

The seed is idempotent. After editing content in `src/content`, run `npm run seed:generate` and run `seed.sql` again.

## 3. Google OAuth
### 3a. Google Cloud
1. <https://console.cloud.google.com> → create (or select) a project.
2. **APIs & Services → OAuth consent screen**: User type **External**. Fill in app name *Deutsch Master*,
   support email, app logo (optional), your domain, and links to `/privacy` and `/terms`.
   Scopes: the defaults `email`, `profile`, `openid` are enough. Publish the app (status *In production*)
   when you go live — in *Testing* mode only listed test users can sign in.
3. **Credentials → Create credentials → OAuth client ID** → *Web application*.
   - **Authorized JavaScript origins**: `https://YOUR_DOMAIN` and `http://localhost:3000`
   - **Authorized redirect URIs**: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
4. Copy the **Client ID** and **Client secret**.

### 3b. Supabase
1. **Authentication → Providers → Google** → enable, paste the Client ID and secret, save.
2. **Authentication → URL Configuration**:
   - **Site URL**: `https://YOUR_DOMAIN`
   - **Redirect URLs** (add all you use):
     `http://localhost:3000/auth/callback`, `https://YOUR_DOMAIN/auth/callback`,
     and for Vercel previews `https://*-YOUR_TEAM.vercel.app/auth/callback`.

How it works: the browser calls `signInWithOAuth({ provider: 'google' })` → Google → Supabase →
`/auth/callback?code=…`, where the server exchanges the code for a session cookie and calls
`ensure_profile()`. A database trigger creates the profile (name, email, Google photo) on first sign-in.

## 4. Security model (already in the migrations)
- **Row Level Security** on every table. Content tables are read-only for everyone; every user table only
  returns rows where `user_id = auth.uid()`.
- Users **cannot write** XP, answers, mastery or streaks directly (insert/update/delete revoked). All writes go
  through `SECURITY DEFINER` functions that validate input and recompute answers from the database:
  `complete_quiz`, `mark_vocab_mastered`, `reset_progress`, `get_daily_challenges`, `get_leaderboard`.
- Users can update only safe profile columns (name, timezone, daily goal, theme, leaderboard opt-in/nickname)
  and only `resolved_at` on their mistakes.
- The leaderboard is opt-in and exposes only a nickname, level and XP.
- The contact form is insert-only; messages are readable only from the Supabase dashboard.

## 5. Recommended settings
- **Authentication → Rate limits**: keep defaults.
- **Database → Backups**: enable point-in-time recovery on paid plans.
- PostgREST returns at most 1,000 rows per request; the app pages through larger tables automatically.
