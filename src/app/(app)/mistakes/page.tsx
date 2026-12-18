'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { CheckCircle2, ListChecks, Play, Repeat, Trash2 } from 'lucide-react';
import { EmptyState, ErrorState, PageHeader, PageSkeleton, Spinner, useAsync } from '@/components/ui';
import { getMistakes, markVocabMastered, resolveMistake } from '@/lib/data';
import { categoryLabel } from '@/lib/quiz/engine';

export default function MistakesPage() {
  const { data, error, loading, reload } = useAsync(getMistakes, []);
  const [topic, setTopic] = useState('all');
  const [showResolved, setShowResolved] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);

  const topics = useMemo(() => {
    const m = new Map<string, number>();
    for (const x of data ?? []) if (!x.resolved_at) m.set(x.category, (m.get(x.category) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [data]);

  if (loading) return <PageSkeleton rows={2} />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;

  const open = data.filter((m) => !m.resolved_at);
  const list = data.filter((m) => (showResolved ? !!m.resolved_at : !m.resolved_at) && (topic === 'all' || m.category === topic))
    .sort((a, b) => b.frequency - a.frequency || +new Date(b.last_seen) - +new Date(a.last_seen));
  const practiceHref = `/quiz/play?mode=mistakes${topic !== 'all' ? `&topic=${encodeURIComponent(topic)}` : ''}`;

  return (
    <div>
      <PageHeader title="Mistakes" subtitle={`${open.length} open · A mistake leaves your review list after you answer it correctly 3 times in a row.`}
        action={open.length > 0 && <Link href={practiceHref} className="btn-primary"><Play className="h-4 w-4" aria-hidden />Practise {topic !== 'all' ? categoryLabel(topic) : 'mistakes'}</Link>} />

      {data.length === 0 ? (
        <EmptyState icon={<ListChecks className="h-6 w-6" />} title="No mistakes yet" body="Every wrong answer is saved here with an explanation, so you can review it later." action={<Link href="/quiz" className="btn-primary">Take a quiz</Link>} />
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <select className="input w-auto" value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Filter by topic">
              <option value="all">All topics ({open.length})</option>
              {topics.map(([t, n]) => <option key={t} value={t}>{categoryLabel(t)} ({n})</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} />Show resolved</label>
          </div>
          {list.length === 0 ? (
            <EmptyState icon={<CheckCircle2 className="h-6 w-6" />} title={showResolved ? 'No resolved mistakes yet' : 'All clear!'} body={showResolved ? 'Mistakes you fix will appear here.' : 'No open mistakes for this topic.'} />
          ) : (
            <ul className="space-y-3">
              {list.map((m) => (
                <li key={m.id} className="card p-4">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs"><span className="chip">{categoryLabel(m.category)}</span><span className="chip"><Repeat className="h-3 w-3" aria-hidden />{m.frequency}× wrong</span><span className="muted">Last: {new Date(m.last_seen).toLocaleDateString()}</span></div>
                      <p className="mt-2 font-display text-lg font-semibold">{m.sentence ? m.sentence.replace('___', '___') : m.prompt}</p>
                      {m.translation && <p className="text-sm muted">“{m.translation}”</p>}
                      <p className="mt-2 text-sm">You chose <span className="font-semibold text-red-600 line-through dark:text-red-400">{m.selected_answer}</span> · Correct: <span className="font-semibold text-brand-700 dark:text-brand-300">{m.correct_answer}</span></p>
                      {m.explanation && <p className="mt-1 text-sm muted">{m.explanation}</p>}
                    </div>
                    {!m.resolved_at && (
                      <div className="flex shrink-0 flex-col gap-2">
                        {m.vocab_id && (
                          <button className="btn-secondary px-3 py-1.5 text-xs" disabled={busy === m.id} onClick={async () => {
                            setBusy(m.id);
                            try { await markVocabMastered(m.vocab_id!); toast.success('Word marked as mastered'); reload(); } catch (e) { toast.error((e as Error).message); }
                            setBusy(null);
                          }}><CheckCircle2 className="h-3.5 w-3.5" aria-hidden />Mark word mastered</button>
                        )}
                        <button className="btn-ghost px-3 py-1.5 text-xs" disabled={busy === m.id} onClick={async () => {
                          setBusy(m.id);
                          try { await resolveMistake(m.id); toast.success('Removed from your review list'); reload(); } catch (e) { toast.error((e as Error).message); }
                          setBusy(null);
                        }}>{busy === m.id ? <Spinner /> : <Trash2 className="h-3.5 w-3.5" aria-hidden />}Remove from review</button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
