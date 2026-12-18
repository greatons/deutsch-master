'use client';
import { useEffect, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useAuth } from './Providers';
import { Spinner } from './ui';
import { sendContactMessage } from '@/lib/data';

export function ContactForm() {
  const { user, profile } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) setForm((f) => ({ ...f, name: f.name || profile.display_name || '', email: f.email || profile.email || '' }));
  }, [profile]);

  if (status === 'sent') {
    return <div className="card mt-6 flex items-center gap-3 p-6" role="status"><CheckCircle2 className="h-6 w-6 text-brand-600" aria-hidden /><div><b>Thank you!</b> Your message has been sent. We usually reply within a few days.</div></div>;
  }

  return (
    <form className="card mt-6 space-y-4 p-6" onSubmit={async (e) => {
      e.preventDefault();
      if (form.message.trim().length < 5) { setError('Please write a slightly longer message.'); setStatus('error'); return; }
      setStatus('sending'); setError('');
      try { await sendContactMessage({ ...form, userId: user?.id }); setStatus('sent'); }
      catch (err) { setError((err as Error).message); setStatus('error'); }
    }}>
      <div><label className="label" htmlFor="c-name">Name</label><input id="c-name" required maxLength={100} className="input" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" type="email" required maxLength={200} className="input" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
      <div><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" required minLength={5} maxLength={4000} rows={6} className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
      {status === 'error' && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="btn-primary" disabled={status === 'sending'}>{status === 'sending' ? <Spinner /> : <Send className="h-4 w-4" aria-hidden />}Send message</button>
    </form>
  );
}
