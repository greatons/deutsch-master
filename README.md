# Deutsch Master

**German Made Simple. Grammar Made Natural.**

An online German learning platform (A1 → A2) focused on articles and cases: colour-coded der/die/das,
51 lessons in 10 units, a 1,043-noun vocabulary database, 15 quiz types, spaced repetition, adaptive
weakness detection, XP/levels/streaks/achievements, daily challenges, mistake tracking, analytics,
Google sign-in, and AdSense-ready banner slots. It runs on the web (Vercel) and on Android (Trusted Web Activity).
It is **online-only by design**: there is no offline mode and nothing is cached for offline use.

| | |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Recharts, Lucide, Framer Motion |
| Backend | Supabase (PostgreSQL, Auth with Google OAuth, Row Level Security, SQL functions) |
| Hosting | Vercel (web) · Android TWA (Play Store) |

## Quick start

```bash
npm install
cp .env.example .env.local        # fill in your Supabase URL + anon key
npm run dev                         # http://localhost:3000
```

You need a Supabase project with the migrations and seed applied and Google sign-in enabled — see the guides below.

## Guides

| Guide | What it covers |
|---|---|
| [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) | Create the project, run migrations + seed, enable Google OAuth |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Deploy to Vercel, environment variables, production checklist |
| [docs/ANDROID.md](docs/ANDROID.md) | Build and publish the Android app (Trusted Web Activity) |
| [docs/ADSENSE.md](docs/ADSENSE.md) | AdSense account, site verification, publisher/ad unit IDs, consent |
| [docs/TESTING.md](docs/TESTING.md) | Unit, database and browser tests |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the pieces fit: data model, XP rules, SRS, adaptive engine |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js development, production build, production server |
| `npm test` | Unit tests (quiz engine, grammar validity, XP, levels, streaks, SRS, analytics) |
| `npm run test:db` | Database tests on a local PostgreSQL that emulates Supabase (RLS, XP, reset…) |
| `npm run test:e2e` | Browser smoke tests against a running production build |
| `npm run validate:content` | Structural check of the 1,043-word vocabulary |
| `npm run seed:generate` | Regenerate `supabase/seed.sql` (+ JSON/CSV exports) from `src/content` |

## Project layout

```
src/
  app/                 Next.js routes
    page.tsx           Landing page (SEO, FAQ, JSON-LD)
    (app)/             App shell: dashboard, learn, lessons, quiz, vocabulary, grammar, gender,
                       daily, mistakes, progress, achievements, leaderboard, profile, settings
    (public)/          Privacy, terms, contact
    auth/callback/     Google OAuth code exchange
    sitemap.ts robots.ts manifest.ts .well-known/assetlinks.json ads.txt
  components/          AppShell, QuizPlayer, Flashcards, Charts, UI primitives, AdBanner
  content/             Vocabulary (part1–4.ts), units-a/b.ts, questions.ts → generate the seed
  lib/                 quiz engine, SRS, gamification, grammar tables, analytics, data layer
supabase/
  migrations/          Schema, RLS, SQL functions (complete_quiz, reset_progress, …)
  seed.sql             Generated content seed (units, lessons, vocabulary, questions, achievements)
  seed/vocabulary.*    JSON + CSV exports of the vocabulary for import/extension
tests/                 Vitest unit + DB tests, Puppeteer smoke test
android/               TWA (Bubblewrap) template
public/sw.js           No-cache service worker (offline message only)
```

## Content quality

All 1,043 nouns were written by hand with article, plural, translation and example sentence, and pass
structural validation (article ↔ gender consistency, no duplicates, example contains the noun). Generated
grammar questions are validated exhaustively by tests (every template × noun combination). Before a public
launch, have a native speaker review the vocabulary list (`supabase/seed/vocabulary.csv`) — automated checks
cannot judge naturalness of every example sentence.

To add words, **append** lines at the end of a category block in `src/content/vocabulary/part*.ts`
(IDs are derived from position, so inserting in the middle would shift IDs), then run `npm run seed:generate`
and re-run `supabase/seed.sql`.
