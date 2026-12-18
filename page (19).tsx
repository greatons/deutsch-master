import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthCard } from '@/components/AuthCard';

export const metadata: Metadata = { title: 'Log in', robots: { index: false } };

export default function Page() {
  return <Suspense><AuthCard mode="login" /></Suspense>;
}
