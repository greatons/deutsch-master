'use client';
import Link from 'next/link';
import clsx from 'clsx';
import { AlarmClock, BookOpen, Brain, CircleCheck, Crown, Languages, Layers, ListChecks, PenLine, Shapes, Shuffle, Sparkles, Target, Users } from 'lucide-react';
import { PageHeader } from '@/components/ui';
import { MODE_INFO } from '@/lib/quiz/engine';
import type { QuizMode } from '@/lib/types';

const MODES: { mode: QuizMode; icon: typeof Brain; href?: string; tag?: string }[] = [
  { mode: 'review', icon: Sparkles, tag: 'Recommended' },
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
  { mode: 'mistakes', icon: ListChecks },
  { mode: 'timed', icon: AlarmClock },
  { mode: 'mastery', icon: Crown },
];

export default function QuizCenter() {

  return (
    <div>
      <PageHeader title="Quiz Center" subtitle="Every quiz is generated from the vocabulary database and grammar rules, and adapts to your weak spots." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODES.map(({ mode, icon: Icon, href, tag }) => {
          const info = MODE_INFO[mode];
          const target = href ?? `/quiz/play?mode=${mode}`;
          const body = (
            <>
              <div className="flex items-start justify-between">
                <div className={'grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'}><Icon className="h-5 w-5" aria-hidden /></div>
                {tag && <span className="chip border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">{tag}</span>}
              </div>
              <h2 className="mt-4 font-display text-lg font-bold">{info.title}</h2>
              <p className="mt-1 text-sm muted">{info.description}</p>
              <p className="mt-3 text-xs font-medium muted">{info.seconds ? `${info.seconds} seconds` : `${info.count} questions`}</p>
            </>
          );
          return <Link key={mode} href={target} className="card p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift">{body}</Link>;
        })}
      </div>
    </div>
  );
}
