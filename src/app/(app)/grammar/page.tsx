import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, Lightbulb, Play } from 'lucide-react';
import { ColoredSentence as CS } from '@/components/ColoredSentence';
import { parseVocabulary } from '@/content';
import { buildNounMap } from '@/lib/grammar';

const NOUNS = buildNounMap(parseVocabulary());
const ColoredSentence = ({ text }: { text: string }) => <CS text={text} nouns={NOUNS} />;

export const metadata: Metadata = {
  title: 'German Grammar Reference: Articles and the Four Cases',
  description: 'Complete German article tables (der, die, das, ein, kein) and clear explanations of Nominativ, Akkusativ, Dativ and Genitiv with examples, breakdowns, memory tips and common mistakes.',
  alternates: { canonical: '/grammar' },
};

const DEF = [['Nominativ', 'der', 'die', 'das', 'die'], ['Akkusativ', 'den', 'die', 'das', 'die'], ['Dativ', 'dem', 'der', 'dem', 'den'], ['Genitiv', 'des', 'der', 'des', 'der']];
const INDEF = [['Nominativ', 'ein', 'eine', 'ein'], ['Akkusativ', 'einen', 'eine', 'ein'], ['Dativ', 'einem', 'einer', 'einem'], ['Genitiv', 'eines', 'einer', 'eines']];
const KEIN = [['Nominativ', 'kein', 'keine', 'kein', 'keine'], ['Akkusativ', 'keinen', 'keine', 'kein', 'keine'], ['Dativ', 'keinem', 'keiner', 'keinem', 'keinen'], ['Genitiv', 'keines', 'keiner', 'keines', 'keiner']];
const PRON = [['ich', 'mich', 'mir', 'I'], ['du', 'dich', 'dir', 'you (informal)'], ['er', 'ihn', 'ihm', 'he / it'], ['sie', 'sie', 'ihr', 'she / it'], ['es', 'es', 'ihm', 'it'], ['wir', 'uns', 'uns', 'we'], ['ihr', 'euch', 'euch', 'you (plural)'], ['sie / Sie', 'sie / Sie', 'ihnen / Ihnen', 'they / you (formal)']];
const COLS = ['art-masculine', 'art-feminine', 'art-neuter', 'art-plural'];

interface CaseInfo {
  id: string; name: string; question: string; definition: string; when: string[];
  examples: { de: string; en: string; breakdown: string[] }[];
  why?: string; tips: string[]; mistakes: string[]; practice: { label: string; href: string }; practiceQ: { q: string; a: string };
}

const CASES: CaseInfo[] = [
  {
    id: 'nominativ', name: 'Nominativ', question: 'Wer oder was? (Who or what?)',
    definition: 'The case of the subject — the person or thing doing the action or being described. It is the "dictionary form" of the article.',
    when: ['The subject of the sentence', 'After sein (to be), werden (to become) and heißen (to be called)'],
    examples: [
      { de: 'Der Hund schläft.', en: 'The dog is sleeping.', breakdown: ['Der Hund = the dog (subject)', 'Hund = masculine noun', 'Nominativ masculine → der'] },
      { de: 'Das ist eine Lampe.', en: 'That is a lamp.', breakdown: ['After "ist", eine Lampe stays Nominativ', 'Lampe = feminine → eine'] },
    ],
    tips: ['Ask "Who or what is doing this?" — the answer is Nominativ.', 'The Nominativ article is the one you learn with the noun.'],
    mistakes: ['Assuming the first word is always the subject: in "Den Mann sieht der Hund", the subject is der Hund.'],
    practice: { label: 'Practise case identification', href: '/quiz/play?mode=cases' },
    practiceQ: { q: '___ Kinder spielen im Park. (der / die / das)', a: 'Die — plural subject.' },
  },
  {
    id: 'akkusativ', name: 'Akkusativ', question: 'Wen oder was? (Whom or what?)',
    definition: 'The case of the direct object — the person or thing that receives the action of the verb.',
    when: ['Direct object of most verbs (haben, sehen, kaufen, brauchen, essen, trinken …)', 'After "es gibt"', 'After durch, für, gegen, ohne, um', 'After two-way prepositions when there is movement to a destination (Wohin?)'],
    examples: [
      { de: 'Ich sehe den Hund.', en: 'I see the dog.', breakdown: ['Ich = I', 'sehe = see', 'den Hund = the dog', 'Hund = masculine noun', 'Akkusativ = direct object'] },
      { de: 'Wir kaufen eine Jacke.', en: 'We are buying a jacket.', breakdown: ['eine Jacke = direct object', 'Feminine does not change: eine stays eine'] },
    ],
    why: 'Why does der change to den? German shows who does what with endings instead of word order. The -n on den marks a masculine noun as the object, so "Den Hund sieht der Mann" and "Der Mann sieht den Hund" mean the same thing. Only the masculine article changes — die, das and plural die stay the same.',
    tips: ['Only masculine changes: der → den, ein → einen, kein → keinen.', 'Mnemonic for Akkusativ prepositions: DOGFU — durch, ohne, gegen, für, um.'],
    mistakes: ['"Ich habe ein Hund" → correct: "Ich habe einen Hund".', 'Changing die or das in the Akkusativ — they stay the same.'],
    practice: { label: 'Practise Akkusativ articles', href: '/quiz/play?mode=definite' },
    practiceQ: { q: 'Ich sehe ___ Mann. (der / den / dem / des)', a: 'den — Mann is masculine and the direct object.' },
  },
  {
    id: 'dativ', name: 'Dativ', question: 'Wem? (To whom?)',
    definition: 'The case of the indirect object — usually the person who receives something or benefits from an action.',
    when: ['Indirect object with geben, schenken, zeigen, bringen, erklären …', 'Dativ verbs: helfen, danken, gehören, gefallen, antworten, schmecken', 'After aus, bei, mit, nach, seit, von, zu', 'After two-way prepositions for location (Wo?)'],
    examples: [
      { de: 'Ich gebe dem Kind das Buch.', en: 'I give the child the book.', breakdown: ['dem Kind = to the child (Dativ, neuter)', 'das Buch = the book (Akkusativ)'] },
      { de: 'Er fährt mit der Straßenbahn.', en: 'He is going by tram.', breakdown: ['mit always takes Dativ', 'Straßenbahn = feminine → der'] },
      { de: 'Wir spielen mit den Kindern.', en: 'We play with the children.', breakdown: ['Dativ plural → den', 'The noun adds -n: Kinder → Kindern'] },
    ],
    tips: ['Masculine and neuter both use dem / einem in the Dativ.', 'Feminine die becomes der; plural die becomes den + n.', 'Mnemonic: aus-bei-mit, nach-seit-von-zu.'],
    mistakes: ['"mit den Bus" → correct: "mit dem Bus".', 'Forgetting the plural -n: "mit den Kinder" → "mit den Kindern".', '"Ich helfe den Mann" → helfen takes Dativ: "Ich helfe dem Mann".'],
    practice: { label: 'Practise Dativ articles', href: '/quiz/play?mode=definite' },
    practiceQ: { q: 'Ich helfe ___ Frau. (die / der / dem / den)', a: 'der — helfen takes the Dativ; feminine Dativ = der.' },
  },
  {
    id: 'genitiv', name: 'Genitiv', question: 'Wessen? (Whose?)',
    definition: 'The case of possession. It is common in writing and formal German; in casual speech many people use von + Dativ instead.',
    when: ['Possession: das Auto des Vaters', 'After wegen, während, trotz, statt', 'Fixed expressions: eines Tages, meines Wissens'],
    examples: [
      { de: 'Das ist das Auto des Vaters.', en: "That is the father's car.", breakdown: ['des Vaters = of the father', 'Masculine nouns add -s or -es in the Genitiv'] },
      { de: 'Wegen des Regens bleiben wir zu Hause.', en: 'Because of the rain we stay at home.', breakdown: ['wegen + Genitiv', 'der Regen → des Regens'] },
    ],
    tips: ['Masculine and neuter: des/eines + noun-(e)s. Feminine and plural: der, no ending on the noun.', 'Names take -s without an apostrophe: Annas Buch.'],
    mistakes: ['"Anna\'s Buch" with an apostrophe → "Annas Buch".', 'Adding -s to feminine nouns: "der Fraus" → "der Frau".'],
    practice: { label: 'Practise grammar questions', href: '/quiz/play?mode=grammar' },
    practiceQ: { q: 'Die Farbe ___ Autos ist rot. (das / des / dem)', a: 'des — neuter Genitiv, and the noun adds -s.' },
  },
];

function ArticleTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-center text-sm sm:text-base">
        <caption className="px-4 pt-4 text-left font-display text-lg font-bold">{caption}</caption>
        <thead><tr className="border-b border-line text-xs uppercase muted"><th scope="col" className="p-3 text-left">Case</th>{head.map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map(([c, ...r]) => (
            <tr key={c} className="border-b border-line last:border-0">
              <th scope="row" className="p-3 text-left font-medium"><a href={`#${c.toLowerCase()}`} className="hover:underline">{c}</a></th>
              {r.map((x, i) => <td key={i} className={`p-3 font-semibold ${COLS[i]}`}>{x}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function GrammarPage() {
  return (
    <div className="space-y-10">
      <header>
        <h1 className="h1">Grammar Reference</h1>
        <p className="mt-2 max-w-2xl muted">Everything about German articles on one page. Colours: <b className="art-masculine">masculine</b>, <b className="art-feminine">feminine</b>, <b className="art-neuter">neuter</b>, <b className="art-plural">plural</b>.</p>
        <nav aria-label="On this page" className="mt-4 flex flex-wrap gap-2">
          {['tables', ...CASES.map((c) => c.id), 'pronouns'].map((id) => <a key={id} href={`#${id}`} className="chip hover:text-ink">{id.charAt(0).toUpperCase() + id.slice(1)}</a>)}
        </nav>
      </header>

      <section id="tables" className="grid grid-cols-1 scroll-mt-20 gap-5 lg:grid-cols-2" aria-label="Article tables">
        <ArticleTable caption="Definite articles (the)" head={['Masculine', 'Feminine', 'Neuter', 'Plural']} rows={DEF} />
        <ArticleTable caption="Indefinite articles (a / an)" head={['Masculine', 'Feminine', 'Neuter']} rows={INDEF} />
        <ArticleTable caption="Negative article kein (no / not a)" head={['Masculine', 'Feminine', 'Neuter', 'Plural']} rows={KEIN} />
        <div className="card p-5 text-sm">
          <h2 className="font-display text-lg font-bold">Noun endings to remember</h2>
          <ul className="mt-3 space-y-2">
            <li><b>Dativ plural:</b> nouns add <b>-n</b> unless the plural ends in -n or -s: den Kinder<b>n</b>, den Frauen, den Autos.</li>
            <li><b>Genitiv singular:</b> masculine &amp; neuter add <b>-s / -es</b>: des Vater<b>s</b>, des Kind<b>es</b>.</li>
            <li><b>Weak masculine nouns</b> add <b>-n / -en</b> in every case except Nominativ singular: den Junge<b>n</b>, dem Student<b>en</b>.</li>
          </ul>
        </div>
      </section>

      {CASES.map((c) => (
        <section key={c.id} id={c.id} className="scroll-mt-20" aria-labelledby={`${c.id}-h`}>
          <div className="card p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-400">{c.question}</p>
            <h2 id={`${c.id}-h`} className="mt-1 font-display text-2xl font-bold">{c.name}</h2>
            <p className="mt-2 leading-relaxed">{c.definition}</p>
            <h3 className="mt-5 font-semibold">When to use it</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{c.when.map((w) => <li key={w}>{w}</li>)}</ul>

            <h3 className="mt-6 font-semibold">Examples</h3>
            <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
              {c.examples.map((e) => (
                <div key={e.de} className="rounded-2xl bg-surface-muted p-4">
                  <p className="font-display text-lg font-semibold"><ColoredSentence text={e.de} /></p>
                  <p className="text-sm muted">English: {e.en}</p>
                  <p className="mt-2 text-xs font-semibold uppercase muted">Breakdown</p>
                  <ul className="mt-1 space-y-0.5 text-sm">{e.breakdown.map((b) => <li key={b}>• <ColoredSentence text={b} /></li>)}</ul>
                </div>
              ))}
            </div>
            {c.why && <p className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-relaxed dark:border-blue-500/30 dark:bg-blue-500/10"><ColoredSentence text={c.why} /></p>}

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-sm dark:border-amber-500/30 dark:bg-amber-500/5">
                <p className="flex items-center gap-2 font-semibold"><Lightbulb className="h-4 w-4 text-amber-500" aria-hidden />Memory tips</p>
                <ul className="mt-2 space-y-1">{c.tips.map((t) => <li key={t}><ColoredSentence text={t} /></li>)}</ul>
              </div>
              <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4 text-sm dark:border-red-500/30 dark:bg-red-500/5">
                <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4 text-red-500" aria-hidden />Common mistakes</p>
                <ul className="mt-2 space-y-1">{c.mistakes.map((t) => <li key={t}><ColoredSentence text={t} /></li>)}</ul>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-4">
              <details className="text-sm">
                <summary className="cursor-pointer font-semibold">Practice question: {c.practiceQ.q}</summary>
                <p className="mt-2 text-brand-700 dark:text-brand-300">Answer: {c.practiceQ.a}</p>
              </details>
              <Link href={c.practice.href} className="btn-primary"><Play className="h-4 w-4" aria-hidden />{c.practice.label}</Link>
            </div>
          </div>
        </section>
      ))}

      <section id="pronouns" className="scroll-mt-20" aria-labelledby="pron-h">
        <div className="card overflow-x-auto p-0">
          <h2 id="pron-h" className="px-6 pt-6 font-display text-2xl font-bold">Personal pronouns by case</h2>
          <p className="px-6 pt-1 text-sm muted">Notice er → ihn in the Akkusativ, just like der → den.</p>
          <table className="mt-3 w-full text-sm">
            <thead><tr className="border-y border-line text-xs uppercase muted"><th scope="col" className="p-3 text-left">Nominativ</th><th scope="col" className="p-3 text-left">Akkusativ</th><th scope="col" className="p-3 text-left">Dativ</th><th scope="col" className="p-3 text-left">English</th></tr></thead>
            <tbody>{PRON.map((r) => <tr key={r[0]} className="border-b border-line last:border-0">{r.map((x, i) => <td key={i} className={`p-3 ${i < 3 ? 'font-semibold' : 'muted'}`}>{x}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
