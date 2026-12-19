'use client';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAuth } from './Providers';
import { GoogleButton } from './ui';

export function LandingAuthButtons() {
  const { user, loading } = useAuth();
  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-start">
      <Link href={user ? '/dashboard' : '/learn'} className="btn-primary px-6 py-3 text-base">
        {user ? 'Go to dashboard' : 'Start Learning'} <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
      {!user && !loading && <GoogleButton label="Sign in with Google" className="sm:w-64" />}
    </div>
  );
}

export function LandingNavAuth() {
  const { user } = useAuth();
  return user ? <Link href="/dashboard" className="btn-primary ml-1 px-3 py-2">Dashboard</Link> : <Link href="/login" className="btn-primary ml-1 px-3 py-2">Sign in</Link>;
}
