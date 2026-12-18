/**
 * SM-2-inspired spaced repetition adapted for vocabulary + article learning.
 * The same rules are implemented in SQL (public.apply_srs) so the server is authoritative;
 * tests check both implementations agree.
 */

export interface SrsState {
  ease: number;
  intervalDays: number;
  repetitions: number;
  mastery: number; // 0..100
}

export const NEW_SRS: SrsState = { ease: 2.5, intervalDays: 0, repetitions: 0, mastery: 0 };

/** Quality 0..5. Fast correct = 5, correct = 4, wrong = 1. */
export function qualityFor(correct: boolean, timeMs: number): number {
  if (!correct) return 1;
  return timeMs > 0 && timeMs < 6000 ? 5 : 4;
}

export function applySrs(state: SrsState, quality: number): SrsState {
  let { ease, intervalDays, repetitions, mastery } = state;
  if (quality < 3) {
    repetitions = 0;
    intervalDays = 0; // relearn: due again in 10 minutes
    mastery = Math.max(0, mastery - 30);
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 3;
    else intervalDays = Math.round(Math.max(1, intervalDays) * ease);
    mastery = Math.min(100, mastery + (quality === 5 ? 25 : 20));
  }
  ease = ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  ease = Math.round(Math.max(1.3, Math.min(3.0, ease)) * 100) / 100;
  intervalDays = Math.min(intervalDays, 180);
  return { ease, intervalDays, repetitions, mastery };
}

export function nextDueDate(state: SrsState, now: Date = new Date()): Date {
  const ms = state.intervalDays === 0 ? 10 * 60 * 1000 : state.intervalDays * 86400000;
  return new Date(now.getTime() + ms);
}

export const MASTERED_THRESHOLD = 80;
export const LEARNED_THRESHOLD = 40;

export function isMastered(s: { mastery: number; repetitions: number }): boolean {
  return s.mastery >= MASTERED_THRESHOLD && s.repetitions >= 3;
}

export function isLearned(s: { mastery: number }): boolean {
  return s.mastery >= LEARNED_THRESHOLD;
}
