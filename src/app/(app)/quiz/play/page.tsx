'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ListChecks } from 'lucide-react';
import { QuizPlayer } from '@/components/QuizPlayer';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui';
import { getBank, getGrammarStats, getMastery, getMistakes, getVocabulary } from '@/lib/data';
import { buildModeQuiz, MODE_INFO, type QuizContext } from '@/lib/quiz/engine';
import type { Category, QuizMode, QuizQuestion } from '@/lib/types';
import { CATEGORIES, CATEGORY_LABELS } from '@/lib/types';


function Play() {
  const params = useSearchParams();
  const raw = params.get('mode') as QuizMode | null;
  const mode: QuizMode = raw && raw in MODE_INFO && raw !== 'flashcards' && raw !== 'lesson' ? raw : 'mixed';
  const category = params.get('category') as Category | null;
  const mistakeTopic = params.get('topic');
  const [state, setState] = useState<{ questions: QuizQuestion[] | null; error: Error | null; blocked: 'auth' | 'limit' | null }>({ questions: null, error: null, blocked: null });
  const [run, setRun] = useState(0);

  const build = useCallback(async () => {
    setState({ questions: null, error: null, blocked: null });
    try {
      const [vocab, bank, mastery, grammar, mistakes] = await Promise.all([
        getVocabulary(), getBank(),
        getMastery(),
        getGrammarStats(),
        mode === 'mistakes' ? getMistakes() : Promise.resolve([]),
      ]);
      const pool = category && CATEGORIES.includes(category) ? vocab.filter((v) => v.category === category) : vocab;
      const ctx: QuizContext = {
        vocab: pool, bank, mastery, grammar,
        mistakes: mistakeTopic ? mistakes.filter((m) => m.category === mistakeTopic) : mistakes,
      };
      const questions = buildModeQuiz(mode, ctx);
      setState({ questions, error: null, blocked: null });
      setRun((r) => r + 1);
    } catch (e) {
      setState({ questions: null, error: e as Error, blocked: null });
    }
  }, [mode, category, mistakeTopic]);

  useEffect(() => { build(); }, [build]);

  const info = MODE_INFO[mode];
  const title = category ? `${CATEGORY_LABELS[category]} practice` : info.title;
  if (state.error) return <ErrorState error={state.error} onRetry={build} />;
  if (!state.questions) return <PageSkeleton rows={1} />;
  if (state.questions.length === 0) {
    return mode === 'mistakes'
      ? <EmptyState icon={<ListChecks className="h-6 w-6" />} title="No mistakes to review" body="Great work — you have no open mistakes. Wrong answers from any quiz will appear here." action={<Link href="/quiz" className="btn-primary">Take a quiz</Link>} />
      : <EmptyState title="No questions available" body="There are no questions for this selection yet." action={<Link href="/quiz" className="btn-primary">Back to Quiz Center</Link>} />;
  }
  return (
    <QuizPlayer key={run} questions={state.questions} mode={mode} title={title} timeLimitSeconds={info.seconds}
      passTarget={mode === 'mastery' ? 0.9 : undefined} exitHref={category ? '/vocabulary' : '/quiz'}
      onRestart={build} />
  );
}

export default function PlayPage() {
  return <Suspense fallback={<PageSkeleton rows={1} />}><Play /></Suspense>;
}
