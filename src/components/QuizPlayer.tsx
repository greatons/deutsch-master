'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { toast } from 'sonner';
import { ArrowRight, Check, Clock, Flame, Lightbulb, RotateCcw, Sparkles, Trophy, X, Zap } from 'lucide-react';
import type { AnsweredQuestion, QuizMode, QuizQuestion } from '@/lib/types';
import { submitQuiz, type QuizResult } from '@/lib/data';
import { ARTICLE_GENDER, articleColor } from '@/lib/grammar';
import { levelForXp, quizScore, XP } from '@/lib/gamification';
import { ACHIEVEMENTS } from '@/lib/gamification';
import { useAuth } from './Providers';
import { AdBanner, ColoredSentence, ProgressBar, SignInPrompt, SpeakButton, Spinner } from './ui';

const optionLabel = (q: QuizQuestion, o: string) => (q.type === 'gender' ? o.charAt(0).toUpperCase() + o.slice(1) : o);

function Sentence({ q, answered }: { q: QuizQuestion; answered: boolean }) {
  if (!q.sentence) return null;
  if (!q.sentence.includes('___')) {
    const isWord = q.type === 'article' || q.type === 'gender';
    return (
      <div className="flex items-center justify-center gap-2">
        <p className={clsx('text-center font-display font-bold', isWord ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl')}>
          {isWord && answered && q.article ? (
            <><span className={`art-${q.article === 'plural' ? 'plural' : articleColor(q.article)}`}>{q.article === 'plural' ? 'die' : q.article}</span> {q.sentence}</>
          ) : q.type === 'case_id' || q.type === 'de_en' ? <ColoredSentence text={q.sentence} gender={q.article ? (q.article === 'plural' ? 'plural' : ARTICLE_GENDER[q.article]) : undefined} /> : q.sentence}
        </p>
        {(q.type === 'article' || q.type === 'gender' || q.type === 'de_en') && <SpeakButton text={answered && isWord && q.article ? `${q.article === 'plural' ? 'die' : q.article} ${q.sentence}` : q.sentence} />}
      </div>
    );
  }
  const [before, after] = q.sentence.split('___');
  const slot = q.article ? (q.article === 'plural' ? 'plural' : articleColor(q.answer)) : null;
  return (
    <p className="text-center font-display text-2xl font-bold leading-snug sm:text-3xl">
      {before}
      <span className={clsx('mx-1 inline-block min-w-[3.5rem] rounded-lg border-b-4 px-2', answered ? `border-transparent art-${slot ?? 'neuter'}` : 'border-brand-400 text-transparent')}>
        {answered ? q.answer : '___'}
      </span>
      {after}
    </p>
  );
}

export interface QuizPlayerProps {
  questions: QuizQuestion[];
  mode: QuizMode;
  title: string;
  lessonId?: string;
  timeLimitSeconds?: number;
  passTarget?: number;
  exitHref?: string;
  onRestart?: () => void;
  onFinished?: (result: QuizResult | null, answers: AnsweredQuestion[]) => void;
}

export function QuizPlayer({ questions, mode, title, lessonId, timeLimitSeconds, passTarget, exitHref = '/quiz', onRestart, onFinished }: QuizPlayerProps) {
  const { user } = useAuth();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers] = useState<AnsweredQuestion[]>([]);
  const [phase, setPhase] = useState<'playing' | 'submitting' | 'done'>('playing');
  const [result, setResult] = useState<QuizResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(timeLimitSeconds ?? 0);
  const startedAt = useRef(Date.now());
  const questionStart = useRef(Date.now());
  const continueRef = useRef<HTMLButtonElement>(null);
  const q = questions[index];
  const timed = !!timeLimitSeconds;

  const finish = useCallback(async (final: AnsweredQuestion[]) => {
    if (!final.length) { setPhase('done'); return; }
    setPhase('submitting');
    const duration = (Date.now() - startedAt.current) / 1000;
    if (!user) { setPhase('done'); onFinished?.(null, final); return; }
    try {
      const r = await submitQuiz(mode, final, duration, lessonId);
      setResult(r);
      if (r.level_after > r.level_before) toast.success(`Level up! You are now ${levelForXp(r.xp_total).name}.`);
      for (const code of r.new_achievements) {
        const a = ACHIEVEMENTS.find((x) => x.code === code);
        if (a) toast.success(`Achievement unlocked: ${a.title}`);
      }
      if (r.completed_challenges.length) toast.success(`Daily challenge completed! +${r.xp.challenges} XP`);
      onFinished?.(r, final);
    } catch (e) {
      setSubmitError((e as Error).message);
    }
    setPhase('done');
  }, [user, mode, lessonId, onFinished]);

  const choose = useCallback((option: string) => {
    if (selected || phase !== 'playing' || !q) return;
    setSelected(option);
    const correct = option === q.answer;
    const entry: AnsweredQuestion = { question: q, selected: option, correct, timeMs: Date.now() - questionStart.current };
    setAnswers((prev) => [...prev, entry]);
    if (timed) {
      setTimeout(() => {
        setSelected(null);
        questionStart.current = Date.now();
        setIndex((i) => i + 1);
      }, correct ? 450 : 1100);
    }
  }, [selected, phase, q, timed]);

  const next = useCallback(() => {
    if (!selected) return;
    if (index + 1 >= questions.length) { finish(answers); return; }
    setSelected(null);
    questionStart.current = Date.now();
    setIndex((i) => i + 1);
  }, [selected, index, questions.length, answers, finish]);

  // Timed mode: countdown; finishing when time runs out or questions run out.
  useEffect(() => {
    if (!timed || phase !== 'playing') return;
    const t = setInterval(() => setRemaining((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, [timed, phase]);
  useEffect(() => {
    if (!timed || phase !== 'playing') return;
    if (remaining <= 0 || index >= questions.length) finish(answers);
  }, [timed, remaining, index, questions.length, phase, answers, finish]);

  useEffect(() => { if (selected && !timed) continueRef.current?.focus(); }, [selected, timed]);

  // Keyboard: 1-4 choose, Enter continue.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'playing' || !q) return;
      const n = Number(e.key);
      if (!selected && n >= 1 && n <= q.options.length) choose(q.options[n - 1]);
      if (selected && e.key === 'Enter' && document.activeElement !== continueRef.current) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, q, selected, choose, next]);

  if (phase !== 'playing' || (timed && index >= questions.length)) {
    if (phase === 'submitting' || (phase === 'playing' && timed)) {
      return <div className="card grid place-items-center gap-3 p-16 text-center"><Spinner className="h-6 w-6" /><p className="muted">Saving your results…</p></div>;
    }
    return <Results answers={answers} result={result} error={submitError} mode={mode} title={title} lessonId={lessonId} passTarget={passTarget} exitHref={exitHref} onRestart={onRestart} signedIn={!!user} />;
  }
  if (!q) return null;
  const isCorrect = selected === q.answer;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center gap-3">
        <Link href={exitHref} className="btn-ghost p-2" aria-label="Quit quiz"><X className="h-5 w-5" aria-hidden /></Link>
        <ProgressBar value={timed ? answers.length / Math.max(questions.length, 1) : (index + (selected ? 1 : 0)) / questions.length} label="Quiz progress" />
        {timed ? (
          <span className={clsx('chip tabular-nums', remaining <= 10 && 'border-red-300 text-red-600')}><Clock className="h-3.5 w-3.5" aria-hidden />{Math.max(0, remaining)}s</span>
        ) : (
          <span className="text-sm font-medium tabular-nums muted">{index + 1}/{questions.length}</span>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={q.key + index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }} className="card p-6 sm:p-8">
          <p className="text-center text-sm font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-400">{q.prompt}</p>
          <div className="my-6"><Sentence q={q} answered={!!selected} /></div>
          {q.translation && <p className="-mt-2 mb-6 text-center text-sm muted">“{q.translation}”</p>}

          <div className={clsx('grid gap-3', q.options.length === 3 ? 'grid-cols-3' : q.options.some((o) => o.length > 22) ? 'grid-cols-1' : 'grid-cols-2')} role="group" aria-label="Answer options">
            {q.options.map((o, i) => {
              const isAns = o === q.answer;
              const isSel = o === selected;
              const artSlot = q.type === 'article' ? articleColor(o) : null;
              return (
                <button key={o} onClick={() => choose(o)} disabled={!!selected}
                  aria-label={`Option ${i + 1}: ${optionLabel(q, o)}`}
                  className={clsx('group relative rounded-2xl border-2 px-4 py-3.5 text-left text-[15px] font-semibold transition sm:text-base',
                    !selected && 'border-line bg-surface hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-card',
                    selected && isAns && 'animate-pop border-brand-500 bg-brand-50 dark:bg-brand-500/15',
                    selected && isSel && !isAns && 'border-red-500 bg-red-50 dark:bg-red-500/15',
                    selected && !isAns && !isSel && 'border-line opacity-60',
                    q.options.length === 3 && 'text-center')}>
                  <span className="absolute right-2 top-1.5 text-[10px] font-medium muted">{i + 1}</span>
                  <span className={artSlot ? `art-${artSlot} text-lg` : ''}>{optionLabel(q, o)}</span>
                  {selected && isAns && <Check className="ml-2 inline h-4 w-4 text-brand-600" aria-hidden />}
                </button>
              );
            })}
          </div>

          {selected && !timed && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={clsx('mt-6 rounded-2xl border p-4', isCorrect ? 'border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10' : 'border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10')} role="status" aria-live="polite">
              <div className="flex items-center gap-2 font-display font-bold">
                {isCorrect ? <><Check className="h-5 w-5 text-brand-600" aria-hidden /> Richtig! {user && <span className="ml-1 text-sm font-semibold text-brand-700 dark:text-brand-300">+{XP.correctAnswer} XP</span>}</> : <><X className="h-5 w-5 text-red-600" aria-hidden /> Not quite — the answer is “{optionLabel(q, q.answer)}”</>}
              </div>
              <p className="mt-2 flex gap-2 text-sm leading-relaxed"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden /><span>{q.explanation}</span></p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {selected && !timed && (
        <div className="mt-5 flex justify-end">
          <button ref={continueRef} className="btn-primary px-6 py-3 text-base" onClick={next}>
            {index + 1 >= questions.length ? 'See results' : 'Continue'} <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

function Results({ answers, result, error, mode, title, lessonId, passTarget, exitHref, onRestart, signedIn }: {
  answers: AnsweredQuestion[]; result: QuizResult | null; error: string | null; mode: QuizMode; title: string; lessonId?: string;
  passTarget?: number; exitHref: string; onRestart?: () => void; signedIn: boolean;
}) {
  const correct = answers.filter((a) => a.correct).length;
  const score = quizScore(correct, answers.length);
  const pct = Math.round(score * 100);
  const wrong = answers.filter((a) => !a.correct);
  const passed = passTarget ? score >= passTarget : lessonId ? score >= XP.lessonPassScore : null;
  const breakdown = useMemo(() => result ? ([
    ['Correct answers', result.xp.answers], ['Lesson complete', result.xp.lesson], ['Perfect quiz bonus', result.xp.perfect],
    ['Review session', result.xp.review], ['Words mastered', result.xp.mastery], ['Daily challenges', result.xp.challenges],
    ['All challenges bonus', result.xp.daily_bonus], ['Achievements', result.xp.achievements],
  ] as [string, number][]).filter(([, v]) => v > 0) : [], [result]);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-brand-500 to-brand-700 p-8 text-center text-white">
          <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-white/15">
            {pct === 100 ? <Sparkles className="h-8 w-8" aria-hidden /> : <Trophy className="h-8 w-8" aria-hidden />}
          </div>
          <p className="text-sm font-medium text-white/80">{title}</p>
          <p className="mt-1 font-display text-5xl font-extrabold tabular-nums">{pct}%</p>
          <p className="mt-1 text-white/90">{correct} of {answers.length} correct</p>
          {passed !== null && (
            <p className="mt-3 inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">
              {passed ? (lessonId ? 'Lesson complete! Next lesson unlocked.' : 'Mastery target reached!') : `You need ${Math.round((passTarget ?? XP.lessonPassScore) * 100)}% to pass — try again.`}
            </p>
          )}
        </div>
        <div className="p-6">
          {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300" role="alert">Your answers could not be saved: {error}</p>}
          {result && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-surface-muted p-4 text-center"><Zap className="mx-auto h-5 w-5 text-brand-600" aria-hidden /><div className="mt-1 font-display text-2xl font-bold">+{result.xp.total}</div><div className="text-xs muted">XP earned</div></div>
              <div className="rounded-2xl bg-surface-muted p-4 text-center"><Flame className="mx-auto h-5 w-5 text-orange-500" aria-hidden /><div className="mt-1 font-display text-2xl font-bold">{result.streak}</div><div className="text-xs muted">day streak</div></div>
              <div className="rounded-2xl bg-surface-muted p-4 text-center"><Trophy className="mx-auto h-5 w-5 text-violet-500" aria-hidden /><div className="mt-1 font-display text-2xl font-bold">{levelForXp(result.xp_total).name}</div><div className="text-xs muted">Level {result.level_after}</div></div>
            </div>
          )}
          {breakdown.length > 0 && (
            <ul className="mt-4 space-y-1 text-sm">{breakdown.map(([k, v]) => <li key={k} className="flex justify-between"><span className="muted">{k}</span><span className="font-semibold tabular-nums">+{v} XP</span></li>)}</ul>
          )}
          {result?.answer_cap_reached && <p className="mt-3 text-xs muted">You have reached today&apos;s XP limit for answers ({XP.dailyAnswerCap} XP). Keep practising — your mastery still improves!</p>}
          {!signedIn && <div className="mt-2"><SignInPrompt title="Save this result" body="You are practising as a guest, so this result was not saved. Sign in with Google to keep your XP, streak, mistakes and vocabulary mastery." /></div>}

          {wrong.length > 0 && (
            <div className="mt-6">
              <h3 className="h2 mb-3">Review your mistakes</h3>
              <ul className="space-y-2">
                {wrong.map((a) => (
                  <li key={a.question.key} className="rounded-xl border border-line p-3 text-sm">
                    <div className="font-medium">{a.question.sentence?.replace('___', `[${a.question.answer}]`) ?? a.question.prompt}</div>
                    <div className="mt-1"><span className="text-red-600 line-through dark:text-red-400">{optionLabel(a.question, a.selected)}</span> → <span className="font-semibold text-brand-700 dark:text-brand-300">{optionLabel(a.question, a.question.answer)}</span></div>
                    <div className="mt-1 text-xs muted">{a.question.explanation}</div>
                  </li>
                ))}
              </ul>
              {signedIn && <Link href="/mistakes" className="btn-secondary mt-3">Open mistake review</Link>}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {onRestart && <button className="btn-primary" onClick={onRestart}><RotateCcw className="h-4 w-4" aria-hidden />Practise again</button>}
            <Link href={exitHref} className="btn-secondary">{lessonId ? 'Back to learning path' : 'Back to Quiz Center'}</Link>
            {signedIn && mode !== 'review' && <Link href="/quiz/play?mode=review" className="btn-ghost">Personalised review</Link>}
          </div>
        </div>
      </div>
      <AdBanner placement="quizResults" />
    </div>
  );
}
