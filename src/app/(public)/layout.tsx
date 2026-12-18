import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { SiteFooter } from '@/components/SiteFooter';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-canvas/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
          <Link href="/" aria-label="Deutsch Master home"><Logo /></Link>
          <Link href="/learn" className="btn-primary px-3 py-2">Start learning</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>
      <SiteFooter />
    </div>
  );
}
