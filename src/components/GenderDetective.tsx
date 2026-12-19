'use client';

import { useMemo, useState } from 'react';
import type { Gender } from '@/lib/types';
import { GENDER_ARTICLE } from '@/lib/grammar';
import { STRENGTH_LABEL, predictGender } from '@/lib/genderRules';

const TRY = ['Zeitung', 'Tischlampe', 'Mädchen', 'Lehrerin', 'Kinderzimmer', 'Freiheit', 'Sonnenblume'];

export default function GenderDetective({ nouns }: { nouns: [string, Gender][] }) {
  const known = useMemo(() => new Map(nouns.map(([w, g]) => [w.toLowerCase(), g] as const)), [nouns]);
  const display = useMemo(() => new Map(nouns.map(([w]) => [w.toLowerCase(), w] as const)), [nouns]);
  const [text, setText] = useState('');

  const word = text.trim().replace(/^(der|die|das)\s+/i, '');
  const lower = word.toLowerCase();
  const real = word ? known.get(lower) : undefined;
  const guess = word.length >= 2 ? predictGender(word, known) : null;
  const shown = display.get(lower) ?? (word ? word.charAt(0).toUpperCase() + word.slice(1) : '');

  return (
    <section className="card p-6" aria-labelledby="det-h">
      <h2 id="det-h" className="font-display text-xl font-bold">Gender detective</h2>
      <p className="mt-1 text-sm muted">Type a German noun to see which hack gives its article.</p>
      <label htmlFor="det-in" className="sr-only">German noun</label>
      <input
        id="det-in" lang="de" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Tischlampe"
        autoComplete="off" autoCapitalize="words" spellCheck={false}
        className="mt-4 w-full rounded-xl border border-line bg-surface px-4 py-3 text-lg outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {TRY.map((t) => (
          <button key={t} type="button" onClick={() => setText(t)} className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium hover:bg-brand-100 dark:hover:bg-brand-900/40">{t}</button>
        ))}
      </div>

      {word && (
        <div className="mt-5 space-y-3" aria-live="polite">
          {guess ? (
            <div className={`rounded-xl border p-4 bg-art-${guess.gender}`}>
              <div className="text-xs font-semibold uppercase tracking-wide muted">Best guess</div>
              <div lang="de" className="de-word mt-1 font-display text-2xl font-bold">
                <span className={`art-${guess.gender}`}>{GENDER_ARTICLE[guess.gender]}</span> {shown}
              </div>
              <p className="mt-2 text-sm">
                {guess.method === 'compound' && guess.head ? (
                  <>Compound noun: the <b>last word</b> decides. <span lang="de"><b className={`art-${guess.head.gender}`}>{GENDER_ARTICLE[guess.head.gender]}</b> {guess.head.word}</span> → <span lang="de"><b className={`art-${guess.gender}`}>{GENDER_ARTICLE[guess.gender]}</b> {shown}</span>.</>
                ) : guess.rule ? (
                  <>Ending <b>{guess.rule.label}</b> ({STRENGTH_LABEL[guess.rule.strength].toLowerCase()}): {guess.rule.note}</>
                ) : null}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-surface-muted p-4 text-sm">
              <b>No rule fits this one.</b> Check the meaning groups below, or learn it as a unit with its article.
            </div>
          )}

          {real && (
            <p className="text-sm">
              {guess && guess.gender === real ? '✓ Correct — ' : guess ? '⚠ Exception! ' : ''}
              This word is in your vocabulary: <span lang="de"><b className={`art-${real}`}>{GENDER_ARTICLE[real]}</b> <b>{shown}</b></span>.
            </p>
          )}
          {!real && guess && <p className="text-xs muted">This word isn’t in the app’s word list, so this is a rule-based guess. Check a dictionary to be sure.</p>}
        </div>
      )}
    </section>
  );
}
