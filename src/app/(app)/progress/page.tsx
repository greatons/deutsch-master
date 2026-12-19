'use client';
import { useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { BarChart3, Clock, Flame, Gauge, Trophy } from 'lucide-react';
import { useLearner } from '@/components/Providers';
import dynamic from 'next/dynamic';
const AccuracyChart = dynamic(() => import('@/components/Charts').then((m) => m.AccuracyChart), { ssr: false, loading: () => <div className="skeleton h-[220px]" /> });
const ActivityChart = dynamic(() => import('@/components/Charts').then((m) => m.ActivityChart), { ssr: false, loading: () => <div className="skeleton h-[220px]" /> });
import { MasteryBars } from '@/components/MasteryBars';
import { EmptyState, ErrorState, PageHeader, PageSkeleton, ProgressBar, StatCard, useAsync } from '@/components/ui';
import { getActivity, getGrammarStats, getMastery, getProgress, getSessions, getVocabulary } from '@/lib/data';
import { addDays, displayedStreak, localDate } from '@/lib/gamification';
import { formatDuration, grammarMastery, summarise, weeklySeries } from '@/lib/analytics';
import { categoryLabel, topConfusions, weakAreas } from '@/lib/quiz/engine';
import { CATEGORIES, CATEGORY_LABELS } from '@/lib/types';
import { isMastered } from '@/lib/srs';

const RANGES = [{ d: 7, l: '7 days' }, { d: 30, l: '30 days' }, { d: 90, l: '90 days' }];
const HEAT = ['bg-surface-muted', 'bg-brand-100 dark:bg-brand-900', 'bg-brand-300 dark:bg-brand-700', 'bg-brand-500', 'bg-brand-700 dark:bg-brand-400'];

export default function ProgressPage() {
  const { profile, version } = useLearner();
  const [range, setRange] = useState(30);
  const { data, error, loading, reload } = useAsync(async () => {
    const [progress, activity, sessions, grammar, mastery, vocab] = await Promise.all([getProgress(), getActivity(), getSessions(), getGrammarStats(), getMastery(), getVocabulary()]);
    return { progress, activity, sessions, grammar, mastery, vocab };
  }, [version]);
  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;

  const today = localDate(new Date(), profile?.timezone ?? 'UTC');
  const { progress, activity, sessions, grammar, mastery, vocab } = data;
  const series = weeklySeries(activity, today, range);
  const inRange = activity.filter((a) => a.activity_date >= series[0].date);
  const stats = summarise(inRange, sessions.filter((s) => s.completed_at.slice(0, 10) >= series[0].date));
  const allStats = summarise(activity, sessions);
  const streak = displayedStreak({ current: progress.current_streak, longest: progress.longest_streak, lastActive: progress.last_active_date }, today);
  const weak = weakAreas(grammar);
  const conf = topConfusions(grammar);
  const byDate = new Map(activity.map((a) => [a.activity_date, a]));
  const goal = profile?.daily_goal_xp ?? 50;

  // Streak calendar: last 12 weeks, Monday-first columns.
  const start = (() => { let d = addDays(today, -83); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = addDays(d, -1); return d; })();
  const days: string[] = [];
  for (let d = start; d <= today; d = addDays(d, 1)) days.push(d);
  const weeks: string[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const level = (xp: number) => (xp === 0 ? 0 : xp < goal / 2 ? 1 : xp < goal ? 2 : xp < goal * 2 ? 3 : 4);

  const catMastery = CATEGORIES.map((c) => {
    const words = vocab.filter((v) => v.category === c);
    const m = words.filter((v) => { const r = mastery.get(v.id); return r && isMastered(r); }).length;
    return { c, total: words.length, m };
  });

  if (allStats.quizzes === 0) {
    return (
      <div>
        <PageHeader title="Progress Analytics" />
        <EmptyState icon={<BarChart3 className="h-6 w-6" />} title="No activity yet" body="Analytics are calculated from your real answers. Complete a lesson or quiz to see your charts." action={<Link href="/learn" className="btn-primary">Start learning</Link>} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Progress Analytics" subtitle="Calculated live from your quiz history."
        action={<div className="flex rounded-xl border border-line bg-surface p-1" role="group" aria-label="Time range">
          {RANGES.map((r) => <button key={r.d} onClick={() => setRange(r.d)} aria-pressed={range === r.d} className={clsx('rounded-lg px-3 py-1.5 text-sm font-medium', range === r.d ? 'bg-brand-600 text-white' : 'muted hover:text-ink')}>{r.l}</button>)}
        </div>} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={<BarChart3 className="h-5 w-5" />} label="Questions" value={stats.totalQuestions} hint={`${stats.correct} right · last ${range} days`} />
        <StatCard icon={<Gauge className="h-5 w-5" />} label="Accuracy" value={stats.totalQuestions ? `${Math.round(stats.accuracy * 100)}%` : '—'} hint={`last ${range} days`} tone="orange" />
        <StatCard icon={<Clock className="h-5 w-5" />} label="Time learning" value={formatDuration(stats.secondsLearning)} hint={`last ${range} days`} tone="blue" />
        <StatCard icon={<Trophy className="h-5 w-5" />} label="Best score" hint="all time" value={allStats.bestScore ? `${Math.round(allStats.bestScore * 100)}%` : '—'} tone="violet" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-5"><h2 className="h2 mb-3">XP per day</h2><ActivityChart data={series} /></div>
        <div className="card p-5"><h2 className="h2 mb-3">Accuracy per day</h2><AccuracyChart data={series} /></div>
      </div>

      <div className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="h2">Streak calendar</h2>
          <div className="flex items-center gap-3 text-sm"><span className="flex items-center gap-1"><Flame className="h-4 w-4 text-orange-500" aria-hidden /><b>{streak}</b> current</span><span className="muted">Longest: <b className="text-ink">{progress.longest_streak}</b></span></div>
        </div>
        <div className="overflow-x-auto">
          <div className="flex gap-1" role="grid" aria-label="Learning activity over the last 12 weeks">
            {weeks.map((w) => (
              <div key={w[0]} className="flex flex-col gap-1" role="row">
                {w.map((d) => {
                  const a = byDate.get(d);
                  return <div key={d} role="gridcell" title={`${d}: ${a?.xp ?? 0} XP`} aria-label={`${d}: ${a?.xp ?? 0} XP`} className={clsx('h-3.5 w-3.5 rounded-[4px]', HEAT[level(a?.xp ?? 0)], d === today && 'ring-2 ring-orange-400')} />;
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs muted">Less {HEAT.map((h) => <span key={h} className={clsx('h-3 w-3 rounded-[3px]', h)} />)} More · daily goal {goal} XP</div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-5"><h2 className="h2 mb-4">Grammar mastery</h2><MasteryBars rows={grammarMastery(grammar)} /></div>
        <div className="card p-5">
          <h2 className="h2 mb-3">Your weak areas</h2>
          {weak.length === 0 ? <p className="text-sm muted">No weak areas — every topic with 5+ answers is above 75% accuracy.</p> : (
            <ul className="space-y-3">{weak.map((w) => (
              <li key={w.category} className="rounded-xl border border-line p-3">
                <div className="flex justify-between text-sm font-semibold"><span>{w.label}</span><span className="text-red-600 dark:text-red-400">{Math.round(w.accuracy * 100)}% accuracy</span></div>
                <p className="mt-1 text-xs muted">{w.recommendation}</p>
              </li>
            ))}</ul>
          )}
          {conf.length > 0 && (
            <>
              <h3 className="mt-5 text-sm font-semibold">Most confused</h3>
              <ul className="mt-2 flex flex-wrap gap-2">{conf.slice(0, 6).map((c) => <li key={c.category} className="chip">{categoryLabel(c.category)} · {c.count}×</li>)}</ul>
            </>
          )}
          <Link href="/quiz/play?mode=review" className="btn-primary mt-5">Start personalised review</Link>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="h2 mb-4">Vocabulary mastery by topic</h2>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
          {catMastery.map(({ c, total, m }) => (
            <li key={c}>
              <div className="mb-1 flex justify-between text-sm"><Link href={`/quiz/play?mode=practice&category=${c}`} className="font-medium hover:underline">{CATEGORY_LABELS[c]}</Link><span className="tabular-nums muted">{m}/{total}</span></div>
              <ProgressBar value={m / total} className="h-2" label={`${CATEGORY_LABELS[c]} mastered`} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
