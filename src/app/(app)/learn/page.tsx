'use client';
import Link from 'next/link';
import clsx from 'clsx';
import { Check, Eye, Lock, Play, Star } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { DynamicIcon, ErrorState, PageHeader, PageSkeleton, ProgressBar, SignInPrompt, useAsync } from '@/components/ui';
import { getLessonProgress, getUnits } from '@/lib/data';
import { lessonStates } from '@/lib/unlock';

export default function LearnPage() {
  const { user, loading: authLoading } = useAuth();
  const { data, error, loading, reload } = useAsync(async () => {
    const [units, progress] = await Promise.all([getUnits(), user ? getLessonProgress() : Promise.resolve([])]);
    return { units, progress };
  }, [user?.id]);

  if (loading || authLoading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;

  const completed = new Set(data.progress.filter((p) => p.completed_at).map((p) => p.lesson_id));
  const best = new Map(data.progress.map((p) => [p.lesson_id, Number(p.best_score)]));
  const states = lessonStates(data.units, completed, !!user);
  const total = data.units.reduce((s, u) => s + (u.lessons?.length ?? 0), 0);

  return (
    <div>
      <PageHeader title="Learning Path" subtitle={user ? `${completed.size} of ${total} lessons complete · Pass a lesson with 70% to unlock the next.` : 'Preview the first lesson of every unit. Sign in to unlock the full path and save progress.'} />
      {user && <ProgressBar value={completed.size / total} className="mb-8 h-3" label="Path progress" />}
      {!user && <div className="mb-8"><SignInPrompt next="/learn" title="Unlock the full learning path" /></div>}

      <ol className="space-y-10">
        {data.units.map((u) => {
          const lessons = u.lessons ?? [];
          const doneHere = lessons.filter((l) => completed.has(l.id)).length;
          return (
            <li key={u.id} aria-labelledby={`unit-${u.id}`}>
              <div className="card mb-5 flex items-center gap-4 overflow-hidden p-5">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white"><DynamicIcon name={u.icon} className="h-6 w-6" /></div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-400">{u.level} · Unit {u.position}</div>
                  <h2 id={`unit-${u.id}`} className="font-display text-lg font-bold">{u.title}</h2>
                  <p className="text-sm muted">{u.description}</p>
                </div>
                {user && <div className="hidden text-right sm:block"><div className="font-display text-lg font-bold tabular-nums">{doneHere}/{lessons.length}</div><div className="text-xs muted">lessons</div></div>}
              </div>

              {/* Winding path */}
              <ol className="relative mx-auto max-w-md overflow-x-clip">
                {lessons.map((l, i) => {
                  const st = states.get(l.id) ?? 'locked';
                  const offset = [0, 44, 64, 44, 0, -44, -64, -44][i % 8];
                  const open = st !== 'locked';
                  const node = (
                    <span className={clsx('grid h-[68px] w-[68px] place-items-center rounded-full border-b-[6px] text-white shadow-card transition',
                      st === 'completed' && 'border-brand-800 bg-brand-500',
                      st === 'unlocked' && 'border-brand-800 bg-brand-600 ring-4 ring-brand-200 dark:ring-brand-500/30',
                      st === 'preview' && 'border-blue-800 bg-blue-500',
                      st === 'locked' && 'border-gray-400 bg-gray-300 text-gray-500 dark:border-gray-700 dark:bg-gray-600 dark:text-gray-400',
                      open && 'group-hover:-translate-y-0.5')}>
                      {st === 'completed' ? <Check className="h-7 w-7" aria-hidden /> : st === 'locked' ? <Lock className="h-6 w-6" aria-hidden /> : st === 'preview' ? <Eye className="h-6 w-6" aria-hidden /> : <Play className="h-7 w-7" aria-hidden />}
                    </span>
                  );
                  const label = (
                    <span className="mt-2 block max-w-[11rem] text-center">
                      <span className={clsx('block text-sm font-semibold', !open && 'muted')}>{l.title}</span>
                      <span className="block text-xs muted">{st === 'completed' ? `Best ${Math.round((best.get(l.id) ?? 0) * 100)}%` : st === 'locked' ? (user ? 'Complete the previous lesson' : 'Sign in to unlock') : st === 'preview' ? 'Free preview' : `+${l.xp_reward} XP`}</span>
                    </span>
                  );
                  return (
                    <li key={l.id} className="flex justify-center py-2" style={{ transform: `translateX(${offset}px)` }}>
                      {open ? (
                        <Link href={`/lessons/${l.id}`} className="group flex flex-col items-center rounded-2xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" aria-label={`${l.title} — ${st}`}>
                          {node}{label}
                          {st === 'completed' && (best.get(l.id) ?? 0) === 1 && <Star className="-mt-1 h-4 w-4 fill-amber-400 text-amber-400" aria-label="Perfect score" />}
                        </Link>
                      ) : (
                        <div className="flex flex-col items-center p-1" aria-label={`${l.title} — locked`}>{node}{label}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
