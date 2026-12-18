'use client';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useTheme } from './Providers';

interface Point { label: string; date: string; xp: number; questions: number; accuracy: number | null }

function useChartColors() {
  const { resolved } = useTheme();
  const dark = resolved === 'dark';
  return {
    bar: dark ? '#32d583' : '#039855',
    grid: dark ? '#2c3733' : '#e9ece7',
    axis: dark ? '#98a6a0' : '#5c6863',
    tooltipBg: dark ? '#151c1a' : '#ffffff',
    tooltipBorder: dark ? '#2c3733' : '#e4e8e2',
    cursor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(3,152,85,0.07)',
  };
}

function TooltipBox({ active, payload, label, unit, c }: { active?: boolean; payload?: { value: number | null; payload: Point }[]; label?: string; unit: string; c: ReturnType<typeof useChartColors> }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div style={{ background: c.tooltipBg, border: `1px solid ${c.tooltipBorder}` }} className="rounded-xl px-3 py-2 text-xs shadow-lift">
      <div className="font-semibold text-ink">{label} · {new Date(`${p.date}T12:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' })}</div>
      <div className="mt-0.5 text-ink-muted">{payload[0].value ?? '—'} {unit}</div>
      <div className="text-ink-muted">{p.questions} questions{p.accuracy !== null ? ` · ${p.accuracy}% correct` : ''}</div>
    </div>
  );
}

/** Single-series bar chart of daily XP (one hue, no legend needed). */
export function ActivityChart({ data, height = 220 }: { data: Point[]; height?: number }) {
  const c = useChartColors();
  const total = data.reduce((s, d) => s + d.xp, 0);
  return (
    <figure>
      <div style={{ height }} role="img" aria-label={`Daily XP for the last ${data.length} days, ${total} XP in total.`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke={c.grid} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: c.axis, fontSize: 12 }} interval={data.length > 14 ? Math.ceil(data.length / 10) : 0} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: c.axis, fontSize: 12 }} width={44} />
            <Tooltip cursor={{ fill: c.cursor }} content={<TooltipBox unit="XP" c={c} />} />
            <Bar dataKey="xp" fill={c.bar} radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        <table><thead><tr><th>Day</th><th>XP</th><th>Questions</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.date}><td>{d.date}</td><td>{d.xp}</td><td>{d.questions}</td></tr>)}</tbody></table>
      </figcaption>
    </figure>
  );
}

/** Single-series accuracy trend; days without activity are gaps, not zeros. */
export function AccuracyChart({ data, height = 220 }: { data: Point[]; height?: number }) {
  const c = useChartColors();
  return (
    <figure>
      <div style={{ height }} role="img" aria-label="Daily accuracy percentage">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={c.grid} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: c.axis, fontSize: 12 }} interval={data.length > 14 ? Math.ceil(data.length / 10) : 0} />
            <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} tick={{ fill: c.axis, fontSize: 12 }} width={48} />
            <Tooltip cursor={{ stroke: c.axis, strokeDasharray: '3 3' }} content={<TooltipBox unit="% correct" c={c} />} />
            <Line type="monotone" dataKey="accuracy" stroke={c.bar} strokeWidth={2} dot={{ r: 4, fill: c.bar, strokeWidth: 2, stroke: c.tooltipBg }} activeDot={{ r: 6 }} connectNulls={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        <table><thead><tr><th>Day</th><th>Accuracy</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.date}><td>{d.date}</td><td>{d.accuracy ?? 'no activity'}</td></tr>)}</tbody></table>
      </figcaption>
    </figure>
  );
}

