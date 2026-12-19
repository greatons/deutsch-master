import { describe, expect, it } from 'vitest';
import {
  applyQuiz, challengesFor, markMastered, newState, normaliseState, resetState, resolveMistakeIn, type LocalState,
} from '@/lib/local/engine';
import { applySrs, NEW_SRS } from '@/lib/srs';
import type { AnsweredQuestion, QuizQuestion } from '@/lib/types';

const NOW = new Date('2026-12-18T04:00:00Z'); // 12:00 in Manila
const fresh = (tz = 'Asia/Manila') => newState(NOW, tz, 'install-1');

function q(key: string, answer: string, extra: Partial<QuizQuestion> = {}): QuizQuestion {
  return { key, type: 'article', prompt: 'Choose the correct article.', sentence: 'Tisch', options: ['der', 'die', 'das'], answer, explanation: 'x', category: 'gender:masculine', ...extra };
}
const ans = (question: QuizQuestion, selected: string, timeMs = 3000): AnsweredQuestion => ({ question, selected, correct: selected === question.answer, timeMs });
const run = (s: LocalState, answers: AnsweredQuestion[], extra: Partial<Parameters<typeof applyQuiz>[1]> = {}, now = NOW) =>
  applyQuiz(s, { mode: 'article', answers, durationSeconds: 60, ...extra }, now);
const many = (n: number, prefix = 'k') => Array.from({ length: n }, (_, i) => ans(q(`${prefix}${i}`, 'der', { vocabId: 1000 + i }), 'der'));

describe('local progress engine', () => {
  it('starts empty with the device timezone', () => {
    const s = fresh();
    expect(s.progress).toMatchObject({ xpTotal: 0, level: 1, currentStreak: 0 });
    expect(s.settings.timezone).toBe('Asia/Manila');
    expect(newState(NOW, 'Not/AZone', 'x').settings.timezone).toBe('UTC');
  });

  it('awards 5 XP per correct answer and does not mutate the input state', () => {
    const s = fresh();
    const { state, result } = run(s, [ans(q('a', 'der'), 'der'), ans(q('b', 'die'), 'das')]);
    expect(result).toMatchObject({ total: 2, correct: 1 });
    expect(result.xp.answers).toBe(5);
    expect(state.progress.xpTotal).toBe(result.xp_total);
    expect(s.progress.xpTotal).toBe(0);
  });

  it('gives no XP for repeating the same question on the same day, but does the next day', () => {
    let { state } = run(fresh(), [ans(q('a', 'der'), 'der')]);
    const again = run(state, [ans(q('a', 'der'), 'der')]);
    expect(again.result.xp.answers).toBe(0);
    const tomorrow = run(again.state, [ans(q('a', 'der'), 'der')], {}, new Date(NOW.getTime() + 86400000));
    expect(tomorrow.result.xp.answers).toBe(5);
    state = tomorrow.state;
    expect(state.progress.currentStreak).toBe(2);
  });

  it('caps answer XP at 400 per day', () => {
    const r = run(fresh(), many(100));
    expect(r.result.xp.answers).toBe(400);
    expect(r.result.answer_cap_reached).toBe(true);
    const r2 = run(r.state, many(10, 'other'));
    expect(r2.result.xp.answers).toBe(0);
  });

  it('gives lesson XP once, only when passed (≥70%)', () => {
    const answers = (good: number) => Array.from({ length: 10 }, (_, i) => ans(q(`l${i}`, 'der'), i < good ? 'der' : 'die'));
    const lesson = { mode: 'lesson' as const, lessonId: 'a1-u1-l1', lessonUnitId: 'a1-u1', lessonXp: 25 };
    const fail = run(fresh(), answers(6), lesson);
    expect(fail.result).toMatchObject({ lesson_passed: false });
    expect(fail.result.xp.lesson).toBe(0);
    const pass = run(fail.state, answers(10), lesson);
    expect(pass.result).toMatchObject({ lesson_passed: true, lesson_first_completion: true });
    expect(pass.result.xp.lesson).toBe(25);
    expect(pass.result.new_achievements).toContain('first_lesson');
    const again = run(pass.state, answers(10), lesson);
    expect(again.result.xp.lesson).toBe(0);
    expect(again.state.lessons['a1-u1-l1']).toMatchObject({ attempts: 3, best_score: 1 });
  });

  it('gives the perfect-quiz bonus once per mode per day', () => {
    const r1 = run(fresh(), many(5, 'p'));
    const r2 = run(r1.state, many(5, 'q'));
    expect(r1.result.xp.perfect).toBe(20);
    expect(r2.result.xp.perfect).toBe(0);
    expect(r1.result.new_achievements).toEqual(expect.arrayContaining(['first_quiz', 'first_perfect']));
  });

  it('records mistakes, counts confusions and resolves after 3 correct answers', () => {
    const qq = q('m', 'das', { vocabId: 1042 });
    let s = run(fresh(), [ans(qq, 'die')]).state;
    s = run(s, [ans(qq, 'der')]).state;
    expect(s.mistakes[0]).toMatchObject({ frequency: 2, selected_answer: 'der', correct_answer: 'das', resolved_at: null, options: ['der', 'die', 'das'] });
    expect(s.grammar['confusion:das-der']).toEqual({ correct: 0, total: 1 });
    for (let i = 0; i < 3; i++) s = applyQuiz(s, { mode: 'mistakes', answers: [ans(qq, 'das')], durationSeconds: 5 }, NOW).state;
    expect(s.mistakes[0].correct_streak).toBe(3);
    expect(s.mistakes[0].resolved_at).not.toBeNull();
    expect(s.counters.mistakesFixed).toBe(3);
  });

  it('updates vocabulary mastery with the SRS rules', () => {
    const qq = q('v', 'das', { vocabId: 2001 });
    const seq: [string, number][] = [['das', 3000], ['das', 9000], ['der', 2000], ['das', 3000]];
    let s = fresh();
    let expected = NEW_SRS;
    for (const [sel, t] of seq) {
      s = run(s, [ans(qq, sel, t)]).state;
      expected = applySrs(expected, sel === 'das' ? (t < 6000 ? 5 : 4) : 1);
    }
    const m = s.mastery['2001'];
    expect({ ease: m.ease, intervalDays: m.interval_days, repetitions: m.repetitions, mastery: m.mastery }).toEqual(expected);
    expect(m).toMatchObject({ correct_count: 3, incorrect_count: 1 });
  });

  it('tracks streaks in the learner timezone', () => {
    // 23:30 UTC on Dec 18 is already Dec 19 in Manila.
    const late = new Date('2026-12-18T23:30:00Z');
    const s1 = run(fresh('Asia/Manila'), [ans(q('a', 'der'), 'der')], {}, late).state;
    expect(s1.progress.lastActiveDate).toBe('2026-12-19');
    const s2 = run(fresh('America/New_York'), [ans(q('a', 'der'), 'der')], {}, late).state;
    expect(s2.progress.lastActiveDate).toBe('2026-12-18');
    // Gap resets the streak, longest is kept.
    let s = fresh();
    for (let d = 0; d < 7; d++) s = run(s, [ans(q(`s${d}`, 'der'), 'der')], {}, new Date(NOW.getTime() + d * 86400000)).state;
    expect(s.progress.currentStreak).toBe(7);
    expect(s.achievements.streak_7).toBeTruthy();
    s = run(s, [ans(q('gap', 'der'), 'der')], {}, new Date(NOW.getTime() + 10 * 86400000)).state;
    expect(s.progress).toMatchObject({ currentStreak: 1, longestStreak: 7 });
  });

  it('creates 3 daily challenges and completes them with bonus XP', () => {
    const { state } = challengesFor(fresh(), NOW);
    expect(state.challenges.items).toHaveLength(3);
    // Same day → same challenges.
    expect(challengesFor(state, NOW).changed).toBe(false);
    const r = run(state, many(25, 'c'));
    expect(r.state.challenges.items.some((c) => c.progress > 0)).toBe(true);
  });

  it('keeps settings but wipes learning data on reset', () => {
    let s = run(fresh(), many(8)).state;
    s = { ...s, settings: { ...s.settings, displayName: 'Ana' } };
    const r = resetState(s, NOW);
    expect(r.progress).toMatchObject({ xpTotal: 0, level: 1, currentStreak: 0, longestStreak: 0, lastActiveDate: null });
    expect(r.mistakes).toEqual([]);
    expect(Object.keys(r.mastery)).toHaveLength(0);
    expect(r.sessions).toEqual([]);
    expect(r.settings.displayName).toBe('Ana');
    expect(r.createdAt).toBe(s.createdAt);
  });

  it('marks words mastered without XP and resolves their mistakes', () => {
    const qq = q('w', 'das', { vocabId: 3003 });
    const s = run(fresh(), [ans(qq, 'der')]).state;
    const xp = s.progress.xpTotal;
    const m = markMastered(s, 3003, NOW);
    expect(m.mastery['3003']).toMatchObject({ mastery: 100, repetitions: 3 });
    expect(m.mastery['3003'].mastered_at).not.toBeNull();
    expect(m.mistakes[0].resolved_at).not.toBeNull();
    expect(m.progress.xpTotal).toBe(xp);
  });

  it('removes a single mistake from review', () => {
    const s = run(fresh(), [ans(q('x', 'der'), 'die')]).state;
    const r = resolveMistakeIn(s, s.mistakes[0].id, NOW);
    expect(r.mistakes[0].resolved_at).not.toBeNull();
  });

  it('restores saved data safely, filling missing fields', () => {
    const saved = JSON.parse(JSON.stringify(run(fresh(), many(3)).state));
    delete saved.counters;
    const restored = normaliseState(saved, NOW, 'UTC', () => 'id');
    expect(restored.progress.xpTotal).toBe(saved.progress.xpTotal);
    expect(restored.counters).toMatchObject({ quizzes: 0 });
    expect(normaliseState({ version: 999 }, NOW, 'UTC', () => 'new').installId).toBe('new');
    expect(normaliseState('garbage', NOW, 'UTC', () => 'new').progress.xpTotal).toBe(0);
  });

  it('awards Case Champion when every case lesson is completed', () => {
    const ids = ['a1-u2-l1', 'a1-u3-l1'];
    let s = fresh();
    for (const id of ids) s = run(s, many(5, id), { mode: 'lesson', lessonId: id, caseLessonIds: ids }).state;
    expect(s.achievements.case_champion).toBeTruthy();
  });

  it('rejects an empty quiz', () => {
    expect(() => run(fresh(), [])).toThrow(/answers required/);
  });
});
