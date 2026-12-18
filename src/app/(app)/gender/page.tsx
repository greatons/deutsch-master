import type { Metadata } from 'next';
import Link from 'next/link';
import { Play } from 'lucide-react';

export const metadata: Metadata = {
  title: 'German Noun Gender: Rules for der, die and das',
  description: 'Learn the reliable endings and patterns that predict German noun gender — masculine (der), feminine (die) and neuter (das) — with examples and exceptions.',
  alternates: { canonical: '/gender' },
};

const GROUPS = [
  {
    gender: 'masculine', article: 'der', title: 'Masculine — der',
    rules: [
      { r: 'Male people and animals', ex: 'der Vater, der Lehrer, der Löwe' },
      { r: 'Days, months, seasons', ex: 'der Montag, der Mai, der Winter' },
      { r: 'Weather and directions', ex: 'der Regen, der Schnee, der Norden' },
      { r: 'Endings -ling, -ismus, -ist, -or', ex: 'der Schmetterling, der Tourismus, der Tourist, der Motor' },
      { r: 'Many nouns ending in -er (people, tools)', ex: 'der Lehrer, der Computer, der Drucker' },
      { r: 'Most alcoholic drinks', ex: 'der Wein, der Sekt, der Schnaps (but: das Bier)' },
    ],
  },
  {
    gender: 'feminine', article: 'die', title: 'Feminine — die',
    rules: [
      { r: 'Endings -ung, -heit, -keit, -schaft (always)', ex: 'die Zeitung, die Gesundheit, die Freundschaft' },
      { r: 'Endings -tion, -sion, -tät (always)', ex: 'die Nation, die Universität' },
      { r: 'Endings -ie, -ik, -ei', ex: 'die Familie, die Musik, die Bäckerei' },
      { r: 'Female people ending in -in', ex: 'die Lehrerin, die Ärztin' },
      { r: 'Most nouns ending in -e (~90%)', ex: 'die Lampe, die Tasche, die Straße' },
      { r: 'Numbers used as nouns', ex: 'die Eins, die Zehn' },
    ],
  },
  {
    gender: 'neuter', article: 'das', title: 'Neuter — das',
    rules: [
      { r: 'Diminutives -chen, -lein (always)', ex: 'das Mädchen, das Brötchen, das Fräulein' },
      { r: 'Endings -ment, -um, -tum', ex: 'das Dokument, das Museum, das Zentrum' },
      { r: 'Verbs used as nouns', ex: 'das Essen, das Lachen, das Leben' },
      { r: 'Many nouns starting with Ge-', ex: 'das Gemüse, das Geschenk, das Gebäude' },
      { r: 'Many English loanwords', ex: 'das Handy, das Internet, das Team' },
      { r: 'Young people and animals', ex: 'das Kind, das Baby, das Kalb' },
    ],
  },
] as const;

const EXCEPTIONS = [
  ['der Junge', 'ends in -e, but a male person → masculine'],
  ['der Name', 'ends in -e, but masculine (weak noun: den Namen)'],
  ['das Auge', 'ends in -e, but neuter'],
  ['das Fenster', 'ends in -er, but neuter'],
  ['die Butter', 'ends in -er, but feminine'],
  ['der Geburtstag', 'starts with Ge-, but masculine (Tag is masculine)'],
];

export default function GenderPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="h1">German Gender</h1>
        <p className="mt-2 max-w-2xl muted">You cannot guess every gender, but these patterns cover a large share of nouns. Learn the rule, then learn the exceptions — and always learn each noun with its article.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/quiz/play?mode=gender" className="btn-primary"><Play className="h-4 w-4" aria-hidden />Gender quiz</Link>
          <Link href="/quiz/play?mode=article" className="btn-secondary">Article quiz</Link>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-3">
        {GROUPS.map((g) => (
          <section key={g.gender} className={`rounded-2xl border p-5 bg-art-${g.gender}`} aria-labelledby={`g-${g.gender}`}>
            <h2 id={`g-${g.gender}`} className="font-display text-xl font-bold"><span className={`art-${g.gender}`}>{g.article}</span> · {g.title.split(' — ')[0]}</h2>
            <ul className="mt-4 space-y-3">
              {g.rules.map((r) => (
                <li key={r.r} className="rounded-xl bg-white/70 p-3 text-sm dark:bg-black/20">
                  <div className="font-semibold">{r.r}</div>
                  <div className={`mt-0.5 art-${g.gender}`}>{r.ex}</div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="card p-6" aria-labelledby="plural-h">
        <h2 id="plural-h" className="font-display text-xl font-bold"><span className="art-plural">die</span> · Plural</h2>
        <p className="mt-2 text-sm">In the Nominativ, <b>every plural noun takes die</b>, whatever its gender: <span className="art-plural font-semibold">die</span> Tische, <span className="art-plural font-semibold">die</span> Lampen, <span className="art-plural font-semibold">die</span> Bücher. In the Dativ plural it becomes <span className="art-plural font-semibold">den</span> and the noun adds -n.</p>
      </section>

      <section className="card p-6" aria-labelledby="exc-h">
        <h2 id="exc-h" className="font-display text-xl font-bold">Exceptions to watch</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {EXCEPTIONS.map(([w, why]) => {
            const g = w.startsWith('der') ? 'masculine' : w.startsWith('die') ? 'feminine' : 'neuter';
            return <li key={w} className="rounded-xl bg-surface-muted p-3 text-sm"><b className={`art-${g}`}>{w.split(' ')[0]}</b> <b>{w.split(' ')[1]}</b> — <span className="muted">{why}</span></li>;
          })}
        </ul>
      </section>

      <section className="card p-6" aria-labelledby="study-h">
        <h2 id="study-h" className="font-display text-xl font-bold">How to remember genders</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
          <li>Learn every noun as a unit: <b className="art-masculine">der</b> Tisch, never just Tisch.</li>
          <li>Use colour: imagine masculine nouns in blue, feminine in red, neuter in green.</li>
          <li>Group nouns by ending and theme, then memorise the exceptions separately.</li>
          <li>Review a little every day with <Link href="/vocabulary?flashcards=1" className="font-medium text-brand-700 underline dark:text-brand-300">flashcards</Link> — spaced repetition does the scheduling.</li>
        </ol>
      </section>
    </div>
  );
}
