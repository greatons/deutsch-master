import type { Lesson, Unit } from '../lib/types';
import { LEVELS, ACHIEVEMENTS } from '../lib/gamification';
import { unit1, unit2, unit3, unit4, unit5, type UnitSource } from './units-a';
import { unit6, unit7, unit8, unit9, unit10 } from './units-b';

export { parseVocabulary } from './vocabulary';
export { QUESTIONS } from './questions';

const SOURCES: UnitSource[] = [unit1, unit2, unit3, unit4, unit5, unit6, unit7, unit8, unit9, unit10];

export function buildUnits(): (Unit & { lessons: Lesson[] })[] {
  return SOURCES.map((u) => ({
    ...u,
    lessons: u.lessons.map((l, i) => ({ ...l, unit_id: u.id, position: i + 1, xp_reward: l.xp_reward ?? 25 })),
  }));
}

export { DAILY_CHALLENGES, type ChallengeDef } from '../lib/challenges';

export { LEVELS, ACHIEVEMENTS };
