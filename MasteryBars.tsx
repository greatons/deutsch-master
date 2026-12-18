'use client';
/** Horizontal accuracy bars as plain HTML (labels in text ink, value at the end). */
export function MasteryBars({ rows }: { rows: { label: string; accuracy: number | null; total: number }[] }) {
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between text-sm"><span className="font-medium">{r.label}</span><span className="tabular-nums muted">{r.accuracy === null ? 'Not practised yet' : `${r.accuracy}% · ${r.total} answers`}</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-muted">
            {r.accuracy !== null && <div className={`h-full rounded-full ${r.accuracy >= 80 ? 'bg-brand-500' : r.accuracy >= 60 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${Math.max(3, r.accuracy)}%` }} />}
          </div>
        </li>
      ))}
    </ul>
  );
}
