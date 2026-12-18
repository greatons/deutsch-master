'use client';
/**
 * Online-only data layer. Everything is loaded live from Supabase; results are memoised in memory
 * for the current page session only (nothing is persisted for offline use).
 */
import { getSupabase } from './supabase/client';
import type { BankQuestion, GrammarStat, Lesson, MasteryRow, MistakeRow, QuizQuestion, Unit, VocabItem, AnsweredQuestion, QuizMode } from './types';
import type { DailyActivity, SessionRow } from './analytics';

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
export function invalidateUserData() {
  for (const k of [...memo.keys()]) if (k.startsWith('user:')) memo.delete(k);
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

// ---------------- Public content ----------------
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

// ---------------- User data (RLS-protected) ----------------
export interface Profile {
  id: string; display_name: string | null; email: string | null; avatar_url: string | null; timezone: string;
  daily_goal_xp: number; theme: 'system' | 'light' | 'dark'; show_on_leaderboard: boolean; leaderboard_name: string | null; created_at: string;
}
export interface Progress { xp_total: number; level: number; current_streak: number; longest_streak: number; last_active_date: string | null; total_seconds: number }

export const getProfile = () => cached('user:profile', async () =>
  check(await getSupabase().from('profiles').select('*').maybeSingle()) as Profile | null);

export const getProgress = () => cached('user:progress', async () =>
  (check(await getSupabase().from('user_progress').select('*').maybeSingle()) as Progress | null)
  ?? { xp_total: 0, level: 1, current_streak: 0, longest_streak: 0, last_active_date: null, total_seconds: 0 });

export const getMastery = () => cached('user:mastery', async () => {
  const rows = await fetchAll<MasteryRow>((a, b) => getSupabase().from('vocabulary_mastery').select('*').range(a, b));
  return new Map(rows.map((r) => [r.vocab_id, { ...r, ease: Number(r.ease) }]));
});

export const getGrammarStats = () => cached('user:grammar', async () =>
  check(await getSupabase().from('grammar_mastery').select('category, correct, total')) as GrammarStat[]);

export const getMistakes = () => cached('user:mistakes', async () =>
  check(await getSupabase().from('user_mistakes').select('*').order('last_seen', { ascending: false }).limit(1000)) as MistakeRow[]);

export const getLessonProgress = () => cached('user:lessons', async () =>
  check(await getSupabase().from('lesson_progress').select('lesson_id, completed_at, best_score, attempts')) as { lesson_id: string; completed_at: string | null; best_score: number; attempts: number }[]);

export const getUserAchievements = () => cached('user:achievements', async () =>
  check(await getSupabase().from('user_achievements').select('achievement_code, unlocked_at')) as { achievement_code: string; unlocked_at: string }[]);

export const getActivity = () => cached('user:activity', async () =>
  check(await getSupabase().from('daily_activity').select('*').order('activity_date', { ascending: false }).limit(400)) as DailyActivity[]);

export const getSessions = () => cached('user:sessions', async () =>
  check(await getSupabase().from('quiz_sessions').select('*').order('completed_at', { ascending: false }).limit(200)) as SessionRow[]);

export interface DailyChallenge { challenge_code: string; title: string; description: string; progress: number; target: number; xp_reward: number; completed_at: string | null; challenge_date: string }
export const getDailyChallenges = () => cached('user:daily', async () =>
  check(await getSupabase().rpc('get_daily_challenges')) as DailyChallenge[]);

export interface LeaderRow { rank: number; name: string; xp: number; level: number; is_me: boolean }
export const getLeaderboard = (period: 'week' | 'all') => cached(`user:leader:${period}`, async () =>
  check(await getSupabase().rpc('get_leaderboard', { p_period: period })) as LeaderRow[]);

// ---------------- Mutations ----------------
export interface QuizResult {
  session_id: string; total: number; correct: number; score: number;
  xp: { answers: number; lesson: number; perfect: number; review: number; mastery: number; challenges: number; daily_bonus: number; achievements: number; total: number };
  answer_cap_reached: boolean; xp_total: number; level_before: number; level_after: number; streak: number; longest_streak: number;
  lesson_passed: boolean; lesson_first_completion: boolean; new_words: number; newly_mastered: number;
  new_achievements: string[]; completed_challenges: string[];
}

export async function submitQuiz(mode: QuizMode, answers: AnsweredQuestion[], durationSeconds: number, lessonId?: string): Promise<QuizResult> {
  const payload = {
    mode, lesson_id: lessonId ?? null, duration_seconds: Math.round(durationSeconds),
    answers: answers.map((a) => serialise(a.question, a.selected, a.timeMs)),
  };
  const res = check(await getSupabase().rpc('complete_quiz', { p: payload })) as QuizResult;
  invalidateUserData();
  return res;
}

function serialise(q: QuizQuestion, selected: string, timeMs: number) {
  return {
    key: q.key, type: q.type, vocab_id: q.vocabId ?? null, question_id: q.questionId ?? null, category: q.category,
    prompt: q.prompt, sentence: q.sentence ?? null, translation: q.translation ?? null, options: q.options,
    correct: q.answer, selected, explanation: q.explanation, time_ms: Math.round(timeMs),
  };
}

export async function resolveMistake(id: number) {
  check(await getSupabase().from('user_mistakes').update({ resolved_at: new Date().toISOString() }).eq('id', id));
  invalidateUserData();
}

export async function markVocabMastered(vocabId: number) {
  check(await getSupabase().rpc('mark_vocab_mastered', { p_vocab_id: vocabId }));
  invalidateUserData();
}

export async function updateProfile(patch: Partial<Pick<Profile, 'display_name' | 'timezone' | 'daily_goal_xp' | 'theme' | 'show_on_leaderboard' | 'leaderboard_name'>>, userId: string) {
  check(await getSupabase().from('profiles').update(patch).eq('id', userId));
  invalidateUserData();
}

export async function resetProgress() {
  check(await getSupabase().rpc('reset_progress'));
  invalidateUserData();
}

export async function sendContactMessage(input: { name: string; email: string; message: string; userId?: string | null }) {
  check(await getSupabase().from('contact_messages').insert({ name: input.name, email: input.email, message: input.message, user_id: input.userId ?? null }));
}
