'use client';
import Link from 'next/link';
import { CalendarCheck, CheckCircle2, Circle, Play, Zap } from 'lucide-react';
import { ErrorState, PageHeader, PageSkeleton, ProgressBar, useAsync } from '@/components/ui';
import { getDailyChallenges } from '@/lib/data';
import { XP } from '@/lib/gamification';

const ACTION: Record<string, { label: string; href: string }> = {
  answer_20: { label: 'Mixed quiz', href: '/quiz/play?mode=daily' },
  correct_15: { label: 'Mixed quiz', href: '/quiz/play?mode=daily' },
  new_nouns_10: { label: 'Flashcards', href: '/vocabulary?flashcards=1' },
  review_10: { label: 'Mistake review', href: '/quiz/play?mode=mistakes' },
  lesson_1: { label: 'Learning path', href: '/learn' },
  akkusativ_lesson: { label: 'Akkusativ unit', href: '/lessons/a1-u3-l1' },
  dativ_lesson: { label: 'Dativ unit', href: '/lessons/a1-u4-l1' },
  mixed_80: { label: 'Mixed challenge', href: '/quiz/play?mode=mixed' },
  perfect_1: { label: 'Article quiz', href: '/quiz/play?mode=article' },
  timed_1: { label: 'Timed challenge', href: '/quiz/play?mode=timed' },
  xp_60: { label: 'Personalised review', href: '/quiz/play?mode=review' },
};

export default function DailyPage() {
  const { data, error, loading, reload } = useAsync(getDailyChallenges, []);
  if (loading) return <PageSkeleton rows={2} />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;
  const done = data.filter((c) => c.completed_at).length;
  const all = done === data.length && data.length > 0;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Daily Challenge" subtitle="Three new challenges every day (in your timezone). Complete all three for a bonus." />
      <div className="card mb-6 flex items-center gap-4 p-5">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"><CalendarCheck className="h-7 w-7" aria-hidden /></div>
        <div className="flex-1">
          <div className="font-display text-xl font-bold">{done} of {data.length} completed</div>
          <ProgressBar value={done / Math.max(1, data.length)} className="mt-2" label="Daily challenges completed" />
        </div>
        <div className="text-right"><div className="font-display font-bold text-brand-700 dark:text-brand-300">+{XP.dailyAllChallengesBonus} XP</div><div className="text-xs muted">{all ? 'Bonus earned!' : 'bonus for all 3'}</div></div>
      </div>
      <ul className="space-y-3">
        {data.map((c) => {
          const a = ACTION[c.challenge_code];
          return (
            <li key={c.challenge_code} className="card flex flex-wrap items-center gap-4 p-5">
              {c.completed_at ? <CheckCircle2 className="h-7 w-7 text-brand-600" aria-label="Completed" /> : <Circle className="h-7 w-7 text-ink-muted" aria-label="Not completed" />}
              <div className="min-w-[12rem] flex-1">
                <div className="font-semibold">{c.title}</div>
                <div className="text-sm muted">{c.description}</div>
                <div className="mt-2 flex items-center gap-2"><ProgressBar value={c.progress / c.target} className="h-1.5" label={c.title} /><span className="text-xs tabular-nums muted">{c.progress}/{c.target}</span></div>
              </div>
              <div className="flex items-center gap-3">
                <span className="chip"><Zap className="h-3 w-3" aria-hidden />+{c.xp_reward} XP</span>
                {!c.completed_at && a && <Link href={a.href} className="btn-primary"><Play className="h-4 w-4" aria-hidden />{a.label}</Link>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
