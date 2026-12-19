'use client';
import clsx from 'clsx';
import { Lock } from 'lucide-react';
import { DynamicIcon, ErrorState, PageHeader, PageSkeleton, ProgressBar, useAsync } from '@/components/ui';
import { getAchievementDefs, getUserAchievements } from '@/lib/data';

export default function AchievementsPage() {
  const { data, error, loading, reload } = useAsync(async () => {
    const [defs, mine] = await Promise.all([getAchievementDefs(), getUserAchievements()]);
    return { defs, mine };
  }, []);
  if (loading) return <PageSkeleton rows={1} />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;
  const unlocked = new Map(data.mine.map((a) => [a.achievement_code, a.unlocked_at]));
  return (
    <div>
      <PageHeader title="Achievements" subtitle={`${unlocked.size} of ${data.defs.length} unlocked`} />
      <ProgressBar value={unlocked.size / Math.max(1, data.defs.length)} className="mb-6 h-3" label="Achievements unlocked" />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.defs.map((d) => {
          const at = unlocked.get(d.code);
          return (
            <li key={d.code} className={clsx('card flex items-start gap-4 p-5', !at && 'opacity-70')}>
              <div className={clsx('grid h-12 w-12 shrink-0 place-items-center rounded-2xl', at ? 'bg-gradient-to-br from-amber-300 to-orange-500 text-white shadow-card' : 'bg-surface-muted text-ink-muted')}>
                {at ? <DynamicIcon name={d.icon} className="h-6 w-6" /> : <Lock className="h-5 w-5" aria-hidden />}
              </div>
              <div>
                <h2 className="font-display font-bold">{d.title}</h2>
                <p className="text-sm muted">{d.description}</p>
                <p className="mt-1 text-xs font-medium">{at ? <span className="text-brand-700 dark:text-brand-300">Unlocked {new Date(at).toLocaleDateString()}</span> : <span className="muted">Locked{d.xp_reward ? ` · +${d.xp_reward} XP` : ''}</span>}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
