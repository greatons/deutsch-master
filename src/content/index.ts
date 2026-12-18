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

export interface ChallengeDef { code: string; title: string; description: string; metric: string; target: number; xp: number }

export const DAILY_CHALLENGES: ChallengeDef[] = [
  { code: 'answer_20', title: 'Answer 20 questions', description: 'Answer 20 quiz questions today.', metric: 'questions_answered', target: 20, xp: 20 },
  { code: 'correct_15', title: 'Get 15 right', description: 'Answer 15 questions correctly.', metric: 'correct_answers', target: 15, xp: 20 },
  { code: 'new_nouns_10', title: 'Learn 10 new nouns', description: 'Answer 10 words correctly for the first time.', metric: 'new_words', target: 10, xp: 25 },
  { code: 'review_10', title: 'Review 10 mistakes', description: 'Correct 10 answers in Mistake Review.', metric: 'mistakes_reviewed', target: 10, xp: 25 },
  { code: 'lesson_1', title: 'Complete a lesson', description: 'Pass any lesson with at least 70%.', metric: 'lesson_completed', target: 1, xp: 20 },
  { code: 'akkusativ_lesson', title: 'Complete an Akkusativ lesson', description: 'Pass a lesson from the Akkusativ unit.', metric: 'akkusativ_lesson', target: 1, xp: 25 },
  { code: 'dativ_lesson', title: 'Complete a Dativ lesson', description: 'Pass a lesson from the Dativ unit.', metric: 'dativ_lesson', target: 1, xp: 25 },
  { code: 'mixed_80', title: 'Score 80% in a mixed quiz', description: 'Score at least 80% in a Mixed Challenge of 10+ questions.', metric: 'mixed_80', target: 1, xp: 30 },
  { code: 'perfect_1', title: 'Flawless', description: 'Finish a quiz of 5+ questions with 100%.', metric: 'perfect_quiz', target: 1, xp: 25 },
  { code: 'timed_1', title: 'Beat the clock', description: 'Complete a Timed Challenge.', metric: 'timed_session', target: 1, xp: 20 },
  { code: 'xp_60', title: 'Earn 60 XP', description: 'Earn 60 XP from quizzes and lessons.', metric: 'xp_earned', target: 60, xp: 20 },
];

export { LEVELS, ACHIEVEMENTS };
