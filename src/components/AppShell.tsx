'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import {
  BarChart3, BookOpen, BookText, Brain, CalendarCheck, Flame, Home, LayoutGrid, ListChecks, LogOut, Map, Medal,
  Moon, Palette, Settings, Sun, Trophy, User, X, Zap, Monitor,
} from 'lucide-react';
import { useAuth, useTheme } from './Providers';
import { GoogleButton } from './ui';
import { getProgress, type Progress } from '@/lib/data';
import { displayedStreak, localDate } from '@/lib/gamification';
import { Logo } from './Logo';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: Home, auth: true },
  { href: '/learn', label: 'Learning Path', icon: Map },
  { href: '/gender', label: 'German Gender', icon: Palette },
  { href: '/grammar', label: 'Grammar Reference', icon: BookText },
  { href: '/vocabulary', label: 'Vocabulary', icon: BookOpen },
  { href: '/quiz', label: 'Quiz Center', icon: Brain },
  { href: '/daily', label: 'Daily Challenge', icon: CalendarCheck, auth: true },
  { href: '/mistakes', label: 'Mistakes', icon: ListChecks, auth: true },
  { href: '/progress', label: 'Progress', icon: BarChart3, auth: true },
  { href: '/achievements', label: 'Achievements', icon: Medal, auth: true },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy, auth: true },
];
const ACCOUNT = [
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
];
const MOBILE = [
  { href: '/dashboard', label: 'Home', icon: Home, guestHref: '/learn' },
  { href: '/learn', label: 'Learn', icon: Map },
  { href: '/quiz', label: 'Quiz', icon: Brain },
  { href: '/vocabulary', label: 'Words', icon: BookOpen },
];

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;
  return (
    <button className="btn-ghost p-2" onClick={() => setTheme(next)} aria-label={`Theme: ${theme}. Switch to ${next}`} title={`Theme: ${theme}`}>
      <Icon className="h-5 w-5" aria-hidden />
    </button>
  );
}

function Avatar({ url, name, size = 32 }: { url?: string | null; name?: string | null; size?: number }) {
  if (url) return <Image src={url} alt="" width={size} height={size} className="rounded-full" referrerPolicy="no-referrer" />;
  return <span className="grid place-items-center rounded-full bg-brand-600 text-sm font-bold text-white" style={{ width: size, height: size }}>{(name ?? '?').charAt(0).toUpperCase()}</span>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, profile, loading, signOut } = useAuth();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!user) { setProgress(null); return; }
    getProgress().then(setProgress).catch(() => setProgress(null));
  }, [user, pathname]);
  useEffect(() => setMoreOpen(false), [pathname]);

  const today = localDate(new Date(), profile?.timezone ?? 'UTC');
  const streak = progress ? displayedStreak({ current: progress.current_streak, longest: progress.longest_streak, lastActive: progress.last_active_date }, today) : 0;
  const active = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)) || (href === '/learn' && pathname.startsWith('/lessons'));
  const items = NAV.filter((n) => !n.auth || user);

  return (
    <div className="min-h-dvh lg:pl-64">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface lg:flex" aria-label="Main navigation">
        <Link href={user ? '/dashboard' : '/'} className="flex items-center gap-2.5 px-6 py-5"><Logo /></Link>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
          {items.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
              className={clsx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', active(href) ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-ink-muted hover:bg-surface-muted hover:text-ink')}>
              <Icon className="h-[18px] w-[18px]" aria-hidden />{label}
            </Link>
          ))}
          {user && <div className="my-3 border-t border-line" />}
          {user && ACCOUNT.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
              className={clsx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', active(href) ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-ink-muted hover:bg-surface-muted hover:text-ink')}>
              <Icon className="h-[18px] w-[18px]" aria-hidden />{label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-line p-4">
          {user ? (
            <div className="flex items-center gap-3">
              <Avatar url={profile?.avatar_url} name={profile?.display_name} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{profile?.display_name ?? 'Learner'}</div>
                <div className="truncate text-xs muted">{profile?.email}</div>
              </div>
              <button className="btn-ghost p-2" onClick={signOut} aria-label="Sign out" title="Sign out"><LogOut className="h-4 w-4" aria-hidden /></button>
            </div>
          ) : !loading && <GoogleButton label="Sign in with Google" />}
        </div>
      </aside>

      {/* Top bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-canvas/85 px-4 backdrop-blur lg:px-8">
        <Link href={user ? '/dashboard' : '/'} className="lg:hidden"><Logo compact /></Link>
        <div className="flex-1" />
        {user && progress && (
          <>
            <Link href="/progress" className="chip border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300" title="Current streak">
              <Flame className="h-3.5 w-3.5" aria-hidden /> <span className="tabular-nums">{streak}</span><span className="sr-only">day streak</span>
            </Link>
            <Link href="/progress" className="chip border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300" title="Total XP">
              <Zap className="h-3.5 w-3.5" aria-hidden /> <span className="tabular-nums">{progress.xp_total}</span> XP
            </Link>
          </>
        )}
        <ThemeToggle />
        {user ? (
          <Link href="/profile" className="lg:hidden" aria-label="Profile"><Avatar url={profile?.avatar_url} name={profile?.display_name} size={30} /></Link>
        ) : !loading && <Link href="/login" className="btn-primary px-3 py-1.5 lg:hidden">Sign in</Link>}
      </header>

      <main id="main" className="mx-auto max-w-6xl overflow-x-clip px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur lg:hidden" aria-label="Mobile navigation">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {MOBILE.map(({ href, label, icon: Icon, guestHref }) => {
            const h = !user && guestHref ? guestHref : href;
            const on = active(h) && !moreOpen;
            return (
              <Link key={label} href={h} aria-current={on ? 'page' : undefined} className={clsx('flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium', on ? 'text-brand-600 dark:text-brand-400' : 'text-ink-muted')}>
                <Icon className="h-5 w-5" aria-hidden />{label}
              </Link>
            );
          })}
          <button onClick={() => setMoreOpen((o) => !o)} aria-expanded={moreOpen} aria-controls="more-sheet" className={clsx('flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium', moreOpen ? 'text-brand-600 dark:text-brand-400' : 'text-ink-muted')}>
            <LayoutGrid className="h-5 w-5" aria-hidden />More
          </button>
        </div>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="More pages">
          <button className="absolute inset-0 bg-black/30" aria-label="Close menu" onClick={() => setMoreOpen(false)} />
          <div id="more-sheet" className="pb-safe absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-line bg-surface p-4 shadow-lift">
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="font-display font-bold">Menu</span>
              <button className="btn-ghost p-2" onClick={() => setMoreOpen(false)} aria-label="Close"><X className="h-5 w-5" aria-hidden /></button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[...items, ...(user ? ACCOUNT : [])].map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className={clsx('flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center text-xs font-medium', active(href) ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-surface-muted text-ink')}>
                  <Icon className="h-5 w-5" aria-hidden />{label}
                </Link>
              ))}
            </div>
            <div className="mt-3 px-1">
              {user ? <button className="btn-secondary w-full" onClick={signOut}><LogOut className="h-4 w-4" aria-hidden />Sign out</button> : <GoogleButton label="Sign in with Google" />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
