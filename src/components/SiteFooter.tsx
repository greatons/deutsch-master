import Link from 'next/link';
import { Logo } from './Logo';
import { AdBanner } from './ui';

export function SiteFooter({ inApp }: { inApp?: boolean }) {
  return (
    <footer className={inApp ? 'mt-16 border-t border-line pt-8' : 'border-t border-line bg-surface'}>
      <AdBanner placement="footer" className="!mt-0 mb-8" />
      <div className={inApp ? '' : 'mx-auto max-w-6xl px-6 py-10'}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm muted">German Made Simple. Grammar Made Natural.</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:grid-cols-3">
            <Link className="muted hover:text-ink" href="/learn">Learning Path</Link>
            <Link className="muted hover:text-ink" href="/grammar">Grammar Reference</Link>
            <Link className="muted hover:text-ink" href="/vocabulary">Vocabulary</Link>
            <Link className="muted hover:text-ink" href="/gender">German Gender</Link>
            <Link className="muted hover:text-ink" href="/quiz">Quiz Center</Link>
            <Link className="muted hover:text-ink" href="/contact">Contact</Link>
            <Link className="muted hover:text-ink" href="/privacy">Privacy Policy</Link>
            <Link className="muted hover:text-ink" href="/terms">Terms of Service</Link>
          </nav>
        </div>
        <p className="mt-8 text-xs muted">© {new Date().getFullYear()} Deutsch Master. An internet connection is required to use the app.</p>
      </div>
    </footer>
  );
}
