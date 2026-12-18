'use client';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import {
  AlertTriangle, BookOpen, Crown, Flame, Footprints, Gift, GraduationCap, Inbox, Key, Library, Loader2, MapPin, MessageSquare,
  Palette, Shapes, Sparkles, Sun, Target, Trophy, User, Users, Volume2, WifiOff, Wrench, Zap, type LucideIcon,
} from 'lucide-react';
import type { Article, Gender } from '@/lib/types';
import { ARTICLE_GENDER, type Slot } from '@/lib/grammar';
import { OfflineError } from '@/lib/data';
import { useAuth } from './Providers';
import { ADS, type AdPlacement } from '@/lib/config';

export { clsx };
export { ColoredSentence } from './ColoredSentence';

// ---------------- Async data hook ----------------
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<{ data: T | null; error: Error | null; loading: boolean }>({ data: null, error: null, loading: true });
  const run = useCallback(() => {
    let alive = true;
    // Keep showing existing data while refreshing, so mounted children (e.g. a quiz) are not reset.
    setState((s) => ({ ...s, loading: s.data === null, error: null }));
    fn().then((data) => alive && setState({ data, error: null, loading: false }))
      .catch((error: Error) => alive && setState({ data: null, error, loading: false }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(run, [run]);
  return { ...state, reload: run };
}

// ---------------- Article colour helpers ----------------
export function slotFor(a: Article | 'plural' | Gender): Slot {
  if (a === 'plural') return 'plural';
  if (a === 'der' || a === 'die' || a === 'das') return ARTICLE_GENDER[a];
  return a;
}

export function ArticleWord({ article, word, plural, className, size = 'md' }: { article: Article | 'plural'; word: string; plural?: boolean; className?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const slot = plural ? 'plural' : slotFor(article);
  const art = plural ? 'die' : article === 'plural' ? 'die' : article;
  return (
    <span className={clsx('font-semibold', { 'text-sm': size === 'sm', 'text-base': size === 'md', 'text-2xl': size === 'lg', 'text-4xl font-bold': size === 'xl' }, className)}>
      <span className={`art-${slot}`}>{art}</span> <span>{word}</span>
    </span>
  );
}

export function GenderBadge({ gender, className }: { gender: Gender | 'plural'; className?: string }) {
  const label = gender === 'plural' ? 'Plural' : gender.charAt(0).toUpperCase() + gender.slice(1);
  return <span className={clsx('inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold', `bg-art-${gender} art-${gender}`, className)}>{label}</span>;
}

/** Pronounces German text with the browser's built-in speech synthesis (no audio files needed). */
export function SpeakButton({ text, className }: { text: string; className?: string }) {
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window), []);
  if (!supported) return null;
  return (
    <button
      type="button"
      aria-label={`Pronounce ${text}`}
      title="Listen"
      className={clsx('rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-muted hover:text-ink', className)}
      onClick={(e) => {
        e.stopPropagation();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'de-DE';
        u.rate = 0.9;
        const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith('de'));
        if (voice) u.voice = voice;
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
      }}
    >
      <Volume2 className="h-4 w-4" aria-hidden />
    </button>
  );
}

// ---------------- Layout pieces ----------------
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="h1">{title}</h1>
        {subtitle && <p className="mt-1 text-sm muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Only the icons referenced by unit/achievement data (importing the whole set would bloat every page). */
const ICONS: Record<string, LucideIcon> = {
  Palette, User, Target, Gift, Key, Shapes, Users, MessageSquare, MapPin, Sun, BookOpen,
  Footprints, Sparkles, Library, Flame, Crown, Trophy, GraduationCap, Wrench, Zap,
};

export function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const I = ICONS[name] ?? BookOpen;
  return <I className={className} aria-hidden />;
}

export function ProgressBar({ value, className, color = 'bg-brand-500', label }: { value: number; className?: string; color?: string; label?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className={clsx('h-2.5 w-full overflow-hidden rounded-full bg-surface-muted', className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={clsx('h-full rounded-full transition-[width] duration-500', color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function StatCard({ icon, label, value, hint, tone = 'brand' }: { icon: ReactNode; label: string; value: ReactNode; hint?: ReactNode; tone?: 'brand' | 'orange' | 'blue' | 'red' | 'violet' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
    orange: 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300',
    red: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300',
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  };
  return (
    <div className="card flex items-center gap-3 p-4">
      <div className={clsx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', tones[tone])}>{icon}</div>
      <div className="min-w-0">
        <div className="truncate text-xs font-medium muted">{label}</div>
        <div className="font-display text-xl font-bold tabular-nums">{value}</div>
        {hint && <div className="truncate text-xs muted">{hint}</div>}
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('skeleton', className)} aria-hidden />;
}

export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-56" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-40" />)}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-surface-muted text-ink-muted">{icon ?? <Inbox className="h-6 w-6" aria-hidden />}</div>
      <h3 className="h2">{title}</h3>
      {body && <p className="mt-1 max-w-sm text-sm muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  const offline = error instanceof OfflineError || /fetch|network/i.test(error.message);
  return (
    <div role="alert" className="card flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-500/15">
        {offline ? <WifiOff className="h-6 w-6" aria-hidden /> : <AlertTriangle className="h-6 w-6" aria-hidden />}
      </div>
      <h3 className="h2">{offline ? 'Internet connection required' : 'Something went wrong'}</h3>
      <p className="mt-1 max-w-sm text-sm muted">{offline ? 'Please reconnect to continue learning.' : error.message}</p>
      {onRetry && <button className="btn-secondary mt-5" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={clsx('h-4 w-4 animate-spin', className)} aria-hidden />;
}

// ---------------- Dialog ----------------
export function ConfirmDialog({
  open, title, children, confirmLabel, onConfirm, onCancel, danger, busy, confirmDisabled,
}: { open: boolean; title: string; children: ReactNode; confirmLabel: string; onConfirm: () => void; onCancel: () => void; danger?: boolean; busy?: boolean; confirmDisabled?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onCancel(); }} className="w-[min(92vw,28rem)] rounded-2xl border border-line bg-surface p-0 text-ink shadow-lift backdrop:bg-black/40 backdrop:backdrop-blur-sm">
      <div className="p-6">
        <h2 className="h2">{title}</h2>
        <div className="mt-3 text-sm muted">{children}</div>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm} disabled={busy || confirmDisabled}>{busy && <Spinner />}{confirmLabel}</button>
        </div>
      </div>
    </dialog>
  );
}

// ---------------- Auth UI ----------------
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function GoogleButton({ next, label = 'Continue with Google', className }: { next?: string; label?: string; className?: string }) {
  const { signInWithGoogle, configured } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className={className}>
      <button
        type="button"
        className="btn w-full border border-line bg-white py-3 text-[15px] text-gray-800 shadow-sm hover:bg-gray-50 dark:bg-white dark:text-gray-900"
        disabled={busy || !configured}
        onClick={async () => {
          setBusy(true); setErr(null);
          try { await signInWithGoogle(next); } catch (e) { setErr((e as Error).message); setBusy(false); }
        }}
      >
        {busy ? <Spinner /> : <GoogleLogo />} {label}
      </button>
      {!configured && <p className="mt-2 text-xs text-red-600">Sign-in is unavailable: Supabase is not configured for this deployment.</p>}
      {err && <p className="mt-2 text-xs text-red-600" role="alert">{err}</p>}
    </div>
  );
}

export function SignInPrompt({ title = 'Save your progress', body = 'Sign in with Google to save XP, streaks, mistakes and vocabulary mastery across devices.', next }: { title?: string; body?: string; next?: string }) {
  return (
    <div className="card border-brand-200 bg-brand-50/60 p-5 dark:border-brand-500/30 dark:bg-brand-500/10">
      <h3 className="h2">{title}</h3>
      <p className="mt-1 text-sm muted">{body}</p>
      <GoogleButton next={next} className="mt-4 max-w-xs" label="Sign in with Google" />
    </div>
  );
}

// ---------------- AdSense banner ----------------
declare global { interface Window { adsbygoogle?: unknown[] } }

/**
 * Responsive AdSense banner. Renders nothing unless NEXT_PUBLIC_ADSENSE_CLIENT and the placement's
 * slot ID are configured. Reserves height so the layout doesn't jump when the ad loads.
 * Only use it in the allowed placements (page bottoms, quiz results, footer) — never near answers.
 */
export function AdBanner({ placement, className }: { placement: AdPlacement; className?: string }) {
  const slot = ADS.slots[placement];
  const pushed = useRef(false);
  useEffect(() => {
    if (!ADS.client || !slot || pushed.current) return;
    pushed.current = true;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* ad blocked or script not ready */ }
  }, [slot]);
  if (!ADS.client || !slot) return null;
  return (
    <aside aria-label="Advertisement" className={clsx('mx-auto mt-10 w-full max-w-3xl', className)}>
      <div className="mb-1 text-center text-[10px] uppercase tracking-wider muted">Advertisement</div>
      <ins className="adsbygoogle ad-slot block" style={{ display: 'block' }} data-ad-client={ADS.client} data-ad-slot={slot} data-ad-format="horizontal" data-full-width-responsive="true" />
    </aside>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="font-medium text-brand-700 underline-offset-2 hover:underline dark:text-brand-300">{children}</Link>;
}
