'use client';
import Link from 'next/link';
import { ArrowRight, BookOpen, Brain, CalendarCheck, CheckCircle2, Clock, Flame, Gauge, Library, Medal, Target, Trophy, XCircle, Zap } from 'lucide-react';
import { useLearner } from '@/components/Providers';
import { AdBanner, DynamicIcon, EmptyState, ErrorState, PageSkeleton, ProgressBar, StatCard, useAsync } from '@/components/ui';
import dynamic from 'next/dynamic';
const ActivityChart = dynamic(() => import('@/components/Charts').then((m) => m.ActivityChart), { ssr: false, loading: () => <div className="skeleton h-[220px]" /> });
import { MasteryBars } from '@/components/MasteryBars';
import {
  getActivity, getDailyChallenges, getGrammarStats, getLessonProgress, getMastery, getProgress, getSessions,
  getUnits, getUserAchievements, getVocabulary, getAchievementDefs,
} from '@/lib/data';
import { displayedStreak, levelForXp, localDate } from '@/lib/gamification';
import { formatDuration, grammarMastery, summarise, weeklySeries } from '@/lib/analytics';
import { categoryLabel, MODE_INFO, topConfusions, weakAreas } from '@/lib/quiz/engine';
import { isLearned, isMastered } from '@/lib/srs';

export default function DashboardPage() {
  const { profile, version } = useLearner();
  const { data, error, loading, reload } = useAsync(async () => {
    const [progress, activity, sessions, mastery, grammar, achievements, defs, daily, vocab, units, lessons] = await Promise.all([
      getProgress(), getActivity(), getSessions(), getMastery(), getGrammarStats(), getUserAchievements(), getAchievementDefs(),
      getDailyChallenges(), getVocabulary(), getUnits(), getLessonProgress(),
    ]);
    return { progress, activity, sessions, mastery, grammar, achievements, defs, daily, vocab, units, lessons };
  }, [version]);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;

  const tz = profile?.timezone ?? 'UTC';
  const today = localDate(new Date(), tz);
  const { progress, activity, sessions, mastery, grammar, achievements, defs, daily, vocab, units, lessons } = data;
  const level = levelForXp(progress.xp_total);
  const streak = displayedStreak({ current: progress.current_streak, longest: progress.longest_streak, lastActive: progress.last_active_date }, today);
  const stats = summarise(activity, sessions);
  const week = weeklySeries(activity, today, 7);
  const todayXp = activity.find((a) => a.activity_date === today)?.xp ?? 0;
  const goal = profile?.daily_goal_xp ?? 50;
  const rows = [...mastery.values()];
  const learned = rows.filter(isLearned).length;
  const mastered = rows.filter((r) => isMastered(r)).length;
  const due = rows.filter((r) => new Date(r.due_at) <= new Date()).length;
  const weak = weakAreas(grammar).slice(0, 4);
  const conf = topConfusions(grammar).slice(0, 3);
  const done = new Set(lessons.filter((l) => l.completed_at).map((l) => l.lesson_id));
  const allLessons = units.flatMap((u) => u.lessons ?? []);
  const nextLesson = allLessons.find((l) => !done.has(l.id));
  const nextUnit = nextLesson ? units.find((u) => u.id === nextLesson.unit_id) : null;
  const isNew = stats.quizzes === 0;
  const firstName = profile?.display_name?.split(' ')[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">{firstName ? `Hallo, ${firstName}!` : 'Hallo!'}</h1>
          <p className="mt-1 text-sm muted">{isNew ? 'Welcome to Deutsch Master. Start your first lesson below.' : streak > 0 ? `You are on a ${streak}-day streak. Keep it going!` : 'Complete a quiz today to start a new streak.'}</p>
        </div>
        <Link href={nextLesson ? `/lessons/${nextLesson.id}` : '/quiz'} className="btn-primary">{nextLesson ? 'Continue learning' : 'Practise'} <ArrowRight className="h-4 w-4" aria-hidden /></Link>
      </div>

      {/* Level + daily goal */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium uppercase tracking-wide muted">Level {level.level}</div>
              <div className="font-display text-2xl font-bold">{level.name}</div>
            </div>
            <div className="text-right"><div className="font-display text-2xl font-bold tabular-nums">{progress.xp_total.toLocaleString()} XP</div><div className="text-xs muted">{level.xpForNext !== null ? `${level.xpForNext} XP to level ${level.level + 1}` : 'Highest level reached'}</div></div>
          </div>
          <ProgressBar value={level.progress} className="mt-4 h-3" label="Progress to next level" />
          {nextLesson && nextUnit && (
            <Link href={`/lessons/${nextLesson.id}`} className="mt-5 flex items-center gap-3 rounded-2xl bg-surface-muted p-3 transition hover:bg-brand-50 dark:hover:bg-brand-500/10">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white"><DynamicIcon name={nextUnit.icon} className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1"><div className="text-xs muted">Next lesson · {nextUnit.title}</div><div className="truncate font-semibold">{nextLesson.title}</div></div>
              <ArrowRight className="h-4 w-4 muted" aria-hidden />
            </Link>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold"><Target className="h-4 w-4 text-brand-600" aria-hidden />Daily goal</div>
          <div className="mt-2 font-display text-3xl font-bold tabular-nums">{Math.min(todayXp, goal)}<span className="text-lg muted"> / {goal} XP</span></div>
          <ProgressBar value={todayXp / goal} className="mt-3" label="Daily goal progress" />
          <p className="mt-2 text-xs muted">{todayXp >= goal ? 'Goal reached — ausgezeichnet!' : `${goal - todayXp} XP to go today.`}</p>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-orange-50 p-3 text-sm dark:bg-orange-500/10">
            <Flame className="h-5 w-5 text-orange-500" aria-hidden />
            <span><b>{streak}</b> day streak · best {progress.longest_streak}</span>
          </div>
          {streak > 0 && progress.last_active_date !== today && <p className="mt-2 text-xs font-medium text-orange-700 dark:text-orange-300">Complete a quiz today to keep your streak!</p>}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={<Zap className="h-5 w-5" />} label="Total XP" value={progress.xp_total.toLocaleString()} />
        <StatCard icon={<Library className="h-5 w-5" />} label="Words learned" value={learned} hint={`${mastered} mastered`} tone="blue" />
        <StatCard icon={<Brain className="h-5 w-5" />} label="Quizzes completed" value={stats.quizzes} tone="violet" />
        <StatCard icon={<Gauge className="h-5 w-5" />} label="Overall accuracy" value={stats.totalQuestions ? `${Math.round(stats.accuracy * 100)}%` : '—'} hint={`${stats.totalQuestions} answered`} tone="orange" />
        <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Correct answers" value={stats.correct} />
        <StatCard icon={<XCircle className="h-5 w-5" />} label="Incorrect answers" value={stats.incorrect} tone="red" />
        <StatCard icon={<Trophy className="h-5 w-5" />} label="Best quiz score" value={stats.bestScore ? `${Math.round(stats.bestScore * 100)}%` : '—'} tone="violet" />
        <StatCard icon={<Clock className="h-5 w-5" />} label="Time learning" value={formatDuration(stats.secondsLearning)} tone="blue" />
      </div>

      {isNew ? (
        <EmptyState icon={<BookOpen className="h-6 w-6" />} title="Your statistics start here" body="Every number on this dashboard comes from your own answers. Finish your first lesson or quiz to see your activity, mastery and weak areas." action={<Link href="/lessons/a1-u1-l1" className="btn-primary">Start lesson 1: Der, die, das</Link>} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="card p-5 lg:col-span-2">
              <div className="mb-3 flex items-center justify-between"><h2 className="h2">Weekly activity</h2><Link href="/progress" className="text-sm font-medium text-brand-700 dark:text-brand-300">Details</Link></div>
              <ActivityChart data={week} />
            </div>
            <div className="card p-5">
              <h2 className="h2 mb-3">Your weak areas</h2>
              {weak.length === 0 && conf.length === 0 ? (
                <p className="text-sm muted">No weak areas detected yet. Weak topics appear once you have answered at least 5 questions in a topic with under 75% accuracy.</p>
              ) : (
                <ul className="space-y-3">
                  {weak.map((w) => (
                    <li key={w.category} className="rounded-xl border border-line p-3">
                      <div className="flex justify-between text-sm font-semibold"><span>{w.label}</span><span className="tabular-nums text-red-600 dark:text-red-400">{Math.round(w.accuracy * 100)}% accuracy</span></div>
                      <p className="mt-1 text-xs muted">{w.recommendation}</p>
                    </li>
                  ))}
                  {conf.map((c) => <li key={c.category} className="text-sm"><span className="font-semibold">{c.label}</span> <span className="muted">— confused {c.count}×</span></li>)}
                </ul>
              )}
              <Link href="/quiz/play?mode=review" className="btn-primary mt-4 w-full">Start personalised review</Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="card p-5">
              <h2 className="h2 mb-4">Grammar mastery</h2>
              <MasteryBars rows={grammarMastery(grammar).filter((r) => r.total > 0).slice(0, 6)} />
              {grammarMastery(grammar).every((r) => r.total === 0) && <p className="text-sm muted">Practise grammar to see your mastery.</p>}
            </div>
            <div className="card p-5">
              <h2 className="h2 mb-4">Vocabulary mastery</h2>
              <div className="flex items-end gap-2"><span className="font-display text-3xl font-bold tabular-nums">{mastered}</span><span className="mb-1 text-sm muted">of {vocab.length} words mastered</span></div>
              <ProgressBar value={mastered / Math.max(vocab.length, 1)} className="mt-3" label="Vocabulary mastered" />
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
                <div className="rounded-xl bg-surface-muted p-2"><dt className="text-xs muted">Seen</dt><dd className="font-bold tabular-nums">{rows.length}</dd></div>
                <div className="rounded-xl bg-surface-muted p-2"><dt className="text-xs muted">Learned</dt><dd className="font-bold tabular-nums">{learned}</dd></div>
                <div className="rounded-xl bg-surface-muted p-2"><dt className="text-xs muted">Due now</dt><dd className="font-bold tabular-nums">{due}</dd></div>
              </dl>
              {due > 0 && <Link href="/vocabulary?review=1" className="btn-secondary mt-4 w-full">Review {due} due words</Link>}
            </div>
            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between"><h2 className="h2">Daily challenges</h2><Link href="/daily" className="text-sm font-medium text-brand-700 dark:text-brand-300">View</Link></div>
              <ul className="space-y-3">
                {daily.map((c) => (
                  <li key={c.challenge_code}>
                    <div className="flex items-center gap-2 text-sm">{c.completed_at ? <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden /> : <CalendarCheck className="h-4 w-4 muted" aria-hidden />}<span className={c.completed_at ? 'line-through muted' : 'font-medium'}>{c.title}</span><span className="ml-auto tabular-nums text-xs muted">{c.progress}/{c.target}</span></div>
                    <ProgressBar value={c.progress / c.target} className="mt-1.5 h-1.5" label={c.title} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="card p-5">
              <h2 className="h2 mb-3">Recent quiz results</h2>
              <ul className="divide-y divide-line">
                {sessions.slice(0, 6).map((s) => (
                  <li key={s.id} className="flex items-center gap-3 py-2.5 text-sm">
                    <span className={`grid h-9 w-12 place-items-center rounded-lg font-bold tabular-nums ${Number(s.score) >= 0.8 ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : Number(s.score) >= 0.6 ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300'}`}>{Math.round(Number(s.score) * 100)}%</span>
                    <div className="min-w-0 flex-1"><div className="truncate font-medium">{s.lesson_id ? allLessons.find((l) => l.id === s.lesson_id)?.title ?? 'Lesson' : MODE_INFO[s.mode as keyof typeof MODE_INFO]?.title ?? s.mode}</div><div className="text-xs muted">{s.correct}/{s.total} correct · {new Date(s.completed_at).toLocaleDateString()}</div></div>
                    <span className="text-xs font-semibold text-brand-700 dark:text-brand-300">+{s.xp_earned} XP</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between"><h2 className="h2">Achievements</h2><Link href="/achievements" className="text-sm font-medium text-brand-700 dark:text-brand-300">All</Link></div>
              {achievements.length === 0 ? <p className="text-sm muted">No achievements yet — finish a quiz to unlock “Erste Schritte”.</p> : (
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {achievements.slice(0, 6).map((a) => {
                    const d = defs.find((x) => x.code === a.achievement_code);
                    return <li key={a.achievement_code} className="flex items-center gap-2 rounded-xl bg-surface-muted p-2 text-xs font-semibold"><Medal className="h-4 w-4 text-violet-500" aria-hidden /><span className="truncate">{d?.title ?? categoryLabel(a.achievement_code)}</span></li>;
                  })}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
      <AdBanner placement="dashboard" />
    </div>
  );
}
