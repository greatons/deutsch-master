# Architecture

## Data flow
```
Browser / Android app
  ├─ reads lesson content (units, lessons, vocabulary, questions)  ──► Supabase REST (anon, read-only)
  ├─ sends contact messages                                         ──► Supabase REST (insert-only)
  └─ saves learning progress                                        ──► device only (localStorage key dm-progress-v1)
Next.js: static SEO pages (landing, grammar, gender, legal), sitemap/robots/manifest/ads.txt.
```
There are no accounts. `src/lib/local/engine.ts` is a pure function (`applyQuiz`) that applies every rule below to
the saved state; `src/lib/local/storage.ts` loads and saves it. On Android the WebView's storage is private to the
app, backups are disabled, and Android deletes it when the app is uninstalled.

## Saved progress (on the device)
XP and level, streaks, per-day activity, quiz sessions (last 300), lesson progress, mistakes (up to 1,000),
vocabulary mastery, topic accuracy and confusions, achievements, today's challenges, and the learner's optional
name, timezone and daily goal. Database tables hold only content: `levels, units, lessons, vocabulary, questions,
achievements, daily_challenges`, plus `contact_messages`.

## XP rules
| Event | XP |
|---|---|
| Correct answer (flashcard "knew it": 2) | +5, once per question per day, max 400/day from answers |
| Lesson passed (≥70%) for the first time | +25 |
| Perfect quiz (5+ questions) | +20, once per mode/lesson per day |
| Review session (5+ questions) | +15, once per day |
| Word newly mastered | +10 |
| Daily challenge | +20–30 each, +50 when all three are done |
| Achievement | 0–150 |

Levels: Anfänger 0 · Lernender 100 · Schüler 300 · Sprachentdecker 600 · Deutsch-Profi 1,000 · Wortmeister 1,600 ·
Grammatik-Held 2,400 · Sprachkünstler 3,500 · Meister 5,000 · Legende 7,000.

## Spaced repetition
Per word: ease (1.3–3.0), interval, repetitions, mastery 0–100. Fast correct (<6 s) = quality 5 (+25 mastery),
correct = 4 (+20), wrong = 1 (reps reset, due again in 10 min, −30 mastery). Intervals 1 → 3 → interval × ease days
(max 180). *Learned* = mastery ≥ 40; *mastered* = mastery ≥ 80 and 3+ repetitions.

Selection: words due for review fill up to 70% of a quiz first (highest priority first), then weighted sampling
favours new and frequently missed words; mastered words appear rarely.

## Adaptive learning
Every answer updates `grammar_mastery` for its topic (e.g. `case:akkusativ`, `gender:masculine`). Wrong answers
between two article/case forms also count a confusion (e.g. `confusion:das-der`, `confusion:dem-den`).
Weak areas = topics with 5+ answers and under 75% accuracy. The **personalised review** mixes due words,
targeted questions for the top confusions, and questions for the weakest topics.

## Lesson unlocking
Lessons unlock in order when the previous one is passed with ≥70%. The first lesson of a unit also unlocks once
80% of all earlier lessons are done. 

## Online-only
No offline storage of content (progress is saved on the device). `OnlineGuard` shows a blocking message when the browser goes
offline; `public/sw.js` has no cache and only returns the same message for offline navigations (the Android app has its own offline page in `mobile/www/offline.html`).
