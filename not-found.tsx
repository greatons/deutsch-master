import Link from 'next/link';
import { Logo } from '@/components/Logo';

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <Link href="/" className="inline-block"><Logo /></Link>
        <p className="mt-8 font-display text-6xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold">Seite nicht gefunden</h1>
        <p className="mt-1 muted">This page doesn&apos;t exist.</p>
        <Link href="/" className="btn-primary mt-6">Back to home</Link>
      </div>
    </div>
  );
}
