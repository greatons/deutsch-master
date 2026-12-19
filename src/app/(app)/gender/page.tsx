import type { Metadata } from 'next';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { parseVocabulary } from '@/content/vocabulary';
import { GENDER_ARTICLE } from '@/lib/grammar';
import { MEANING_GROUPS, STRENGTH_LABEL, SUFFIX_RULES, findSuffixRule, type RuleStrength, type SuffixRule } from '@/lib/genderRules';
import type { Gender } from '@/lib/types';
import GenderDetective from '@/components/GenderDetective';

export const metadata: Metadata = {
  title: 'der, die, das Hacks: How to Guess German Noun Gender',
  description: 'The fastest ways to guess der, die or das: check the ending (-ung, -heit, -chen…), then the meaning group, then the last word of a compound — with real examples and exceptions.',
  alternates: { canonical: '/gender' },
};

const GENDERS: { g: Gender; title: string }[] = [
  { g: 'feminine', title: 'Feminine' },
  { g: 'masculine', title: 'Masculine' },
  { g: 'neuter', title: 'Neuter' },
];

const STRENGTH_STYLE: Record<RuleStrength, string> = {
  always: 'bg-brand-600 text-white',
  usually: 'bg-white text-ink ring-1 ring-line dark:bg-black/30',
  hint: 'bg-transparent text-ink-muted ring-1 ring-dashed ring-line',
};

const EXCEPTIONS = [
  ['der Junge', 'male people and animals ending in -e are masculine (also der Kunde, der Löwe)'],
  ['der Name', 'ends in -e, but masculine (den Namen)'],
  ['das Auge', 'ends in -e, but neuter'],
  ['das Fenster', 'ends in -er, but neuter (also das Zimmer, das Wasser)'],
  ['die Butter', 'ends in -er, but feminine (also die Mutter, die Tochter)'],
  ['das Bier', 'alcohol is usually der, but not beer'],
] as const;

const FALSE_FRIENDS = [
  ['die', 'Sonne', 'the sun — feminine in German'],
  ['der', 'Mond', 'the moon — masculine in German'],
  ['das', 'Mädchen', 'a girl — neuter, because of -chen'],
  ['das', 'Problem', 'a problem — neuter'],
] as const;

function ArticleWord({ text }: { text: string }) {
  const [art, ...rest] = text.split(' ');
  const g = art === 'der' ? 'masculine' : art === 'die' ? 'feminine' : art === 'das' ? 'neuter' : null;
  if (!g) return <span lang="de">{text}</span>;
  return <span lang="de" className="whitespace-nowrap"><b className={`art-${g}`}>{art}</b> {rest.join(' ')}</span>;
}

function List({ items }: { items: string[] }) {
  return <>{items.map((t, i) => <span key={t}>{i > 0 && ', '}<ArticleWord text={t} /></span>)}</>;
}

export default function GenderPage() {
  const vocab = parseVocabulary();

  // Measure every ending rule against the app's own word list.
  const stats = new Map<SuffixRule, { total: number; right: number; misses: string[] }>();
  let covered = 0;
  let predicted = 0;
  for (const v of vocab) {
    const rule = findSuffixRule(v.word);
    if (!rule) continue;
    covered++;
    const s = stats.get(rule) ?? { total: 0, right: 0, misses: [] };
    s.total++;
    if (rule.gender === v.gender) { s.right++; predicted++; } else s.misses.push(`${v.article} ${v.word}`);
    stats.set(rule, s);
  }
  const nouns: [string, Gender][] = vocab.map((v) => [v.word, v.gender]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="h1">der, die, das hacks</h1>
        <p className="mt-2 max-w-2xl muted">You can’t guess every gender, but a few checks get most nouns right. Use them in this order, and still learn every noun together with its article.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/quiz/play?mode=gender" className="btn-primary"><Play className="h-4 w-4" aria-hidden />Gender quiz</Link>
          <Link href="/quiz/play?mode=article" className="btn-secondary">Article quiz</Link>
        </div>
      </header>

      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="The method">
        {[
          ['Check the ending', '-ung, -heit, -chen… The most reliable clue.'],
          ['Check the meaning', 'Days are der, numbers are die, babies are das.'],
          ['Compound? Look at the last word', 'der Tisch + die Lampe = die Tischlampe.'],
          ['Otherwise, memorise it', 'Always learn the noun with its article.'],
        ].map(([t, d], i) => (
          <li key={t} className="card flex gap-3 p-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-600 font-display font-bold text-white">{i + 1}</span>
            <div><div className="font-semibold">{t}</div><div className="mt-0.5 text-sm muted">{d}</div></div>
          </li>
        ))}
      </ol>

      <GenderDetective nouns={nouns} />

      {/* 1. Endings */}
      <section aria-labelledby="suffix-h" className="space-y-4">
        <div>
          <h2 id="suffix-h" className="h2 text-xl">1. Ending cheat sheet</h2>
          <p className="mt-1 text-sm muted">
            Tested on this app’s {vocab.length.toLocaleString('en')} nouns: an ending rule applies to {covered} of them and gives the right article for {predicted} ({Math.round((predicted / covered) * 100)}%).
            “Always” rules have no exceptions in the app’s word list.
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {(Object.keys(STRENGTH_LABEL) as RuleStrength[]).map((k) => <span key={k} className={`rounded-full px-2.5 py-1 font-semibold ${STRENGTH_STYLE[k]}`}>{STRENGTH_LABEL[k]}</span>)}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {GENDERS.map(({ g, title }) => (
            <div key={g} className={`rounded-2xl border p-5 bg-art-${g}`}>
              <h3 className="font-display text-xl font-bold"><span className={`art-${g}`}>{GENDER_ARTICLE[g]}</span> · {title}</h3>
              <ul className="mt-4 space-y-3">
                {SUFFIX_RULES.filter((r) => r.gender === g).map((r) => {
                  const s = stats.get(r);
                  const seen = new Set<string>();
                  const watch = [...(r.watch ?? []), ...(s?.misses ?? [])].filter((w) => {
                    const key = w.split(' ').slice(0, 2).join(' ');
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                  }).slice(0, 4);
                  return (
                    <li key={r.suffix} className="rounded-xl bg-white/70 p-3 text-sm dark:bg-black/20">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-display text-lg font-bold art-${g}`}>{r.label}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${STRENGTH_STYLE[r.strength]}`}>{STRENGTH_LABEL[r.strength]}</span>
                      </div>
                      <div className="mt-1"><List items={r.examples} /></div>
                      {watch.length > 0 && <div className="mt-1 text-xs muted">But: <List items={watch} /></div>}
                      {s && <div className="mt-1 text-xs muted">Right for {s.right} of {s.total} {s.total === 1 ? 'word' : 'words'} in this app</div>}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Meaning */}
      <section aria-labelledby="meaning-h" className="space-y-4">
        <div>
          <h2 id="meaning-h" className="h2 text-xl">2. Meaning groups</h2>
          <p className="mt-1 text-sm muted">No helpful ending? Ask what kind of thing the noun is.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {(['masculine', 'feminine', 'neuter'] as Gender[]).map((g) => (
            <div key={g} className={`rounded-2xl border p-5 bg-art-${g}`}>
              <h3 className="font-display text-xl font-bold"><span className={`art-${g}`}>{GENDER_ARTICLE[g]}</span></h3>
              <ul className="mt-3 space-y-3">
                {MEANING_GROUPS.filter((m) => m.gender === g).map((m) => (
                  <li key={m.title} className="rounded-xl bg-white/70 p-3 text-sm dark:bg-black/20">
                    <div className="font-semibold">{m.title}</div>
                    <div className="mt-0.5"><List items={m.examples.split(', ')} /></div>
                    {m.watch && <div className="mt-1 text-xs muted">But: {m.watch.split(', ').every((x) => /^(der|die|das) /.test(x)) ? <List items={m.watch.split(', ')} /> : m.watch}</div>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Structure */}
      <section aria-labelledby="struct-h" className="space-y-4">
        <h2 id="struct-h" className="h2 text-xl">3. Structural shortcuts</h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="card p-5">
            <h3 className="font-semibold">Plurals always take <span className="art-plural">die</span></h3>
            <p className="mt-2 text-sm">Whatever the singular: <span lang="de"><b className="art-masculine">der</b> Tisch → <b className="art-plural">die</b> Tische</span>, <span lang="de"><b className="art-neuter">das</b> Buch → <b className="art-plural">die</b> Bücher</span>.</p>
            <p className="mt-2 text-xs muted">In the Dativ plural it becomes <b className="art-plural">den</b>: mit den Büchern.</p>
          </div>
          <div className="card p-5">
            <h3 className="font-semibold">Compounds follow the last word</h3>
            <ul className="mt-2 space-y-1 text-sm" lang="de">
              <li><b className="art-masculine">der</b> Tisch + <b className="art-feminine">die</b> Lampe = <b className="art-feminine">die</b> Tischlampe</li>
              <li><b className="art-neuter">das</b> Kind + <b className="art-neuter">das</b> Zimmer = <b className="art-neuter">das</b> Kinderzimmer</li>
              <li><b className="art-feminine">die</b> Geburt + <b className="art-masculine">der</b> Tag = <b className="art-masculine">der</b> Geburtstag</li>
            </ul>
          </div>
          <div className="card p-5">
            <h3 className="font-semibold">Don’t copy English or your own language</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {FALSE_FRIENDS.map(([a, w, why]) => <li key={w}><ArticleWord text={`${a} ${w}`} /> — <span className="muted">{why}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="card p-6" aria-labelledby="exc-h">
        <h2 id="exc-h" className="font-display text-xl font-bold">Exceptions to watch</h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {EXCEPTIONS.map(([w, why]) => <li key={w} className="rounded-xl bg-surface-muted p-3 text-sm"><ArticleWord text={w} /> — <span className="muted">{why}</span></li>)}
        </ul>
      </section>

      {/* 4. Habits */}
      <section className="card p-6" aria-labelledby="study-h">
        <h2 id="study-h" className="h2 text-xl">4. Memory habits that stick</h2>
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <li>
            <div className="font-semibold">Colour-code the articles</div>
            <p className="mt-1 text-sm">This app always uses the same colours. Picture each noun in its colour:</p>
            <div className="mt-2 flex flex-wrap gap-2 text-sm font-semibold">
              <span className="rounded-lg border px-2.5 py-1 bg-art-masculine art-masculine">der · blue</span>
              <span className="rounded-lg border px-2.5 py-1 bg-art-feminine art-feminine">die · red</span>
              <span className="rounded-lg border px-2.5 py-1 bg-art-neuter art-neuter">das · green</span>
              <span className="rounded-lg border px-2.5 py-1 bg-art-plural art-plural">plural · orange</span>
            </div>
          </li>
          <li>
            <div className="font-semibold">Remember the cue letter: r, e, s</div>
            <p className="mt-1 text-sm">The last letter of each article comes back as an adjective ending, so learning it twice pays off:</p>
            <ul className="mt-2 space-y-0.5 text-sm" lang="de">
              <li>de<b className="art-masculine">r</b> → ein gute<b className="art-masculine">r</b> Tag</li>
              <li>di<b className="art-feminine">e</b> → eine gut<b className="art-feminine">e</b> Zeit</li>
              <li>da<b className="art-neuter">s</b> → ein gute<b className="art-neuter">s</b> Jahr</li>
            </ul>
          </li>
          <li>
            <div className="font-semibold">Say it out loud, in a phrase</div>
            <p className="mt-1 text-sm">Say <span lang="de"><b className="art-neuter">das</b> Wasser</span> or <span lang="de"><b className="art-feminine">die</b> Tür</span> when you use them, or stick labels on things at home. Tap the speaker button on flashcards to hear each word.</p>
          </li>
          <li>
            <div className="font-semibold">Learn the noun and article as one unit</div>
            <p className="mt-1 text-sm">Never just “Tisch” — always <span lang="de"><b className="art-masculine">der</b> Tisch</span>. Review a little every day with <Link href="/vocabulary?flashcards=1" className="font-medium text-brand-700 underline dark:text-brand-300">flashcards</Link>; the app schedules the reviews for you.</p>
          </li>
        </ul>
      </section>
    </div>
  );
}
