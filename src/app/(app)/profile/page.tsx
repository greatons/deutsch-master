'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Flame, Medal, Settings, Zap } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { DynamicIcon, ErrorState, PageSkeleton, ProgressBar, StatCard, useAsync } from '@/components/ui';
import { getAchievementDefs, getProgress, getUserAchievements } from '@/lib/data';
import { displayedStreak, levelForXp, localDate } from '@/lib/gamification';

export default function ProfilePage() {
  const { profile, signOut } = useAuth();
  const { data, error, loading, reload } = useAsync(async () => {
    const [progress, mine, defs] = await Promise.all([getProgress(), getUserAchievements(), getAchievementDefs()]);
    return { progress, mine, defs };
  }, []);
  if (loading || !profile) return <PageSkeleton rows={1} />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;
  const level = levelForXp(data.progress.xp_total);
  const streak = displayedStreak({ current: data.progress.current_streak, longest: data.progress.longest_streak, lastActive: data.progress.last_active_date }, localDate(new Date(), profile.timezone));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
        {profile.avatar_url ? <Image src={profile.avatar_url} alt="" width={88} height={88} className="rounded-full" referrerPolicy="no-referrer" /> : <div className="grid h-[88px] w-[88px] place-items-center rounded-full bg-brand-600 text-3xl font-bold text-white">{(profile.display_name ?? '?').charAt(0)}</div>}
        <div className="flex-1">
          <h1 className="h1">{profile.display_name ?? 'Learner'}</h1>
          <p className="text-sm muted">{profile.email}</p>
          <p className="mt-1 flex items-center justify-center gap-1 text-xs muted sm:justify-start"><Calendar className="h-3.5 w-3.5" aria-hidden />Learning since {new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex gap-2"><Link href="/settings" className="btn-secondary"><Settings className="h-4 w-4" aria-hidden />Settings</Link><button className="btn-ghost" onClick={signOut}>Sign out</button></div>
      </div>

      <div className="card p-5">
        <div className="flex justify-between"><div><div className="text-xs font-medium uppercase muted">Level {level.level}</div><div className="font-display text-2xl font-bold">{level.name}</div></div><div className="text-right text-sm muted">{level.xpForNext !== null ? `${level.xpForNext} XP to next level` : 'Max level'}</div></div>
        <ProgressBar value={level.progress} className="mt-3 h-3" label="Level progress" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={<Zap className="h-5 w-5" />} label="Total XP" value={data.progress.xp_total.toLocaleString()} />
        <StatCard icon={<Flame className="h-5 w-5" />} label="Current streak" value={streak} tone="orange" />
        <StatCard icon={<Flame className="h-5 w-5" />} label="Longest streak" value={data.progress.longest_streak} tone="red" />
        <StatCard icon={<Medal className="h-5 w-5" />} label="Achievements" value={`${data.mine.length}/${data.defs.length}`} tone="violet" />
      </div>

      <div className="card p-5">
        <div className="mb-3 flex justify-between"><h2 className="h2">Unlocked achievements</h2><Link href="/achievements" className="text-sm font-medium text-brand-700 dark:text-brand-300">View all</Link></div>
        {data.mine.length === 0 ? <p className="text-sm muted">None yet — complete a quiz to get started.</p> : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {data.mine.map((a) => { const d = data.defs.find((x) => x.code === a.achievement_code); return d && (
              <li key={a.achievement_code} className="flex items-center gap-3 rounded-xl bg-surface-muted p-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 text-white"><DynamicIcon name={d.icon} className="h-4 w-4" /></span><span className="text-sm font-semibold">{d.title}</span></li>
            ); })}
          </ul>
        )}
      </div>
    </div>
  );
}
