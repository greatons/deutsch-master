'use client';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AlertTriangle, Monitor, Moon, RotateCcw, Save, Sun } from 'lucide-react';
import clsx from 'clsx';
import { useAuth, useTheme } from '@/components/Providers';
import { ConfirmDialog, PageHeader, PageSkeleton, Spinner } from '@/components/ui';
import { resetProgress, updateProfile } from '@/lib/data';

function timezones(): string[] {
  try { return (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone'); }
  catch { return ['UTC', 'Europe/Berlin', 'Europe/London', 'America/New_York', 'Asia/Manila']; }
}

export default function SettingsPage() {
  const { profile, user, refreshProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const zones = useMemo(timezones, []);
  const [form, setForm] = useState({ display_name: '', timezone: 'UTC', daily_goal_xp: 50, show_on_leaderboard: false, leaderboard_name: '' });
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (profile) setForm({ display_name: profile.display_name ?? '', timezone: profile.timezone, daily_goal_xp: profile.daily_goal_xp, show_on_leaderboard: profile.show_on_leaderboard, leaderboard_name: profile.leaderboard_name ?? '' });
  }, [profile]);

  if (!profile || !user) return <PageSkeleton rows={2} />;
  const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const save = async () => {
    const nick = form.leaderboard_name.trim();
    if (nick && (nick.length < 2 || nick.length > 24)) return toast.error('Nickname must be 2–24 characters.');
    setSaving(true);
    try {
      await updateProfile({ display_name: form.display_name.trim() || null, timezone: form.timezone, daily_goal_xp: form.daily_goal_xp, show_on_leaderboard: form.show_on_leaderboard, leaderboard_name: nick || null }, user.id);
      await refreshProfile();
      toast.success('Settings saved');
    } catch (e) { toast.error((e as Error).message); }
    setSaving(false);
  };

  const doReset = async () => {
    setResetting(true);
    try {
      await resetProgress();
      toast.success('Your learning progress has been reset.');
      setResetOpen(false); setConfirmText('');
    } catch (e) { toast.error(`Reset failed: ${(e as Error).message}`); }
    setResetting(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Settings" subtitle="Manage your account, learning preferences and privacy." />

      <section className="card space-y-4 p-6" aria-labelledby="acc-h">
        <h2 id="acc-h" className="h2">Account</h2>
        <div><label className="label" htmlFor="name">Display name</label><input id="name" className="input" maxLength={60} value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} /></div>
        <div><span className="label">Email</span><p className="text-sm muted">{profile.email} · signed in with Google</p></div>
      </section>

      <section className="card space-y-4 p-6" aria-labelledby="learn-h">
        <h2 id="learn-h" className="h2">Learning</h2>
        <div>
          <label className="label" htmlFor="tz">Timezone</label>
          <select id="tz" className="input" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })}>
            {!zones.includes(form.timezone) && <option value={form.timezone}>{form.timezone}</option>}
            {zones.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <p className="mt-1 text-xs muted">Used for streaks and daily challenges. {deviceTz !== form.timezone && <button className="font-semibold text-brand-700 underline dark:text-brand-300" onClick={() => setForm({ ...form, timezone: deviceTz })}>Use this device&apos;s timezone ({deviceTz})</button>}</p>
        </div>
        <div>
          <label className="label" htmlFor="goal">Daily goal: {form.daily_goal_xp} XP</label>
          <input id="goal" type="range" min={20} max={200} step={10} className="w-full accent-brand-600" value={form.daily_goal_xp} onChange={(e) => setForm({ ...form, daily_goal_xp: Number(e.target.value) })} />
          <div className="flex justify-between text-xs muted"><span>Casual (20)</span><span>Regular (50)</span><span>Intense (200)</span></div>
        </div>
        <div>
          <span className="label">Appearance</span>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme">
            {([['light', 'Light', Sun], ['dark', 'Dark', Moon], ['system', 'System', Monitor]] as const).map(([v, l, I]) => (
              <button key={v} role="radio" aria-checked={theme === v} onClick={() => { setTheme(v); updateProfile({ theme: v }, user.id).catch(() => {}); }}
                className={clsx('flex items-center justify-center gap-2 rounded-xl border-2 p-3 text-sm font-medium', theme === v ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-line')}><I className="h-4 w-4" aria-hidden />{l}</button>
            ))}
          </div>
        </div>
      </section>

      <section id="privacy" className="card scroll-mt-20 space-y-4 p-6" aria-labelledby="priv-h">
        <h2 id="priv-h" className="h2">Leaderboard privacy</h2>
        <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-4 w-4 accent-brand-600" checked={form.show_on_leaderboard} onChange={(e) => setForm({ ...form, show_on_leaderboard: e.target.checked })} /><span className="text-sm"><b>Show me on the leaderboard</b><br /><span className="muted">Other learners will see your nickname, level and XP. Your email and photo are never shown.</span></span></label>
        <div><label className="label" htmlFor="nick">Leaderboard nickname</label><input id="nick" className="input" maxLength={24} placeholder={profile.display_name?.split(' ')[0] ?? 'Learner'} value={form.leaderboard_name} onChange={(e) => setForm({ ...form, leaderboard_name: e.target.value })} /><p className="mt-1 text-xs muted">Leave empty to use your first name.</p></div>
      </section>

      <div className="flex justify-end"><button className="btn-primary" onClick={save} disabled={saving}>{saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden />}Save settings</button></div>

      <section className="card border-red-200 p-6 dark:border-red-500/30" aria-labelledby="danger-h">
        <h2 id="danger-h" className="h2 flex items-center gap-2 text-red-700 dark:text-red-400"><AlertTriangle className="h-5 w-5" aria-hidden />Reset progress</h2>
        <p className="mt-2 text-sm muted">Erase all your learning statistics and history and start again from zero. Your Google account and profile are kept.</p>
        <button className="btn-danger mt-4" onClick={() => setResetOpen(true)}><RotateCcw className="h-4 w-4" aria-hidden />Reset progress</button>
      </section>

      <ConfirmDialog open={resetOpen} title="Reset all learning progress?" confirmLabel="Erase my progress" danger busy={resetting}
        confirmDisabled={confirmText.trim().toUpperCase() !== 'RESET'} onConfirm={doReset} onCancel={() => { setResetOpen(false); setConfirmText(''); }}>
        <p>This permanently erases your learning statistics and history:</p>
        <ul className="mt-2 list-disc space-y-0.5 pl-5">
          <li>XP, level and streaks</li><li>Vocabulary and grammar mastery</li><li>Quiz history and mistakes</li><li>Lesson progress and achievements</li>
        </ul>
        <p className="mt-2">Your Google account and profile will not be deleted. This cannot be undone.</p>
        <label className="mt-4 block text-ink" htmlFor="confirm-reset">Type <b>RESET</b> to confirm</label>
        <input id="confirm-reset" className="input mt-1" autoComplete="off" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
      </ConfirmDialog>
    </div>
  );
}
