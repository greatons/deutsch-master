# Testing

## 1. Unit tests — `npm test`
69 tests (Vitest) for the pure logic in `src/lib` and `src/content`:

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
- **On-device progress engine** (16 tests): XP per answer, same-day dedupe, 400 XP cap, lesson XP once, perfect bonus once a day,
  mistakes and confusions, SRS updates, streaks in the learner's timezone, daily challenges, reset, “I know this word”, safe restore of saved data.

## 2. Database tests — `npm run test:db`
7 tests against a real PostgreSQL 14+ that emulates Supabase (`tests/db/supabase-bootstrap.sql` creates the
`anon`/`authenticated` roles and `auth.uid()`). The script creates a throwaway database, applies all migrations and
the seed, then checks: all content is readable by the public, the public cannot change content, contact messages
can be sent but not read, no account/progress tables or functions remain, and RLS is on for every table.

Requirements: `psql` and a local Postgres. Set `PGHOST`, `PGUSER`, `PGPASSWORD` if not `localhost/postgres/postgres`.

## 3. Browser smoke tests — `npm run test:e2e`
53 Puppeteer checks against a production build. Supabase REST calls are served from the seed content, so no network
is needed. Checks: every page loads without JS errors on desktop and mobile, the dashboard opens without sign-in,
later lessons are locked for a new learner, a full lesson quiz with results, progress is saved on the device and
survives a reload, Settings → Reset clears it, pages work with the Android app's user agent, der/die/das options,
dark mode, the offline message, the mobile menu, no horizontal scrolling on phones, and the SEO endpoints.

Build for it with:
```bash
NEXT_PUBLIC_SUPABASE_URL=http://supabase.test NEXT_PUBLIC_SUPABASE_ANON_KEY=test npm run build
NEXT_PUBLIC_SUPABASE_URL=http://supabase.test NEXT_PUBLIC_SUPABASE_ANON_KEY=test npx next start -p 3100 &
mkdir -p /tmp/e2e && npx tsx scripts/export-mock.ts   # writes /tmp/e2e/mock.json
npm run test:e2e
```
Set the Chrome path in `tests/e2e/smoke.mjs` if it is not `/usr/bin/google-chrome`.

## 4. Manual checks on the live site
1. Open the site → finish lesson 1 with ≥70% → +25 XP, lesson 2 unlocks; reload → still unlocked.
2. Answer some questions wrong → they appear on **Mistakes**; practise them 3× correctly → they resolve.
3. Dashboard numbers match what you just did (questions, accuracy, XP, streak = 1).
4. Settings → Reset progress → type RESET → dashboard returns to zero.
5. Android test app: do a lesson, close and reopen → progress kept; uninstall and reinstall → progress gone.
6. Phone in airplane mode → *Internet connection required* appears.
