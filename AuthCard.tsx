'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check } from 'lucide-react';
import { Logo } from './Logo';
import { GoogleButton } from './ui';

export function AuthCard({ mode }: { mode: 'login' | 'signup' }) {
  const params = useSearchParams();
  const next = params.get('next') ?? '/dashboard';
  const error = params.get('error');
  return (
    <div className="grid min-h-dvh place-items-center bg-[radial-gradient(50rem_25rem_at_50%_-10%,rgb(18_183_106/0.12),transparent)] px-4 py-10">
      <div className="card w-full max-w-md p-8">
        <Link href="/" className="mb-6 inline-block" aria-label="Home"><Logo /></Link>
        <h1 className="h1">{mode === 'login' ? 'Welcome back' : 'Create your free account'}</h1>
        <p className="mt-2 text-sm muted">{mode === 'login' ? 'Sign in to continue your streak and pick up where you left off.' : 'Sign up with Google in one click. Your progress is saved securely in the cloud.'}</p>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">Sign-in did not complete. Please try again.</p>}
        <GoogleButton next={next} className="mt-6" label={mode === 'login' ? 'Sign in with Google' : 'Sign up with Google'} />
        <ul className="mt-6 space-y-2 text-sm muted">
          {['Save XP, streaks and achievements', 'Personalised review of your mistakes', 'Sync between phone and computer'].map((t) => <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-brand-600" aria-hidden />{t}</li>)}
        </ul>
        <p className="mt-6 text-sm muted">
          {mode === 'login' ? <>New here? <Link className="font-medium text-brand-700 dark:text-brand-300" href={`/signup?next=${encodeURIComponent(next)}`}>Create an account</Link></> : <>Already have an account? <Link className="font-medium text-brand-700 dark:text-brand-300" href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link></>}
          {' · '}<Link className="font-medium text-brand-700 dark:text-brand-300" href="/learn">Continue as guest</Link>
        </p>
        <p className="mt-4 text-xs muted">By continuing you agree to our <Link className="underline" href="/terms">Terms</Link> and <Link className="underline" href="/privacy">Privacy Policy</Link>.</p>
      </div>
    </div>
  );
}
