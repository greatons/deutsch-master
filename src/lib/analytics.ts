import type { GrammarStat } from './types';
import { addDays } from './gamification';

export interface DailyActivity { activity_date: string; xp: number; questions: number; correct: number; seconds: number; sessions: number }
export interface SessionRow { id: string; mode: string; lesson_id: string | null; total: number; correct: number; score: number; duration_seconds: number; xp_earned: number; completed_at: string }

export interface DashboardStats {
  totalQuestions: number;
  correct: number;
  incorrect: number;
  accuracy: number; // 0..1
  quizzes: number;
  bestScore: number; // 0..1
  secondsLearning: number;
}

/** Aggregates real activity rows. Nothing here is hard-coded. */
export function summarise(activity: DailyActivity[], sessions: SessionRow[]): DashboardStats {
  const totalQuestions = activity.reduce((s, a) => s + a.questions, 0);
  const correct = activity.reduce((s, a) => s + a.correct, 0);
  const secondsLearning = activity.reduce((s, a) => s + a.seconds, 0);
  const scored = sessions.filter((s) => s.total >= 5);
  return {
    totalQuestions,
    correct,
    incorrect: totalQuestions - correct,
    accuracy: totalQuestions ? correct / totalQuestions : 0,
    quizzes: sessions.length,
    bestScore: scored.length ? Math.max(...scored.map((s) => Number(s.score))) : 0,
    secondsLearning,
  };
}

/** Last `days` local days ending today, filling gaps with zeros. */
export function weeklySeries(activity: DailyActivity[], today: string, days = 7) {
  const byDate = new Map(activity.map((a) => [a.activity_date, a]));
  const out: { date: string; label: string; xp: number; questions: number; accuracy: number | null }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    const a = byDate.get(date);
    const d = new Date(`${date}T12:00:00Z`);
    out.push({
      date,
      label: d.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }),
      xp: a?.xp ?? 0,
      questions: a?.questions ?? 0,
      accuracy: a && a.questions ? Math.round((a.correct / a.questions) * 100) : null,
    });
  }
  return out;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min`;
}

export const GRAMMAR_GROUPS: { label: string; categories: string[] }[] = [
  { label: 'Articles & gender', categories: ['gender:masculine', 'gender:feminine', 'gender:neuter', 'plural', 'gender'] },
  { label: 'Nominativ', categories: ['case:nominativ'] },
  { label: 'Akkusativ', categories: ['case:akkusativ'] },
  { label: 'Dativ', categories: ['case:dativ'] },
  { label: 'Genitiv', categories: ['case:genitiv'] },
  { label: 'Indefinite & kein', categories: ['indefinite', 'negation'] },
  { label: 'Pronouns', categories: ['pronouns'] },
  { label: 'Sentences', categories: ['sentence'] },
  { label: 'Prepositions', categories: ['prepositions'] },
];

export function grammarMastery(stats: GrammarStat[]) {
  return GRAMMAR_GROUPS.map((g) => {
    const rows = stats.filter((s) => g.categories.includes(s.category));
    const total = rows.reduce((s, r) => s + r.total, 0);
    const correct = rows.reduce((s, r) => s + r.correct, 0);
    return { label: g.label, total, accuracy: total ? Math.round((correct / total) * 100) : null };
  });
}
