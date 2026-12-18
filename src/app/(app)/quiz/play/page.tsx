'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ListChecks } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { QuizPlayer } from '@/components/QuizPlayer';
import { EmptyState, ErrorState, PageSkeleton, SignInPrompt } from '@/components/ui';
import { getBank, getGrammarStats, getMastery, getMistakes, getVocabulary } from '@/lib/data';
import { buildModeQuiz, MODE_INFO, type QuizContext } from '@/lib/quiz/engine';
import { guestQuizzesLeft, recordGuestQuiz } from '@/lib/guest';
import type { Category, QuizMode, QuizQuestion } from '@/lib/types';
import { CATEGORIES, CATEGORY_LABELS } from '@/lib/types';

const AUTH_MODES: QuizMode[] = ['mistakes', 'review', 'mastery'];

function Play() {
  const params = useSearchParams();
  const raw = params.get('mode') as QuizMode | null;
  const mode: QuizMode = raw && raw in MODE_INFO && raw !== 'flashcards' && raw !== 'lesson' ? raw : 'mixed';
  const category = params.get('category') as Category | null;
  const mistakeTopic = params.get('topic');
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState<{ questions: QuizQuestion[] | null; error: Error | null; blocked: 'auth' | 'limit' | null }>({ questions: null, error: null, blocked: null });
  const [run, setRun] = useState(0);

  const build = useCallback(async () => {
    setState({ questions: null, error: null, blocked: null });
    if (AUTH_MODES.includes(mode) && !user) return setState({ questions: null, error: null, blocked: 'auth' });
    if (!user && guestQuizzesLeft() <= 0) return setState({ questions: null, error: null, blocked: 'limit' });
    try {
      const [vocab, bank, mastery, grammar, mistakes] = await Promise.all([
        getVocabulary(), getBank(),
        user ? getMastery() : Promise.resolve(new Map()),
        user ? getGrammarStats() : Promise.resolve([]),
        user && mode === 'mistakes' ? getMistakes() : Promise.resolve([]),
      ]);
      const pool = category && CATEGORIES.includes(category) ? vocab.filter((v) => v.category === category) : vocab;
      const ctx: QuizContext = {
        vocab: pool, bank, mastery, grammar,
        mistakes: mistakeTopic ? mistakes.filter((m) => m.category === mistakeTopic) : mistakes,
      };
      const questions = buildModeQuiz(mode, ctx);
      if (!user && questions.length) recordGuestQuiz();
      setState({ questions, error: null, blocked: null });
      setRun((r) => r + 1);
    } catch (e) {
      setState({ questions: null, error: e as Error, blocked: null });
    }
  }, [mode, user, category, mistakeTopic]);

  useEffect(() => { if (!authLoading) build(); }, [authLoading, build]);

  const info = MODE_INFO[mode];
  const title = category ? `${CATEGORY_LABELS[category]} practice` : info.title;
  if (state.blocked === 'auth') return <div className="mx-auto max-w-xl"><SignInPrompt next={`/quiz/play?mode=${mode}`} title={`${info.title} needs an account`} body="This mode uses your saved mistakes and mastery data. Sign in with Google to unlock it." /></div>;
  if (state.blocked === 'limit') return <div className="mx-auto max-w-xl"><SignInPrompt next={`/quiz/play?mode=${mode}`} title="You've used today's free guest quizzes" body="Sign in with Google for unlimited quizzes. It's free, and your progress will be saved." /></div>;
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
      onRestart={user || guestQuizzesLeft() > 0 ? build : undefined} />
  );
}

export default function PlayPage() {
  return <Suspense fallback={<PageSkeleton rows={1} />}><Play /></Suspense>;
}
