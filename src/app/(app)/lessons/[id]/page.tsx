'use client';
import { use, useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, ArrowRight, Lightbulb, Lock, Play } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { QuizPlayer } from '@/components/QuizPlayer';
import { AdBanner, ColoredSentence as CS, EmptyState, ErrorState, PageSkeleton, SignInPrompt, SpeakButton, useAsync } from '@/components/ui';
import { getBank, getLessonProgress, getMastery, getUnits, getVocabulary } from '@/lib/data';
import { buildLessonQuiz } from '@/lib/quiz/engine';
import { lessonStates } from '@/lib/unlock';
import { guestQuizzesLeft, recordGuestQuiz } from '@/lib/guest';
import { articleColor, buildNounMap, type Slot } from '@/lib/grammar';
import type { LessonSection, QuizQuestion } from '@/lib/types';

function cellColor(text: string, colIndex: number, head: string[]): string {
  const h = (head[colIndex] ?? '').toLowerCase();
  const first = text.split(/[\s/]/)[0];
  if (/plural/.test(h)) return 'art-plural';
  if (/^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines)$/i.test(first)) {
    if (/masc/.test(h)) return 'art-masculine';
    if (/fem/.test(h)) return 'art-feminine';
    if (/neut/.test(h)) return 'art-neuter';
    const c = articleColor(first);
    return c ? `art-${c}` : '';
  }
  return '';
}

function SectionTable({ table }: { table: NonNullable<LessonSection['table']> }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-sm">
        <thead className="bg-surface-muted"><tr>{table.head.map((h) => <th key={h} scope="col" className="px-3 py-2 text-left font-semibold">{h}</th>)}</tr></thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className={`px-3 py-2 font-medium ${cellColor(c, j, table.head)}`}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, loading: authLoading } = useAuth();
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [run, setRun] = useState(0);

  const { data, error, loading, reload } = useAsync(async () => {
    const [units, progress, vocab] = await Promise.all([getUnits(), user ? getLessonProgress() : Promise.resolve([]), getVocabulary()]);
    return { units, progress, nouns: buildNounMap(vocab) };
  }, [user?.id]);

  const info = useMemo(() => {
    if (!data) return null;
    const lessons = data.units.flatMap((u) => u.lessons ?? []);
    const idx = lessons.findIndex((l) => l.id === id);
    if (idx < 0) return null;
    const completed = new Set(data.progress.filter((p) => p.completed_at).map((p) => p.lesson_id));
    const state = lessonStates(data.units, completed, !!user).get(id);
    return { lesson: lessons[idx], unit: data.units.find((u) => u.id === lessons[idx].unit_id)!, prev: lessons[idx - 1], next: lessons[idx + 1], state };
  }, [data, id, user]);

  const start = useCallback(async () => {
    if (!info) return;
    if (!user) {
      if (guestQuizzesLeft() <= 0) return;
      recordGuestQuiz();
    }
    const [vocab, bank, mastery] = await Promise.all([getVocabulary(), getBank(), user ? getMastery() : Promise.resolve(new Map())]);
    setQuiz(buildLessonQuiz(info.lesson.practice, info.lesson.id, { vocab, bank, mastery }));
    setRun((r) => r + 1);
    window.scrollTo({ top: 0 });
  }, [info, user]);

  if (loading || authLoading) return <PageSkeleton rows={2} />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!info) return <EmptyState title="Lesson not found" body="This lesson does not exist." action={<Link href="/learn" className="btn-primary">Back to learning path</Link>} />;

  const { lesson, unit, prev, next, state } = info;
  if (state === 'locked') {
    return (
      <div className="mx-auto max-w-xl">
        <EmptyState icon={<Lock className="h-6 w-6" />} title={`“${lesson.title}” is locked`}
          body={user ? `Pass “${prev?.title}” with at least 70% to unlock this lesson.` : 'Guests can preview the first lesson of each unit. Sign in to unlock every lesson and save your progress.'}
          action={user && prev ? <Link href={`/lessons/${prev.id}`} className="btn-primary">Go to “{prev.title}”</Link> : undefined} />
        {!user && <div className="mt-4"><SignInPrompt next={`/lessons/${lesson.id}`} /></div>}
      </div>
    );
  }

  if (quiz) {
    return (
      <QuizPlayer key={run} questions={quiz} mode="lesson" lessonId={lesson.id} title={lesson.title} exitHref="/learn"
        onRestart={user || guestQuizzesLeft() > 0 ? start : undefined}
        onFinished={() => reload()} />
    );
  }

  const c = lesson.content;
  const ColoredSentence = ({ text }: { text: string }) => <CS text={text} nouns={data?.nouns as Map<string, Slot>} />;
  const guestLeft = !user ? guestQuizzesLeft() : Infinity;
  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/learn" className="btn-ghost -ml-3 mb-2"><ArrowLeft className="h-4 w-4" aria-hidden />Learning path</Link>
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-400">{unit.title} · Lesson {lesson.position}</p>
      <h1 className="h1 mt-1">{lesson.title}</h1>
      <p className="mt-2 text-lg muted">{lesson.summary}</p>

      <div className="card mt-6 space-y-6 p-6 sm:p-8">
        <p className="leading-relaxed">{c.intro}</p>
        {c.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="h2">{s.heading}</h2>
            <p className="mt-2 leading-relaxed text-ink/90"><ColoredSentence text={s.body} /></p>
            {s.table && <SectionTable table={s.table} />}
          </section>
        ))}
      </div>

      {c.examples.length > 0 && (
        <section className="mt-6" aria-labelledby="examples">
          <h2 id="examples" className="h2 mb-3">Examples</h2>
          <div className="space-y-3">
            {c.examples.map((e) => (
              <div key={e.de} className="card p-5">
                <div className="flex items-start justify-between gap-2"><p className="font-display text-xl font-semibold"><ColoredSentence text={e.de} /></p><SpeakButton text={e.de} /></div>
                <p className="mt-1 text-sm muted">{e.en}</p>
                {e.breakdown && <ul className="mt-3 space-y-1 border-t border-line pt-3 text-sm">{e.breakdown.map((b) => <li key={b} className="flex gap-2"><span className="text-brand-600">•</span><span><ColoredSentence text={b} /></span></li>)}</ul>}
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className="card border-amber-200 bg-amber-50/50 p-5 dark:border-amber-500/30 dark:bg-amber-500/5">
          <h2 className="flex items-center gap-2 font-display font-bold"><Lightbulb className="h-5 w-5 text-amber-500" aria-hidden />Memory tips</h2>
          <ul className="mt-2 space-y-2 text-sm">{c.tips.map((t) => <li key={t}><ColoredSentence text={t} /></li>)}</ul>
        </section>
        <section className="card border-red-200 bg-red-50/50 p-5 dark:border-red-500/30 dark:bg-red-500/5">
          <h2 className="flex items-center gap-2 font-display font-bold"><AlertTriangle className="h-5 w-5 text-red-500" aria-hidden />Common mistakes</h2>
          <ul className="mt-2 space-y-2 text-sm">{c.mistakes.map((t) => <li key={t}><ColoredSentence text={t} /></li>)}</ul>
        </section>
      </div>

      <div className="card mt-6 flex flex-col items-center gap-3 p-6 text-center">
        <h2 className="h2">Ready to practise?</h2>
        <p className="text-sm muted">{user ? `Score at least 70% to complete the lesson${state === 'completed' ? '' : ` and earn +${lesson.xp_reward} XP`}.` : guestLeft > 0 ? `Guest mode: ${guestLeft} free ${guestLeft === 1 ? 'quiz' : 'quizzes'} left today. Results are not saved.` : 'You have used today\'s free guest quizzes. Sign in to keep practising.'}</p>
        {guestLeft > 0 ? <button className="btn-primary px-6 py-3 text-base" onClick={start}><Play className="h-4 w-4" aria-hidden />Start practice</button> : <SignInPrompt next={`/lessons/${lesson.id}`} title="Keep practising" />}
      </div>

      <nav className="mt-6 flex justify-between gap-3" aria-label="Lesson navigation">
        {prev ? <Link href={`/lessons/${prev.id}`} className="btn-secondary"><ArrowLeft className="h-4 w-4" aria-hidden />{prev.title}</Link> : <span />}
        {next && <Link href={`/lessons/${next.id}`} className="btn-secondary">{next.title}<ArrowRight className="h-4 w-4" aria-hidden /></Link>}
      </nav>
      <AdBanner placement="lesson" />
    </article>
  );
}
