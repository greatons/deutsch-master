# Deutsch Master

**German Made Simple. Grammar Made Natural.**

An online German learning platform (A1 → A2) focused on articles and cases: colour-coded der/die/das,
51 lessons in 10 units, a 1,043-noun vocabulary database, 15 quiz types, spaced repetition, adaptive
weakness detection, XP/levels/streaks/achievements, daily challenges, mistake tracking, analytics
and AdSense-ready banner slots. It runs on the web (Vercel) and on Android (Capacitor).

- **No sign-up.** Learning progress is saved on the learner's device only (browser storage, or the Android app's
  private storage, which Android deletes when the app is uninstalled).
- **Online-only by design.** Lessons and vocabulary load live from Supabase; nothing is cached for offline use.

| | |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Recharts, Lucide, Framer Motion |
| Backend | Supabase (PostgreSQL, Row Level Security) for lesson content and contact messages |
| Hosting | Vercel (web) · Android app built on GitHub Actions (Play Store) |

## Quick start

```bash
npm install
cp .env.example .env.local        # fill in your Supabase URL + anon key
npm run dev                         # http://localhost:3000
```

You need a Supabase project with the migrations and seed applied — see the guides below.

## Guides

| Guide | What it covers |
|---|---|
| [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) | Create the project, run migrations + seed |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Deploy to Vercel, environment variables, production checklist |
| [docs/ANDROID.md](docs/ANDROID.md) | Build the Android app on GitHub and publish it on Google Play |
| [docs/ADSENSE.md](docs/ADSENSE.md) | AdSense account, site verification, publisher/ad unit IDs, consent |
| [docs/TESTING.md](docs/TESTING.md) | Unit, database and browser tests |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the pieces fit: on-device progress, XP rules, SRS, adaptive engine |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js development, production build, production server |
| `npm test` | Unit tests (quiz engine, grammar validity, on-device progress, XP, levels, streaks, SRS, analytics) |
| `npm run test:db` | Database tests on a local PostgreSQL that emulates Supabase (public content, contact form, RLS) |
| `npm run test:e2e` | Browser smoke tests against a running production build |
| `npm run validate:content` | Structural check of the 1,043-word vocabulary |
| `npm run seed:generate` | Regenerate `supabase/seed.sql` (+ JSON/CSV exports) from `src/content` |

## Project layout

```
src/
  app/                 Next.js routes
    page.tsx           Landing page (SEO, FAQ, JSON-LD)
    (app)/             App shell: dashboard, learn, lessons, quiz, vocabulary, grammar, gender,
                       daily, mistakes, progress, achievements, profile, settings
    (public)/          Privacy, terms, contact
    sitemap.ts robots.ts manifest.ts ads.txt
  components/          AppShell, QuizPlayer, Flashcards, Charts, UI primitives, AdBanner
  content/             Vocabulary (part1–4.ts), units-a/b.ts, questions.ts → generate the seed
  lib/
    local/             On-device progress engine (XP, streaks, SRS, mistakes, challenges) + storage
    quiz/              Question generation and adaptive selection
    data.ts            Content from Supabase + progress from the device
supabase/
  migrations/          Schema + RLS; 20261219… removes the old account tables
  seed.sql, seed-parts/  Generated content seed (whole, or split into 4 smaller files)
  seed/vocabulary.*    JSON + CSV exports of the vocabulary
mobile/                Android app (Capacitor): config, offline page, android/ project
.github/workflows/     "Build Android app" cloud build
tests/                 Vitest unit + DB tests, Puppeteer smoke test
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
