import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthCard } from '@/components/AuthCard';

export const metadata: Metadata = { title: 'Sign up', robots: { index: false } };

export default function Page() {
  return <Suspense><AuthCard mode="signup" /></Suspense>;
}
