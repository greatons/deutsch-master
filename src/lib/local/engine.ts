/**
 * Local progress engine. All learning progress lives on the learner's device (localStorage).
 * This module is pure (no browser APIs): it takes the saved state and returns a new one,
 * so the rules can be unit-tested. It applies the same rules the server used to enforce:
 * XP per answer (once per question per day, daily cap), lesson XP on first pass, perfect-quiz
 * and review bonuses, SM-2 spaced repetition, streaks in the learner's timezone, mistakes,
 * confusion tracking, daily challenges and achievements.
 */
import type { AnsweredQuestion, MasteryRow, MistakeRow, QuizMode } from '../types';
import type { DailyActivity, SessionRow } from '../analytics';
import { ACHIEVEMENTS, XP, addDays, levelForXp, localDate } from '../gamification';
import { DAILY_CHALLENGES } from '../challenges';
import { applySrs } from '../srs';

export const STATE_VERSION = 1;

export interface LearnerSettings { displayName: string; timezone: string; dailyGoalXp: number }

export interface LocalState {
  version: number;
  installId: string;
  createdAt: string;
  settings: LearnerSettings;
  progress: { xpTotal: number; level: number; currentStreak: number; longestStreak: number; lastActiveDate: string | null; totalSeconds: number };
  /** Per-day counters used for the daily XP cap and once-per-day bonuses. */
  today: { date: string; answerXp: number; correctKeys: string[]; perfectRefs: string[]; reviewDone: boolean; bonusDone: boolean };
  daily: Record<string, DailyActivity>;
  sessions: SessionRow[];
  lessons: Record<string, { completed_at: string | null; best_score: number; attempts: number }>;
  mistakes: MistakeRow[];
  mastery: Record<string, MasteryRow>;
  grammar: Record<string, { correct: number; total: number }>;
  achievements: Record<string, string>;
  challenges: { date: string; items: { code: string; progress: number; target: number; completed_at: string | null }[] };
  counters: { quizzes: number; answers: number; articleTotal: number; articleCorrect: number; mistakesFixed: number };
  nextId: number;
}

export interface QuizResult {
  session_id: string; total: number; correct: number; score: number;
  xp: { answers: number; lesson: number; perfect: number; review: number; mastery: number; challenges: number; daily_bonus: number; achievements: number; total: number };
  answer_cap_reached: boolean; xp_total: number; level_before: number; level_after: number; streak: number; longest_streak: number;
  lesson_passed: boolean; lesson_first_completion: boolean; new_words: number; newly_mastered: number;
  new_achievements: string[]; completed_challenges: string[];
}

export interface QuizInput {
  mode: QuizMode;
  answers: AnsweredQuestion[];
  durationSeconds: number;
  lessonId?: string | null;
  lessonUnitId?: string | null;
  lessonXp?: number;
  /** Lesson ids of the Nominativ–Genitiv units, for the Case Champion achievement. */
  caseLessonIds?: string[];
}

const MAX_SESSIONS = 300;
const MAX_MISTAKES = 1000;
const CONFUSABLE = new Set(['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines',
  'kein', 'keine', 'keinen', 'keinem', 'keiner', 'nominativ', 'akkusativ', 'dativ', 'genitiv', 'masculine', 'feminine', 'neuter']);

export function safeTimezone(tz: string | undefined | null): string {
  if (!tz) return 'UTC';
  try { new Intl.DateTimeFormat('en-CA', { timeZone: tz }); return tz; } catch { return 'UTC'; }
}

export function newState(now: Date, timezone: string, installId: string): LocalState {
  const tz = safeTimezone(timezone);
  return {
    version: STATE_VERSION,
    installId,
    createdAt: now.toISOString(),
    settings: { displayName: '', timezone: tz, dailyGoalXp: 50 },
    progress: { xpTotal: 0, level: 1, currentStreak: 0, longestStreak: 0, lastActiveDate: null, totalSeconds: 0 },
    today: { date: localDate(now, tz), answerXp: 0, correctKeys: [], perfectRefs: [], reviewDone: false, bonusDone: false },
    daily: {}, sessions: [], lessons: {}, mistakes: [], mastery: {}, grammar: {}, achievements: {},
    challenges: { date: '', items: [] },
    counters: { quizzes: 0, answers: 0, articleTotal: 0, articleCorrect: 0, mistakesFixed: 0 },
    nextId: 1,
  };
}

/** Learning data is wiped; the install id, start date and settings are kept. */
export function resetState(s: LocalState, now: Date): LocalState {
  const fresh = newState(now, s.settings.timezone, s.installId);
  return { ...fresh, createdAt: s.createdAt, settings: { ...s.settings } };
}

function clone<T>(x: T): T { return JSON.parse(JSON.stringify(x)) as T; }

function todayOf(s: LocalState, now: Date) { return localDate(now, safeTimezone(s.settings.timezone)); }

function rollToday(s: LocalState, today: string) {
  if (s.today.date !== today) s.today = { date: today, answerXp: 0, correctKeys: [], perfectRefs: [], reviewDone: false, bonusDone: false };
}

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Three challenges per local day, chosen deterministically per install. */
export function ensureChallenges(s: LocalState, today: string) {
  if (s.challenges.date === today && s.challenges.items.length) return;
  const picked = [...DAILY_CHALLENGES].sort((a, b) => hash(s.installId + today + a.code) - hash(s.installId + today + b.code)).slice(0, 3);
  s.challenges = { date: today, items: picked.map((c) => ({ code: c.code, progress: 0, target: c.target, completed_at: null })) };
}

/** Today's challenges (creates them if needed). Returns a new state if anything changed. */
export function challengesFor(state: LocalState, now: Date): { state: LocalState; changed: boolean } {
  const today = todayOf(state, now);
  if (state.challenges.date === today && state.challenges.items.length) return { state, changed: false };
  const s = clone(state);
  ensureChallenges(s, today);
  return { state: s, changed: true };
}

const DEFAULT_MASTERY = (vocabId: number, now: Date): MasteryRow => ({
  vocab_id: vocabId, ease: 2.5, interval_days: 0, repetitions: 0, mastery: 0, correct_count: 0, incorrect_count: 0,
  due_at: now.toISOString(), last_reviewed: null, mastered_at: null,
});

export function applyQuiz(state: LocalState, input: QuizInput, now: Date = new Date()): { state: LocalState; result: QuizResult } {
  if (!input.answers.length) throw new Error('answers required');
  const s = clone(state);
  const nowIso = now.toISOString();
  const today = todayOf(s, now);
  rollToday(s, today);
  ensureChallenges(s, today);
  const duration = Math.min(Math.max(Math.round(input.durationSeconds || 0), 0), 7200);
  const correctToday = new Set(s.today.correctKeys);

  let total = 0; let correct = 0; let answerXp = 0;
  let newWords = 0; let newlyMastered = 0; let mistakesFixed = 0;

  for (const a of input.answers.slice(0, 100)) {
    const q = a.question;
    const key = q.key;
    if (!key) continue;
    const isCorrect = a.selected.trim().toLowerCase() === q.answer.trim().toLowerCase();
    total++;
    if (isCorrect) correct++;
    s.counters.answers++;
    if (q.type === 'article') { s.counters.articleTotal++; if (isCorrect) s.counters.articleCorrect++; }

    // XP: once per question per local day, capped per day.
    if (isCorrect && !correctToday.has(key)) {
      const amount = q.type === 'flashcard' ? XP.flashcardKnown : XP.correctAnswer;
      if (s.today.answerXp + answerXp + amount <= XP.dailyAnswerCap) answerXp += amount;
    }
    if (isCorrect) correctToday.add(key);

    // Mistakes
    const existing = s.mistakes.find((m) => m.question_key === key);
    if (!isCorrect) {
      if (existing) {
        Object.assign(existing, { frequency: existing.frequency + 1, correct_streak: 0, selected_answer: a.selected, options: q.options, last_seen: nowIso, resolved_at: null });
      } else {
        s.mistakes.push({
          id: s.nextId++, question_key: key, question_type: q.type, vocab_id: q.vocabId ?? null, question_id: q.questionId ?? null,
          prompt: q.prompt, sentence: q.sentence ?? null, translation: q.translation ?? null, correct_answer: q.answer,
          selected_answer: a.selected, options: q.options, category: q.category, explanation: q.explanation ?? null,
          frequency: 1, correct_streak: 0, first_seen: nowIso, last_seen: nowIso, resolved_at: null,
        });
      }
      const sel = a.selected.toLowerCase(); const cor = q.answer.toLowerCase();
      if (CONFUSABLE.has(sel) && CONFUSABLE.has(cor)) {
        const cat = `confusion:${[sel, cor].sort().join('-')}`;
        const g = s.grammar[cat] ?? { correct: 0, total: 0 };
        s.grammar[cat] = { correct: g.correct, total: g.total + 1 };
      }
    } else if (existing && !existing.resolved_at) {
      existing.correct_streak += 1;
      existing.last_seen = nowIso;
      if (existing.correct_streak >= 3) existing.resolved_at = nowIso;
      if (input.mode === 'mistakes') { mistakesFixed++; s.counters.mistakesFixed++; }
    }

    // Topic mastery
    const g = s.grammar[q.category] ?? { correct: 0, total: 0 };
    s.grammar[q.category] = { correct: g.correct + (isCorrect ? 1 : 0), total: g.total + 1 };

    // Spaced repetition
    if (q.vocabId) {
      const id = String(q.vocabId);
      const m = s.mastery[id] ?? DEFAULT_MASTERY(q.vocabId, now);
      const quality = !isCorrect ? 1 : a.timeMs > 0 && a.timeMs < 6000 ? 5 : 4;
      const n = applySrs({ ease: Number(m.ease), intervalDays: m.interval_days, repetitions: m.repetitions, mastery: m.mastery }, quality);
      if (isCorrect && m.correct_count === 0) newWords++;
      const masteredNow = n.mastery >= 80 && n.repetitions >= 3;
      if (masteredNow && !m.mastered_at) newlyMastered++;
      s.mastery[id] = {
        ...m, ease: n.ease, interval_days: n.intervalDays, repetitions: n.repetitions, mastery: n.mastery,
        correct_count: m.correct_count + (isCorrect ? 1 : 0), incorrect_count: m.incorrect_count + (isCorrect ? 0 : 1),
        due_at: new Date(now.getTime() + (n.intervalDays === 0 ? 10 * 60 * 1000 : n.intervalDays * 86400000)).toISOString(),
        last_reviewed: nowIso, mastered_at: masteredNow ? (m.mastered_at ?? nowIso) : null,
      };
    }
  }
  if (total === 0) throw new Error('no valid answers');
  s.today.correctKeys = [...correctToday];

  const score = Math.round((correct / total) * 1000) / 1000;
  const perfect = total >= XP.perfectMinQuestions && correct === total;

  // Lesson completion
  let lessonPassed = false; let firstCompletion = false; let lessonXp = 0;
  if (input.lessonId) {
    lessonPassed = score >= XP.lessonPassScore;
    const lp = s.lessons[input.lessonId];
    firstCompletion = lessonPassed && !lp?.completed_at;
    s.lessons[input.lessonId] = {
      completed_at: lp?.completed_at ?? (lessonPassed ? nowIso : null),
      best_score: Math.max(lp?.best_score ?? 0, score),
      attempts: (lp?.attempts ?? 0) + 1,
    };
    if (firstCompletion) lessonXp = input.lessonXp ?? XP.lessonFirstCompletion;
  }

  let perfectXp = 0;
  const ref = `${input.mode}:${input.lessonId ?? ''}`;
  if (perfect && !s.today.perfectRefs.includes(ref)) { perfectXp = XP.perfectQuizBonus; s.today.perfectRefs.push(ref); }

  let reviewXp = 0;
  if ((input.mode === 'mistakes' || input.mode === 'review') && total >= 5 && !s.today.reviewDone) { reviewXp = XP.reviewSession; s.today.reviewDone = true; }

  const masteryXp = newlyMastered * XP.wordMastered;
  s.today.answerXp += answerXp;
  const sessionXp = answerXp + lessonXp + perfectXp + reviewXp + masteryXp;

  // Streak (learner's own timezone)
  const p = s.progress;
  const levelBefore = p.level;
  const streak = p.lastActiveDate === today ? p.currentStreak : p.lastActiveDate === addDays(today, -1) ? p.currentStreak + 1 : 1;
  const longest = Math.max(p.longestStreak, streak);

  // Daily challenges
  let challengeXp = 0; let bonusXp = 0;
  const done: string[] = [];
  for (const item of s.challenges.items) {
    if (item.completed_at) continue;
    const def = DAILY_CHALLENGES.find((c) => c.code === item.code);
    if (!def) continue;
    const amount = ({
      questions_answered: total,
      correct_answers: correct,
      new_words: newWords,
      mistakes_reviewed: mistakesFixed,
      lesson_completed: lessonPassed ? 1 : 0,
      akkusativ_lesson: lessonPassed && input.lessonUnitId === 'a1-u3' ? 1 : 0,
      dativ_lesson: lessonPassed && input.lessonUnitId === 'a1-u4' ? 1 : 0,
      mixed_80: input.mode === 'mixed' && total >= 10 && score >= 0.8 ? 1 : 0,
      perfect_quiz: perfect ? 1 : 0,
      timed_session: input.mode === 'timed' ? 1 : 0,
      xp_earned: sessionXp,
    } as Record<string, number>)[def.metric] ?? 0;
    if (amount > 0) {
      item.progress = Math.min(item.target, item.progress + amount);
      if (item.progress >= item.target) { item.completed_at = nowIso; challengeXp += def.xp; done.push(item.code); }
    }
  }
  if (done.length && s.challenges.items.every((i) => i.completed_at) && !s.today.bonusDone) {
    bonusXp = XP.dailyAllChallengesBonus;
    s.today.bonusDone = true;
  }

  let xpTotal = p.xpTotal + sessionXp + challengeXp + bonusXp;
  s.counters.quizzes++;

  // Achievements
  const masteryRows = Object.values(s.mastery);
  const completedLessons = Object.values(s.lessons).filter((l) => l.completed_at).length;
  const caseIds = input.caseLessonIds ?? [];
  const earned: Record<string, boolean> = {
    first_quiz: s.counters.quizzes >= 1,
    first_lesson: completedLessons >= 1,
    first_perfect: perfect,
    words_100: masteryRows.filter((m) => m.mastery >= 40).length >= 100,
    streak_7: streak >= 7,
    streak_30: streak >= 30,
    article_master: s.counters.articleTotal >= 100 && s.counters.articleCorrect / s.counters.articleTotal >= 0.9,
    case_champion: caseIds.length > 0 && caseIds.every((id) => s.lessons[id]?.completed_at),
    questions_500: s.counters.answers >= 500,
    vocab_expert: masteryRows.filter((m) => m.mastered_at).length >= 300,
    mistake_fixer: s.counters.mistakesFixed >= 25,
    xp_1000: xpTotal >= 1000,
  };
  const newAch = ACHIEVEMENTS.filter((a) => earned[a.code] && !s.achievements[a.code]).map((a) => a.code);
  let achXp = 0;
  for (const code of newAch) {
    s.achievements[code] = nowIso;
    achXp += ACHIEVEMENTS.find((a) => a.code === code)?.xp ?? 0;
  }
  xpTotal += achXp;
  // The 1,000 XP achievement can also be reached through achievement XP.
  if (xpTotal >= 1000 && !s.achievements.xp_1000) { s.achievements.xp_1000 = nowIso; newAch.push('xp_1000'); }

  const levelAfter = levelForXp(xpTotal).level;
  const totalXpThisQuiz = sessionXp + challengeXp + bonusXp + achXp;
  s.progress = { xpTotal, level: levelAfter, currentStreak: streak, longestStreak: longest, lastActiveDate: today, totalSeconds: p.totalSeconds + duration };

  const sessionId = `${now.getTime().toString(36)}-${s.nextId++}`;
  s.sessions.unshift({ id: sessionId, mode: input.mode, lesson_id: input.lessonId ?? null, total, correct, score, duration_seconds: duration, xp_earned: totalXpThisQuiz, completed_at: nowIso });
  s.sessions = s.sessions.slice(0, MAX_SESSIONS);

  const d = s.daily[today] ?? { activity_date: today, xp: 0, questions: 0, correct: 0, seconds: 0, sessions: 0 };
  s.daily[today] = { activity_date: today, xp: d.xp + totalXpThisQuiz, questions: d.questions + total, correct: d.correct + correct, seconds: d.seconds + duration, sessions: d.sessions + 1 };

  if (s.mistakes.length > MAX_MISTAKES) {
    // Drop the oldest resolved mistakes first, then the oldest open ones.
    s.mistakes.sort((a, b) => Number(!!a.resolved_at) - Number(!!b.resolved_at) || +new Date(b.last_seen) - +new Date(a.last_seen));
    s.mistakes = s.mistakes.slice(0, MAX_MISTAKES);
  }

  return {
    state: s,
    result: {
      session_id: sessionId, total, correct, score,
      xp: { answers: answerXp, lesson: lessonXp, perfect: perfectXp, review: reviewXp, mastery: masteryXp, challenges: challengeXp, daily_bonus: bonusXp, achievements: achXp, total: totalXpThisQuiz },
      answer_cap_reached: s.today.answerXp >= XP.dailyAnswerCap,
      xp_total: xpTotal, level_before: levelBefore, level_after: levelAfter, streak, longest_streak: longest,
      lesson_passed: lessonPassed, lesson_first_completion: firstCompletion, new_words: newWords, newly_mastered: newlyMastered,
      new_achievements: newAch, completed_challenges: done,
    },
  };
}

/** "I know this word": marks it mastered without XP (prevents farming) and resolves its mistakes. */
export function markMastered(state: LocalState, vocabId: number, now: Date = new Date()): LocalState {
  const s = clone(state);
  const id = String(vocabId);
  const m = s.mastery[id] ?? DEFAULT_MASTERY(vocabId, now);
  const nowIso = now.toISOString();
  s.mastery[id] = {
    ...m, repetitions: Math.max(m.repetitions, 3), mastery: 100, interval_days: Math.max(m.interval_days, 30),
    due_at: new Date(now.getTime() + 30 * 86400000).toISOString(), last_reviewed: nowIso, mastered_at: m.mastered_at ?? nowIso,
  };
  for (const x of s.mistakes) if (x.vocab_id === vocabId && !x.resolved_at) x.resolved_at = nowIso;
  return s;
}

export function resolveMistakeIn(state: LocalState, id: number, now: Date = new Date()): LocalState {
  const s = clone(state);
  const m = s.mistakes.find((x) => x.id === id);
  if (m && !m.resolved_at) m.resolved_at = now.toISOString();
  return s;
}

/** Restores a parsed object into a valid state, filling anything missing (forward-compatible). */
export function normaliseState(raw: unknown, now: Date, fallbackTz: string, makeId: () => string): LocalState {
  const base = newState(now, fallbackTz, makeId());
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<LocalState>;
  if (r.version !== STATE_VERSION) return base;
  return {
    ...base, ...r,
    settings: { ...base.settings, ...(r.settings ?? {}), timezone: safeTimezone(r.settings?.timezone ?? base.settings.timezone) },
    progress: { ...base.progress, ...(r.progress ?? {}) },
    today: { ...base.today, ...(r.today ?? {}) },
    counters: { ...base.counters, ...(r.counters ?? {}) },
    challenges: r.challenges ?? base.challenges,
  } as LocalState;
}
