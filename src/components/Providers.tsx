'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Toaster } from 'sonner';
import { WifiOff } from 'lucide-react';
import { getProfile, type Profile } from '@/lib/data';
import { subscribe } from '@/lib/local/storage';

// ---------------- Theme ----------------
type Theme = 'system' | 'light' | 'dark';
const ThemeCtx = createContext<{ theme: Theme; setTheme: (t: Theme) => void; resolved: 'light' | 'dark' }>({ theme: 'system', setTheme: () => {}, resolved: 'light' });
export const useTheme = () => useContext(ThemeCtx);

function useThemeState() {
  const [theme, setThemeState] = useState<Theme>('system');
  const [resolved, setResolved] = useState<'light' | 'dark'>('light');
  useEffect(() => {
    try { setThemeState((localStorage.getItem('dm-theme') as Theme) || 'system'); } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      setResolved(dark ? 'dark' : 'light');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    try { localStorage.setItem('dm-theme', t); } catch { /* storage unavailable */ }
  }, []);
  return { theme, setTheme, resolved };
}

// ---------------- Learner (progress saved on this device; no accounts) ----------------
interface LearnerState { profile: Profile | null; ready: boolean; refreshProfile: () => Promise<void>; version: number }
const LearnerCtx = createContext<LearnerState>({ profile: null, ready: false, refreshProfile: async () => {}, version: 0 });
export const useLearner = () => useContext(LearnerCtx);

function useLearnerState(): LearnerState {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [version, setVersion] = useState(0);
  const refreshProfile = useCallback(async () => { setProfile(await getProfile()); }, []);
  useEffect(() => {
    refreshProfile();
    // Re-render when progress changes (this tab or another tab).
    return subscribe(() => { refreshProfile(); setVersion((v) => v + 1); });
  }, [refreshProfile]);
  return { profile, ready: profile !== null, refreshProfile, version };
}

// ---------------- Online-only guard ----------------
function OnlineGuard() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    // The service worker never caches; it only shows the offline message for page loads without internet.
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (online) return null;
  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="offline-title" className="fixed inset-0 z-[100] grid place-items-center bg-canvas/95 p-6 backdrop-blur-sm">
      <div className="card w-full max-w-sm p-8 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-surface-muted"><WifiOff className="h-7 w-7 text-ink-muted" aria-hidden /></div>
        <h2 id="offline-title" className="h2">Internet connection required</h2>
        <p className="mt-2 text-sm muted">Please reconnect to continue learning. Lessons and quizzes load from the internet.</p>
        <button className="btn-primary mt-6 w-full" onClick={() => setOnline(navigator.onLine)}>Try again</button>
      </div>
    </div>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const theme = useThemeState();
  const learner = useLearnerState();
  const themeValue = useMemo(() => theme, [theme]);
  return (
    <ThemeCtx.Provider value={themeValue}>
      <LearnerCtx.Provider value={learner}>
        {children}
        <OnlineGuard />
        <Toaster position="top-center" theme={theme.resolved} richColors closeButton />
      </LearnerCtx.Provider>
    </ThemeCtx.Provider>
  );
}
