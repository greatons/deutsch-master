'use client';
import { useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { Crown, EyeOff, Trophy } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { EmptyState, ErrorState, PageHeader, PageSkeleton, useAsync } from '@/components/ui';
import { getLeaderboard } from '@/lib/data';
import { LEVELS } from '@/lib/gamification';

export default function LeaderboardPage() {
  const { profile } = useAuth();
  const [period, setPeriod] = useState<'week' | 'all'>('week');
  const { data, error, loading, reload } = useAsync(() => getLeaderboard(period), [period]);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Leaderboard" subtitle="Opt-in only. Only a nickname, level and XP are shown — never emails or photos."
        action={<div className="flex rounded-xl border border-line bg-surface p-1" role="group" aria-label="Period">
          {(['week', 'all'] as const).map((p) => <button key={p} onClick={() => setPeriod(p)} aria-pressed={period === p} className={clsx('rounded-lg px-3 py-1.5 text-sm font-medium', period === p ? 'bg-brand-600 text-white' : 'muted hover:text-ink')}>{p === 'week' ? 'This week' : 'All time'}</button>)}
        </div>} />
      {profile && !profile.show_on_leaderboard && (
        <div className="card mb-4 flex items-center gap-3 p-4 text-sm"><EyeOff className="h-5 w-5 shrink-0 muted" aria-hidden /><span>You are hidden from other learners. <Link href="/settings#privacy" className="font-semibold text-brand-700 underline dark:text-brand-300">Join the leaderboard</Link> to appear to others.</span></div>
      )}
      {loading ? <PageSkeleton rows={1} /> : error ? <ErrorState error={error} onRetry={reload} /> : !data || data.length === 0 ? (
        <EmptyState icon={<Trophy className="h-6 w-6" />} title="No rankings yet" body="Earn XP to appear on the leaderboard." />
      ) : (
        <ol className="card divide-y divide-line">
          {data.map((r) => (
            <li key={`${r.rank}-${r.name}-${r.is_me}`} className={clsx('flex items-center gap-4 px-5 py-3', r.is_me && 'bg-brand-50 dark:bg-brand-500/10')}>
              <span className={clsx('grid h-8 w-8 place-items-center rounded-full text-sm font-bold', Number(r.rank) === 1 ? 'bg-amber-400 text-white' : Number(r.rank) === 2 ? 'bg-gray-300 text-gray-800' : Number(r.rank) === 3 ? 'bg-orange-300 text-orange-900' : 'bg-surface-muted')}>{Number(r.rank) === 1 ? <Crown className="h-4 w-4" aria-label="1" /> : r.rank}</span>
              <div className="flex-1"><div className="font-semibold">{r.name}{r.is_me && <span className="ml-2 text-xs text-brand-700 dark:text-brand-300">(you)</span>}</div><div className="text-xs muted">Level {r.level} · {LEVELS[r.level - 1]?.name}</div></div>
              <span className="font-display font-bold tabular-nums">{Number(r.xp).toLocaleString()} XP</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
