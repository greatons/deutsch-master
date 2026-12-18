/**
 * Gamification rules. The server (SQL function complete_quiz) is authoritative for XP;
 * these mirror the rules so the UI can preview them and tests can pin them down.
 */

export const XP = {
  correctAnswer: 5,
  flashcardKnown: 2,
  lessonFirstCompletion: 25,
  perfectQuizBonus: 20,
  reviewSession: 15,
  wordMastered: 10,
  dailyAllChallengesBonus: 50,
  dailyAnswerCap: 400,
  lessonPassScore: 0.7,
  perfectMinQuestions: 5,
} as const;

export interface LevelDef { level: number; name: string; minXp: number }

export const LEVELS: LevelDef[] = [
  { level: 1, name: 'Anfänger', minXp: 0 },
  { level: 2, name: 'Lernender', minXp: 100 },
  { level: 3, name: 'Schüler', minXp: 300 },
  { level: 4, name: 'Sprachentdecker', minXp: 600 },
  { level: 5, name: 'Deutsch-Profi', minXp: 1000 },
  { level: 6, name: 'Wortmeister', minXp: 1600 },
  { level: 7, name: 'Grammatik-Held', minXp: 2400 },
  { level: 8, name: 'Sprachkünstler', minXp: 3500 },
  { level: 9, name: 'Meister', minXp: 5000 },
  { level: 10, name: 'Legende', minXp: 7000 },
];

export interface LevelInfo {
  level: number;
  name: string;
  xp: number;
  currentMin: number;
  nextMin: number | null;
  xpIntoLevel: number;
  xpForNext: number | null;
  progress: number; // 0..1
}

export function levelForXp(xp: number): LevelInfo {
  const safe = Math.max(0, Math.floor(xp));
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) if (safe >= LEVELS[i].minXp) idx = i;
  const cur = LEVELS[idx];
  const next = LEVELS[idx + 1] ?? null;
  const xpIntoLevel = safe - cur.minXp;
  const span = next ? next.minXp - cur.minXp : null;
  return {
    level: cur.level,
    name: cur.name,
    xp: safe,
    currentMin: cur.minXp,
    nextMin: next?.minXp ?? null,
    xpIntoLevel,
    xpForNext: next ? next.minXp - safe : null,
    progress: span ? Math.min(1, xpIntoLevel / span) : 1,
  };
}

export interface AnswerXpInput {
  correct: boolean;
  flashcard: boolean;
  /** Was this exact question already answered correctly earlier today? */
  alreadyCorrectToday: boolean;
}

/** XP for a batch of answers, applying per-question daily dedupe and the daily cap. */
export function answersXp(answers: AnswerXpInput[], xpAlreadyEarnedToday: number): number {
  let earned = 0;
  for (const a of answers) {
    if (!a.correct || a.alreadyCorrectToday) continue;
    const amount = a.flashcard ? XP.flashcardKnown : XP.correctAnswer;
    if (xpAlreadyEarnedToday + earned + amount > XP.dailyAnswerCap) break;
    earned += amount;
  }
  return earned;
}

export function quizScore(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 1000) / 1000;
}

export function isPerfect(correct: number, total: number): boolean {
  return total >= XP.perfectMinQuestions && correct === total;
}

export function lessonPassed(correct: number, total: number): boolean {
  return total > 0 && correct / total >= XP.lessonPassScore;
}

/** ISO date (YYYY-MM-DD) for an instant in a given IANA timezone. */
export function localDate(instant: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
  } catch {
    return instant.toISOString().slice(0, 10);
  }
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface StreakState { current: number; longest: number; lastActive: string | null }

/** Applies a learning activity on `today` (local date) to the streak. */
export function applyActivity(s: StreakState, today: string): StreakState {
  if (s.lastActive === today) return s;
  const current = s.lastActive === addDays(today, -1) ? s.current + 1 : 1;
  return { current, longest: Math.max(s.longest, current), lastActive: today };
}

/** Streak as displayed: it is broken if the user missed yesterday and hasn't learned today. */
export function displayedStreak(s: StreakState, today: string): number {
  if (!s.lastActive) return 0;
  if (s.lastActive === today || s.lastActive === addDays(today, -1)) return s.current;
  return 0;
}

export interface AchievementDef {
  code: string;
  title: string;
  description: string;
  icon: string;
  xp: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { code: 'first_quiz', title: 'Erste Schritte', description: 'Complete your first quiz.', icon: 'Footprints', xp: 10 },
  { code: 'first_lesson', title: 'First Lesson', description: 'Complete your first lesson.', icon: 'BookOpen', xp: 20 },
  { code: 'first_perfect', title: 'First Perfect Quiz', description: 'Score 100% on a quiz of 5+ questions.', icon: 'Sparkles', xp: 20 },
  { code: 'words_100', title: '100 Words Learned', description: 'Learn 100 vocabulary words.', icon: 'Library', xp: 50 },
  { code: 'streak_7', title: '7-Day Streak', description: 'Learn 7 days in a row.', icon: 'Flame', xp: 50 },
  { code: 'streak_30', title: '30-Day Streak', description: 'Learn 30 days in a row.', icon: 'Flame', xp: 150 },
  { code: 'article_master', title: 'Article Master', description: 'Answer 100 article questions with at least 90% accuracy.', icon: 'Crown', xp: 75 },
  { code: 'case_champion', title: 'Case Champion', description: 'Complete every lesson in the Nominativ, Akkusativ, Dativ and Genitiv units.', icon: 'Trophy', xp: 100 },
  { code: 'questions_500', title: '500 Questions Answered', description: 'Answer 500 questions.', icon: 'Target', xp: 50 },
  { code: 'vocab_expert', title: 'Vocabulary Expert', description: 'Master 300 words.', icon: 'GraduationCap', xp: 150 },
  { code: 'mistake_fixer', title: 'Mistake Fixer', description: 'Correct 25 answers in mistake review.', icon: 'Wrench', xp: 40 },
  { code: 'xp_1000', title: 'Tausend', description: 'Earn 1,000 XP.', icon: 'Zap', xp: 0 },
];
