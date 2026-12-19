'use client';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AlertTriangle, HardDrive, Monitor, Moon, RotateCcw, Save, Sun } from 'lucide-react';
import clsx from 'clsx';
import { useLearner, useTheme } from '@/components/Providers';
import { ConfirmDialog, PageHeader, PageSkeleton, Spinner } from '@/components/ui';
import { resetProgress, updateSettings } from '@/lib/data';

function timezones(): string[] {
  try { return (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone'); }
  catch { return ['UTC', 'Europe/Berlin', 'Europe/London', 'America/New_York', 'Asia/Manila']; }
}

export default function SettingsPage() {
  const { profile, refreshProfile } = useLearner();
  const { theme, setTheme } = useTheme();
  const zones = useMemo(timezones, []);
  const [form, setForm] = useState({ display_name: '', timezone: 'UTC', daily_goal_xp: 50 });
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (profile) setForm({ display_name: profile.display_name, timezone: profile.timezone, daily_goal_xp: profile.daily_goal_xp });
  }, [profile]);

  if (!profile) return <PageSkeleton rows={2} />;
  const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const save = async () => {
    setSaving(true);
    try {
      await updateSettings({ displayName: form.display_name.trim().slice(0, 40), timezone: form.timezone, dailyGoalXp: form.daily_goal_xp });
      await refreshProfile();
      toast.success('Settings saved');
    } catch (e) { toast.error((e as Error).message); }
    setSaving(false);
  };

  const doReset = async () => {
    setResetting(true);
    try {
      await resetProgress();
      await refreshProfile();
      toast.success('Your learning progress has been reset.');
      setResetOpen(false); setConfirmText('');
    } catch (e) { toast.error(`Reset failed: ${(e as Error).message}`); }
    setResetting(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Settings" subtitle="Your name, learning preferences and progress." />

      <div className="card flex gap-3 border-blue-200 bg-blue-50/60 p-4 text-sm dark:border-blue-500/30 dark:bg-blue-500/10">
        <HardDrive className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden />
        <p>Your progress is saved <b>on this device only</b> — no account needed. It is deleted if you uninstall the app or clear this browser&apos;s data, and it does not sync to other devices.</p>
      </div>

      <section className="card space-y-4 p-6" aria-labelledby="you-h">
        <h2 id="you-h" className="h2">You</h2>
        <div>
          <label className="label" htmlFor="name">Your name (optional)</label>
          <input id="name" className="input" maxLength={40} placeholder="Learner" value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} />
          <p className="mt-1 text-xs muted">Only used to greet you. It stays on this device.</p>
        </div>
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
              <button key={v} role="radio" aria-checked={theme === v} onClick={() => setTheme(v)}
                className={clsx('flex items-center justify-center gap-2 rounded-xl border-2 p-3 text-sm font-medium', theme === v ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-line')}><I className="h-4 w-4" aria-hidden />{l}</button>
            ))}
          </div>
        </div>
      </section>

      <div className="flex justify-end"><button className="btn-primary" onClick={save} disabled={saving}>{saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden />}Save settings</button></div>

      <section className="card border-red-200 p-6 dark:border-red-500/30" aria-labelledby="danger-h">
        <h2 id="danger-h" className="h2 flex items-center gap-2 text-red-700 dark:text-red-400"><AlertTriangle className="h-5 w-5" aria-hidden />Reset progress</h2>
        <p className="mt-2 text-sm muted">Erase all your learning statistics and history on this device and start again from zero. Your name and settings are kept.</p>
        <button className="btn-danger mt-4" onClick={() => setResetOpen(true)}><RotateCcw className="h-4 w-4" aria-hidden />Reset progress</button>
      </section>

      <ConfirmDialog open={resetOpen} title="Reset all learning progress?" confirmLabel="Erase my progress" danger busy={resetting}
        confirmDisabled={confirmText.trim().toUpperCase() !== 'RESET'} onConfirm={doReset} onCancel={() => { setResetOpen(false); setConfirmText(''); }}>
        <p>This permanently erases your learning statistics and history on this device:</p>
        <ul className="mt-2 list-disc space-y-0.5 pl-5">
          <li>XP, level and streaks</li><li>Vocabulary and grammar mastery</li><li>Quiz history and mistakes</li><li>Lesson progress and achievements</li>
        </ul>
        <p className="mt-2">Your name and settings are kept. This cannot be undone.</p>
        <label className="mt-4 block text-ink" htmlFor="confirm-reset">Type <b>RESET</b> to confirm</label>
        <input id="confirm-reset" className="input mt-1" autoComplete="off" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
      </ConfirmDialog>
    </div>
  );
}
