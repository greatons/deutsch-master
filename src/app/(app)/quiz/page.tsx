'use client';
import Link from 'next/link';
import clsx from 'clsx';
import { AlarmClock, BookOpen, Brain, CircleCheck, Crown, Languages, Layers, ListChecks, Lock, PenLine, Shapes, Shuffle, Sparkles, Target, Users } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { PageHeader, SignInPrompt } from '@/components/ui';
import { MODE_INFO } from '@/lib/quiz/engine';
import type { QuizMode } from '@/lib/types';
import { useEffect, useState } from 'react';
import { guestQuizzesLeft } from '@/lib/guest';

const MODES: { mode: QuizMode; icon: typeof Brain; auth?: boolean; href?: string; tag?: string }[] = [
  { mode: 'review', icon: Sparkles, auth: true, tag: 'Recommended' },
  { mode: 'article', icon: Shapes },
  { mode: 'translation', icon: Languages },
  { mode: 'gender', icon: Users },
  { mode: 'cases', icon: Layers },
  { mode: 'definite', icon: Target },
  { mode: 'indefinite', icon: CircleCheck },
  { mode: 'correction', icon: PenLine },
  { mode: 'grammar', icon: Brain },
  { mode: 'flashcards', icon: BookOpen, href: '/vocabulary?flashcards=1' },
  { mode: 'mixed', icon: Shuffle },
  { mode: 'mistakes', icon: ListChecks, auth: true },
  { mode: 'timed', icon: AlarmClock },
  { mode: 'mastery', icon: Crown, auth: true },
];

export default function QuizCenter() {
  const { user } = useAuth();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => { if (!user) setLeft(guestQuizzesLeft()); }, [user]);

  return (
    <div>
      <PageHeader title="Quiz Center" subtitle="Every quiz is generated from the vocabulary database and grammar rules, and adapts to your weak spots." />
      {!user && (
        <div className="mb-6">
          <SignInPrompt next="/quiz" title={left === 0 ? 'Daily guest limit reached' : `Guest mode: ${left ?? '…'} free quizzes left today`} body="Guest results are not saved. Sign in with Google for unlimited quizzes, mistake review, personalised review and mastery challenges." />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODES.map(({ mode, icon: Icon, auth, href, tag }) => {
          const info = MODE_INFO[mode];
          const locked = auth && !user;
          const target = href ?? `/quiz/play?mode=${mode}`;
          const body = (
            <>
              <div className="flex items-start justify-between">
                <div className={clsx('grid h-11 w-11 place-items-center rounded-xl', locked ? 'bg-surface-muted text-ink-muted' : 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300')}><Icon className="h-5 w-5" aria-hidden /></div>
                {tag && !locked && <span className="chip border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">{tag}</span>}
                {locked && <span className="chip"><Lock className="h-3 w-3" aria-hidden />Sign in</span>}
              </div>
              <h2 className="mt-4 font-display text-lg font-bold">{info.title}</h2>
              <p className="mt-1 text-sm muted">{info.description}</p>
              <p className="mt-3 text-xs font-medium muted">{info.seconds ? `${info.seconds} seconds` : `${info.count} questions`}</p>
            </>
          );
          return locked ? (
            <div key={mode} className="card p-5 opacity-75" aria-disabled="true">{body}</div>
          ) : (
            <Link key={mode} href={target} className="card p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift">{body}</Link>
          );
        })}
      </div>
    </div>
  );
}
