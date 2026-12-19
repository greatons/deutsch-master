# Supabase setup (lesson database)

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

**A. SQL editor (no tools needed)** — in **SQL Editor**, run these files in order, pasting each one's contents
into a new query:
1. `supabase/migrations/20261218000001_schema.sql`
2. `supabase/migrations/20261218000002_functions.sql`
3. `supabase/migrations/20261219000001_local_progress.sql` (removes the account tables: progress is saved on the device)
4. `supabase/seed.sql` (content: 10 units, 51 lessons, 1,043 words, 124 questions, achievements, challenges).
   If the editor says the query is too large, run the four files in `supabase/seed-parts/` instead, in order.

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

## 3. Security model (already in the migrations)
- There are **no accounts**. Learning progress is stored on each learner's device, never in the database.
- **Row Level Security** is on for every table. Content tables are read-only for everyone.
- The contact form is insert-only; messages are readable only from the Supabase dashboard.
- Sign-in providers aren't used. You can leave **Authentication → Providers** switched off.

## 4. Recommended settings
- **Database → Backups**: enable point-in-time recovery on paid plans.
- PostgREST returns at most 1,000 rows per request; the app pages through larger tables automatically.
