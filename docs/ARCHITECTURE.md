# Architecture

## Data flow
```
Browser (Next.js client pages)
  ├─ reads content (units, lessons, vocabulary, questions)  ──► Supabase REST (anon, RLS: public read)
  ├─ reads own progress (RLS: user_id = auth.uid())         ──► Supabase REST
  └─ writes ONLY via SQL functions                           ──► complete_quiz / mark_vocab_mastered /
                                                                 reset_progress / get_daily_challenges
Next.js server: /auth/callback (OAuth code exchange), middleware (session refresh + route protection),
static SEO pages (landing, grammar, gender, legal), sitemap/robots/manifest/assetlinks/ads.txt.
```
Questions are generated in the browser (fast, no round trips); `complete_quiz` re-derives the correct answer
from the database for every vocabulary and bank question, so clients can't forge results.

## Tables
Content: `levels, units, lessons, vocabulary, questions, achievements, daily_challenges`.
User: `profiles, user_progress (XP, level, streaks), xp_events (XP ledger), daily_activity (learning history,
streak calendar), lesson_progress, quiz_sessions, user_answers, user_mistakes, vocabulary_mastery,
grammar_mastery, user_achievements, user_daily_challenges`, plus `contact_messages`.

## XP rules (server-enforced)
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
80% of all earlier lessons are done. Guests can preview the first lesson of each unit and take 3 quizzes per day
(not saved).

## Online-only
No offline storage of content or progress. `OnlineGuard` shows a blocking message when the browser goes
offline; `public/sw.js` has no cache and only returns the same message for offline navigations (required for
Android installability).
