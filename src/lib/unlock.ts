import type { Lesson, Unit } from './types';

export type LessonState = 'completed' | 'unlocked' | 'locked' | 'preview';

/**
 * Lessons unlock in order: a lesson opens when the previous one is passed (≥70%).
 * A unit also opens early once 80% of all earlier lessons are done (mastery shortcut).
 * (`signedIn` = false is kept for a preview mode that opens only the first lesson of each unit.)
 */
export function lessonStates(units: (Unit & { lessons?: Lesson[] })[], completed: Set<string>, signedIn: boolean): Map<string, LessonState> {
  const states = new Map<string, LessonState>();
  const ordered = units.flatMap((u) => u.lessons ?? []);
  ordered.forEach((l, i) => {
    if (!signedIn) {
      states.set(l.id, l.position === 1 ? 'preview' : 'locked');
      return;
    }
    if (completed.has(l.id)) return states.set(l.id, 'completed');
    if (i === 0 || completed.has(ordered[i - 1].id)) return states.set(l.id, 'unlocked');
    const earlier = ordered.slice(0, i);
    const done = earlier.filter((x) => completed.has(x.id)).length;
    if (l.position === 1 && done / earlier.length >= 0.8) return states.set(l.id, 'unlocked');
    states.set(l.id, 'locked');
  });
  return states;
}
