# Testing

## 1. Unit tests — `npm test`
53 tests (Vitest) for the pure logic in `src/lib` and `src/content`:

- **Content**: ≥1,000 vocabulary entries pass validation; 10 units; every bank question has its answer among unique options.
- **Article selection**: every noun's article question; plural → always *die*; gender; en→de options.
- **Grammar question validation (exhaustive)**: every sentence template × every noun × definite/indefinite ×
  singular/plural is generated and checked against the article tables (Akk. masculine → *den/einen*,
  Dativ plural → *den* + *-n*, etc.). Weak nouns, abstract nouns and uncountable nouns with *ein* are excluded.
- **Quiz building & scoring**: every mode and every lesson builds unique, answerable questions; answer positions are randomised.
- **XP & levels**: +5 per correct answer, no XP for repeating a question the same day, 400 XP daily cap, level thresholds.
- **Streaks**: consecutive days, gaps, month boundaries, broken-streak display, timezone-local dates.
- **Vocabulary mastery (SRS)**: SM-2-style intervals/ease/mastery, wrong answers reset, due words prioritised.
- **Weak areas & analytics**: weak topics, confusion pairs, personalised review, dashboard aggregation.
- **Article colouring**: colours follow the noun (e.g. *mit der Straßenbahn* → feminine).

## 2. Database tests — `npm run test:db`
22 tests against a real PostgreSQL 14+ that emulates Supabase (`tests/db/supabase-bootstrap.sql` creates the
`anon`/`authenticated` roles and `auth.uid()`). The script creates a throwaway database, applies the
migrations and seed, then tests:

- **Row Level Security**: users see only their own rows in every table; cannot read others by id; cannot write
  XP/progress/answers/vocabulary directly; can edit only safe profile columns; guests can read content but no user data or RPCs.
- **Rewards**: server re-checks answers (a forged "correct" is rejected), per-question daily dedupe, daily cap,
  lesson XP once and only when passed, perfect-quiz bonus once per day.
- **Mistakes**: recorded with frequency and options; resolved after 3 correct answers; confusion pairs counted.
- **SRS parity**: SQL mastery updates exactly match the TypeScript implementation.
- **Streaks & timezones**, invalid timezone fallback, daily challenges.
- **Reset progress**: erases only the caller's learning data, keeps the profile, leaves other users intact.
- **Leaderboard**: opt-in only, no emails.

Requirements: `psql` and a local Postgres. Set `PGHOST`, `PGUSER`, `PGPASSWORD` if not `localhost/postgres/postgres`.

## 3. Browser smoke tests — `npm run test:e2e`
46 Puppeteer checks against a production build (`npm run build && npm start -p 3100`). Supabase REST calls are
served from the seed content, so no network is needed. Checks: every page loads without JS errors on desktop and
mobile, guests are redirected from protected pages, the learning path locks lessons, vocabulary search, a full
lesson quiz with results, der/die/das options, dark mode, the offline message, the mobile menu, no horizontal
scrolling on phones, and the SEO/Android endpoints.

Build for it with:
```bash
NEXT_PUBLIC_SUPABASE_URL=http://supabase.test NEXT_PUBLIC_SUPABASE_ANON_KEY=test npm run build
NEXT_PUBLIC_SUPABASE_URL=http://supabase.test NEXT_PUBLIC_SUPABASE_ANON_KEY=test npx next start -p 3100 &
mkdir -p /tmp/e2e && npx tsx scripts/export-mock.ts   # writes /tmp/e2e/mock.json
npm run test:e2e
```
Set the Chrome path in `tests/e2e/smoke.mjs` if it is not `/usr/bin/google-chrome`.

## 4. Manual checks with your real Supabase project
These need your Google OAuth credentials, so they can't be automated here:
1. Sign up with Google → profile photo and name appear in the sidebar.
2. Complete lesson 1 with ≥70% → +25 XP, lesson 2 unlocks; reload → still unlocked.
3. Answer some questions wrong → they appear on **Mistakes**; practise them 3× correctly → they resolve.
4. Dashboard numbers match what you just did (questions, accuracy, XP, streak = 1).
5. Sign in on a phone → same progress.
6. Settings → Reset progress → type RESET → dashboard returns to zero; profile is kept.
7. Phone: turn on airplane mode → *Internet connection required* appears.
