'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { Toaster } from 'sonner';
import { WifiOff } from 'lucide-react';
import { getSupabase } from '@/lib/supabase/client';
import { supabaseConfigured } from '@/lib/config';
import { getProfile, invalidateUserData, type Profile } from '@/lib/data';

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

// ---------------- Auth ----------------
interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  configured: boolean;
  signInWithGoogle: (next?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}
const AuthCtx = createContext<AuthState | null>(null);
export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error('useAuth must be used inside <Providers>');
  return c;
}

function useAuthState(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);

  const loadProfile = useCallback(async () => {
    try { setProfile(await getProfile()); } catch { setProfile(null); }
  }, []);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const sb = getSupabase();
    sb.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) await loadProfile();
      setLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') { invalidateUserData(); loadProfile(); }
      if (event === 'SIGNED_OUT') { invalidateUserData(); setProfile(null); }
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const signInWithGoogle = useCallback(async (next = '/dashboard') => {
    const sb = getSupabase();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, queryParams: { prompt: 'select_account' } } });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await getSupabase().auth.signOut();
    window.location.href = '/';
  }, []);

  const refreshProfile = useCallback(async () => { invalidateUserData(); await loadProfile(); }, [loadProfile]);

  return { user: session?.user ?? null, session, profile, loading, configured: supabaseConfigured, signInWithGoogle, signOut, refreshProfile };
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
    // Register the no-cache service worker (needed for Android install; it never caches content).
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (online) return null;
  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="offline-title" className="fixed inset-0 z-[100] grid place-items-center bg-canvas/95 p-6 backdrop-blur-sm">
      <div className="card w-full max-w-sm p-8 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-surface-muted"><WifiOff className="h-7 w-7 text-ink-muted" aria-hidden /></div>
        <h2 id="offline-title" className="h2">Internet connection required</h2>
        <p className="mt-2 text-sm muted">Please reconnect to continue learning. Deutsch Master saves your progress online, so lessons and quizzes need a connection.</p>
        <button className="btn-primary mt-6 w-full" onClick={() => setOnline(navigator.onLine)}>Try again</button>
      </div>
    </div>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const theme = useThemeState();
  const auth = useAuthState();
  const themeValue = useMemo(() => theme, [theme]);
  return (
    <ThemeCtx.Provider value={themeValue}>
      <AuthCtx.Provider value={auth}>
        {children}
        <OnlineGuard />
        <Toaster position="top-center" theme={theme.resolved} richColors closeButton />
      </AuthCtx.Provider>
    </ThemeCtx.Provider>
  );
}
