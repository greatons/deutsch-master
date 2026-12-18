'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { ArrowLeft, Check, RotateCcw, X } from 'lucide-react';
import type { AnsweredQuestion, MasteryRow, VocabItem } from '@/lib/types';
import { buildFlashcards, flashcardQuestion } from '@/lib/quiz/engine';
import { submitQuiz } from '@/lib/data';
import { useAuth } from './Providers';
import { GenderBadge, ProgressBar, SignInPrompt, SpeakButton, Spinner } from './ui';

/** Vocabulary memorisation: self-graded flashcards that feed the spaced-repetition schedule. */
export function Flashcards({ vocab, mastery, onExit }: { vocab: VocabItem[]; mastery: Map<number, MasteryRow>; onExit: () => void }) {
  const { user } = useAuth();
  const [seed, setSeed] = useState(0);
  const cards = useMemo(() => buildFlashcards({ vocab, bank: [], mastery }, 15), [vocab, mastery, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answers, setAnswers] = useState<AnsweredQuestion[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const shownAt = useRef(Date.now());
  const done = i >= cards.length;
  const v = cards[i];

  const grade = (known: boolean) => {
    if (!v) return;
    const { q, selected } = flashcardQuestion(v, known);
    setAnswers((a) => [...a, { question: q, selected, correct: known, timeMs: Date.now() - shownAt.current }]);
    setFlipped(false);
    shownAt.current = Date.now();
    setI((x) => x + 1);
  };

  useEffect(() => {
    if (!done || !user || !answers.length || saving || saved) return;
    setSaving(true);
    submitQuiz('flashcards', answers, answers.reduce((s, a) => s + a.timeMs, 0) / 1000)
      .then((r) => setSaved(`+${r.xp.total} XP · ${r.newly_mastered} newly mastered`))
      .catch((e) => setSaved(`Could not save: ${(e as Error).message}`))
      .finally(() => setSaving(false));
  }, [done, user, answers, saving, saved]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f); }
      if (flipped && (e.key === '1' || e.key === 'ArrowLeft')) grade(false);
      if (flipped && (e.key === '2' || e.key === 'ArrowRight')) grade(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (done) {
    const known = answers.filter((a) => a.correct).length;
    return (
      <div className="mx-auto max-w-lg">
        <div className="card p-8 text-center">
          <h2 className="h1">Session complete</h2>
          <p className="mt-2 muted">You knew {known} of {answers.length} words.</p>
          {user && <p className="mt-3 text-sm font-semibold text-brand-700 dark:text-brand-300">{saving ? <><Spinner className="mr-1 inline" />Saving…</> : saved}</p>}
          <div className="mt-6 flex justify-center gap-2">
            <button className="btn-primary" onClick={() => { setSeed((s) => s + 1); setI(0); setAnswers([]); setSaved(null); }}><RotateCcw className="h-4 w-4" aria-hidden />Another round</button>
            <button className="btn-secondary" onClick={onExit}>Back to vocabulary</button>
          </div>
        </div>
        {!user && <div className="mt-4"><SignInPrompt title="Save your flashcard progress" body="Sign in so the review system remembers which words you know and schedules the rest." /></div>}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-5 flex items-center gap-3">
        <button className="btn-ghost p-2" onClick={onExit} aria-label="Exit flashcards"><ArrowLeft className="h-5 w-5" aria-hidden /></button>
        <ProgressBar value={i / cards.length} label="Flashcard progress" />
        <span className="text-sm tabular-nums muted">{i + 1}/{cards.length}</span>
      </div>
      <button onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Card back' : 'Show answer'}
        className={clsx('card flex min-h-[19rem] w-full flex-col items-center justify-center p-8 text-center transition', flipped && `bg-art-${v.gender}`)}>
        {!flipped ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-wide muted">What is the article?</p>
            <p className="mt-4 font-display text-5xl font-bold">{v.word}</p>
            <p className="mt-3 muted">the {v.english}</p>
            <p className="mt-8 text-xs muted">Tap or press Space to reveal</p>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2"><p className="font-display text-5xl font-bold"><span className={`art-${v.gender}`}>{v.article}</span> {v.word}</p><SpeakButton text={`${v.article} ${v.word}`} /></div>
            <div className="mt-3 flex items-center gap-2"><GenderBadge gender={v.gender} />{v.plural && <span className="text-sm"><span className="art-plural font-semibold">die</span> {v.plural}</span>}</div>
            <p className="mt-5 font-medium">{v.example_de}</p>
            <p className="text-sm muted">{v.example_en}</p>
          </>
        )}
      </button>
      <div className={clsx('mt-5 grid grid-cols-2 gap-3 transition', !flipped && 'pointer-events-none opacity-40')}>
        <button className="btn border-2 border-red-200 bg-red-50 py-3 text-red-700 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300" onClick={() => grade(false)} disabled={!flipped}><X className="h-4 w-4" aria-hidden />Again</button>
        <button className="btn border-2 border-brand-200 bg-brand-50 py-3 text-brand-700 hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300" onClick={() => grade(true)} disabled={!flipped}><Check className="h-4 w-4" aria-hidden />I knew it</button>
      </div>
      <p className="mt-3 text-center text-xs muted">Be honest — the review system uses your answers to schedule each word. <Link href="/quiz" className="underline">Quiz Center</Link></p>
    </div>
  );
}
