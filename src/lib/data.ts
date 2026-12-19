'use client';
/**
 * Data layer.
 * - Lesson content (units, lessons, vocabulary, questions, achievements) loads live from Supabase,
 *   so the app needs an internet connection. It is kept in memory for the current visit only.
 * - Learning progress is saved on this device only (see lib/local). There are no accounts.
 */
import { getSupabase } from './supabase/client';
import type { BankQuestion, GrammarStat, Lesson, MasteryRow, MistakeRow, Unit, VocabItem, AnsweredQuestion, QuizMode } from './types';
import type { DailyActivity, SessionRow } from './analytics';
import { loadState, saveState } from './local/storage';
import { applyQuiz, challengesFor, markMastered, resetState, resolveMistakeIn, type LearnerSettings, type QuizResult } from './local/engine';
import { DAILY_CHALLENGES } from './challenges';

export type { QuizResult };

export class OfflineError extends Error {
  constructor() { super('Internet connection required. Please reconnect to continue learning.'); }
}

const memo = new Map<string, Promise<unknown>>();
function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  if (!memo.has(key)) {
    const p = fn().catch((e) => { memo.delete(key); throw e; });
    memo.set(key, p);
  }
  return memo.get(key) as Promise<T>;
}

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (typeof navigator !== 'undefined' && !navigator.onLine) throw new OfflineError();
  if (res.error) {
    if (/fetch|network/i.test(res.error.message)) throw new OfflineError();
    throw new Error(res.error.message);
  }
  return res.data as T;
}

/** PostgREST returns at most 1000 rows per request; page through larger tables. */
async function fetchAll<T>(build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    const rows = check(await build(from, from + size - 1));
    out.push(...rows);
    if (rows.length < size) break;
  }
  return out;
}

// ---------------- Online content ----------------
export const getVocabulary = () => cached('vocab', () =>
  fetchAll<VocabItem>((a, b) => getSupabase().from('vocabulary').select('*').order('id').range(a, b)));

export const getUnits = () => cached('units', async () => {
  const sb = getSupabase();
  const [units, lessons] = await Promise.all([
    sb.from('units').select('*').order('position'),
    sb.from('lessons').select('*').order('position'),
  ]);
  const u = check(units) as Unit[];
  const l = check(lessons) as Lesson[];
  return u.map((unit) => ({ ...unit, lessons: l.filter((x) => x.unit_id === unit.id) }));
});

export const getBank = () => cached('bank', async () =>
  check(await getSupabase().from('questions').select('*')) as BankQuestion[]);

export const getAchievementDefs = () => cached('achievements', async () =>
  check(await getSupabase().from('achievements').select('*').order('sort')) as { code: string; title: string; description: string; icon: string; xp_reward: number }[]);

export async function sendContactMessage(input: { name: string; email: string; message: string }) {
  check(await getSupabase().from('contact_messages').insert({ name: input.name, email: input.email, message: input.message }));
}

// ---------------- Progress on this device ----------------
export interface Profile { display_name: string; timezone: string; daily_goal_xp: number; created_at: string }
export interface Progress { xp_total: number; level: number; current_streak: number; longest_streak: number; last_active_date: string | null; total_seconds: number }

export async function getProfile(): Promise<Profile> {
  const s = loadState();
  return { display_name: s.settings.displayName, timezone: s.settings.timezone, daily_goal_xp: s.settings.dailyGoalXp, created_at: s.createdAt };
}

export async function getProgress(): Promise<Progress> {
  const p = loadState().progress;
  return { xp_total: p.xpTotal, level: p.level, current_streak: p.currentStreak, longest_streak: p.longestStreak, last_active_date: p.lastActiveDate, total_seconds: p.totalSeconds };
}

export async function getMastery(): Promise<Map<number, MasteryRow>> {
  return new Map(Object.values(loadState().mastery).map((m) => [m.vocab_id, m]));
}

export async function getGrammarStats(): Promise<GrammarStat[]> {
  return Object.entries(loadState().grammar).map(([category, g]) => ({ category, ...g }));
}

export async function getMistakes(): Promise<MistakeRow[]> {
  return [...loadState().mistakes].sort((a, b) => +new Date(b.last_seen) - +new Date(a.last_seen));
}

export async function getLessonProgress() {
  return Object.entries(loadState().lessons).map(([lesson_id, l]) => ({ lesson_id, ...l }));
}

export async function getUserAchievements() {
  return Object.entries(loadState().achievements).map(([achievement_code, unlocked_at]) => ({ achievement_code, unlocked_at }));
}

export async function getActivity(): Promise<DailyActivity[]> {
  return Object.values(loadState().daily).sort((a, b) => b.activity_date.localeCompare(a.activity_date));
}

export async function getSessions(): Promise<SessionRow[]> {
  return loadState().sessions;
}

export interface DailyChallenge { challenge_code: string; title: string; description: string; progress: number; target: number; xp_reward: number; completed_at: string | null; challenge_date: string }
export async function getDailyChallenges(): Promise<DailyChallenge[]> {
  const { state, changed } = challengesFor(loadState(), new Date());
  if (changed) saveState(state);
  return state.challenges.items.map((i) => {
    const d = DAILY_CHALLENGES.find((c) => c.code === i.code)!;
    return { challenge_code: i.code, title: d.title, description: d.description, progress: i.progress, target: i.target, xp_reward: d.xp, completed_at: i.completed_at, challenge_date: state.challenges.date };
  });
}

export async function submitQuiz(mode: QuizMode, answers: AnsweredQuestion[], durationSeconds: number, lessonId?: string): Promise<QuizResult> {
  let lessonUnitId: string | null = null;
  let lessonXp: number | undefined;
  let caseLessonIds: string[] = [];
  try {
    const units = await getUnits();
    const lessons = units.flatMap((u) => u.lessons ?? []);
    const lesson = lessons.find((l) => l.id === lessonId);
    lessonUnitId = lesson?.unit_id ?? null;
    lessonXp = lesson?.xp_reward;
    caseLessonIds = lessons.filter((l) => ['a1-u2', 'a1-u3', 'a1-u4', 'a1-u5'].includes(l.unit_id)).map((l) => l.id);
  } catch { /* lesson details are optional for scoring */ }
  const { state, result } = applyQuiz(loadState(), { mode, answers, durationSeconds, lessonId: lessonId ?? null, lessonUnitId, lessonXp, caseLessonIds });
  saveState(state);
  return result;
}

export async function resolveMistake(id: number) {
  saveState(resolveMistakeIn(loadState(), id));
}

export async function markVocabMastered(vocabId: number) {
  saveState(markMastered(loadState(), vocabId));
}

export async function updateSettings(patch: Partial<LearnerSettings>) {
  const s = loadState();
  saveState({ ...s, settings: { ...s.settings, ...patch } });
}

export async function resetProgress() {
  saveState(resetState(loadState(), new Date()));
}
