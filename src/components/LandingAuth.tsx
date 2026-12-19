'use client';
import Link from 'next/link';
import { ArrowRight, BookText } from 'lucide-react';
import { useLearner } from './Providers';

/** Landing page call-to-action. No sign-up: progress is saved on the learner's device. */
export function LandingAuthButtons() {
  const { profile } = useLearner();
  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
      <Link href="/learn" className="btn-primary px-6 py-3 text-base">Start Learning <ArrowRight className="h-4 w-4" aria-hidden /></Link>
      <Link href="/grammar" className="btn-secondary px-6 py-3 text-base"><BookText className="h-4 w-4" aria-hidden />Grammar reference</Link>
      {profile && <span className="text-sm muted sm:ml-2">No sign-up needed — your progress is saved on this device.</span>}
    </div>
  );
}

export function LandingNavAuth() {
  return <Link href="/dashboard" className="btn-primary ml-1 px-3 py-2">Open app</Link>;
}
