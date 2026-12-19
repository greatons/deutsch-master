import type { Gender } from './types';

/**
 * Gender hacks for der / die / das.
 *
 * Order of attack: 1) check the ending, 2) check the meaning group,
 * 3) for compounds, look at the last word, 4) otherwise memorise the noun with its article.
 *
 * `strength` says how far to trust a rule:
 *   always  – no (or almost no) exceptions at A1–A2 level
 *   usually – a strong pattern with a few common exceptions
 *   hint    – a weak tendency; use only when nothing better applies
 */
export type RuleStrength = 'always' | 'usually' | 'hint';

export interface SuffixRule {
  suffix: string;
  gender: Gender;
  strength: RuleStrength;
  /** Short label shown on cards, e.g. "-ung". */
  label: string;
  note: string;
  examples: string[];
  /** Common exceptions a learner meets early on (article + noun). */
  watch?: string[];
  /** Optional finer test, for endings that are only a real suffix in some words. */
  matches?: (lowerWord: string) => boolean;
}

/** Ordered: longer / more specific endings first, so "-tum" wins over "-um" and "-ling" over "-in". */
export const SUFFIX_RULES: SuffixRule[] = [
  // Feminine
  { suffix: 'ung', gender: 'feminine', strength: 'always', label: '-ung', note: 'Nouns ending in -ung are always feminine.', examples: ['die Wohnung', 'die Zeitung', 'die Übung'] },
  { suffix: 'heit', gender: 'feminine', strength: 'always', label: '-heit', note: 'Nouns ending in -heit are always feminine.', examples: ['die Freiheit', 'die Gesundheit', 'die Krankheit'] },
  { suffix: 'keit', gender: 'feminine', strength: 'always', label: '-keit', note: 'Nouns ending in -keit are always feminine.', examples: ['die Möglichkeit', 'die Persönlichkeit'] },
  { suffix: 'schaft', gender: 'feminine', strength: 'always', label: '-schaft', note: 'Nouns ending in -schaft are always feminine.', examples: ['die Freundschaft', 'die Landschaft', 'die Mannschaft'] },
  { suffix: 'tion', gender: 'feminine', strength: 'always', label: '-tion', note: 'Nouns ending in -tion are always feminine.', examples: ['die Nation', 'die Information', 'die Portion'] },
  { suffix: 'sion', gender: 'feminine', strength: 'always', label: '-sion', note: 'Nouns ending in -sion are always feminine.', examples: ['die Diskussion', 'die Version'] },
  { suffix: 'tät', gender: 'feminine', strength: 'always', label: '-tät', note: 'Nouns ending in -tät are always feminine.', examples: ['die Universität', 'die Qualität', 'die Nationalität'] },
  { suffix: 'ik', gender: 'feminine', strength: 'usually', label: '-ik', note: 'Nouns ending in -ik are usually feminine.', examples: ['die Musik', 'die Mathematik', 'die Fabrik'], watch: ['das Mosaik'] },
  { suffix: 'ei', gender: 'feminine', strength: 'usually', label: '-ei', note: 'Nouns ending in -ei are usually feminine.', examples: ['die Bäckerei', 'die Polizei', 'die Bücherei'], watch: ['der Papagei', 'das Ei'] },
  { suffix: 'ie', gender: 'feminine', strength: 'usually', label: '-ie', note: 'Nouns ending in -ie are usually feminine.', examples: ['die Familie', 'die Allergie', 'die Batterie'], watch: ['das Knie'] },
  { suffix: 'eur', gender: 'masculine', strength: 'always', label: '-eur', note: 'Job titles ending in -eur are masculine.', examples: ['der Friseur', 'der Ingenieur'] },
  { suffix: 'ur', gender: 'feminine', strength: 'usually', label: '-ur', note: 'Nouns ending in -ur are usually feminine.', examples: ['die Natur', 'die Kultur', 'die Temperatur'], watch: ['der Flur', 'das Abitur'] },
  {
    suffix: 'in', gender: 'feminine', strength: 'always', label: '-in (female)', note: 'Female people ending in -in are always feminine.',
    examples: ['die Lehrerin', 'die Ärztin', 'die Freundin'], watch: ['der Wein', 'der Termin (not a person)'],
    // Only the female suffix: Lehrer-in, Ärzt-in, Freund-in. Not Wein, Termin, Benzin, Delfin, Pinguin.
    matches: (w) => !w.endsWith('ein') && /(?:er|ist|nt|ef|eg|nd|ch|zt|eur|ar|el)in$/.test(w),
  },
  // Masculine
  { suffix: 'ling', gender: 'masculine', strength: 'always', label: '-ling', note: 'Nouns ending in -ling are masculine.', examples: ['der Frühling', 'der Schmetterling', 'der Zwilling'] },
  { suffix: 'ismus', gender: 'masculine', strength: 'always', label: '-ismus', note: 'Nouns ending in -ismus are masculine.', examples: ['der Tourismus', 'der Optimismus'] },
  { suffix: 'ist', gender: 'masculine', strength: 'always', label: '-ist (person)', note: 'People ending in -ist are masculine.', examples: ['der Tourist', 'der Polizist', 'der Journalist'] },
  { suffix: 'ant', gender: 'masculine', strength: 'usually', label: '-ant', note: 'Nouns ending in -ant are usually masculine.', examples: ['der Elefant', 'der Praktikant'], watch: ['das Restaurant'] },
  { suffix: 'or', gender: 'masculine', strength: 'usually', label: '-or', note: 'Nouns ending in -or are usually masculine.', examples: ['der Motor', 'der Doktor', 'der Monitor'], watch: ['das Labor', 'das Tor'] },
  { suffix: 'ig', gender: 'masculine', strength: 'usually', label: '-ig', note: 'Nouns ending in -ig are usually masculine.', examples: ['der Honig', 'der König', 'der Essig'] },
  { suffix: 'er', gender: 'masculine', strength: 'hint', label: '-er', note: 'Many nouns ending in -er are masculine, especially people and tools — but about a third are not.', examples: ['der Lehrer', 'der Computer', 'der Drucker'], watch: ['die Mutter', 'die Butter', 'das Zimmer', 'das Fenster', 'das Wasser'] },
  // Neuter
  {
    suffix: 'chen', gender: 'neuter', strength: 'always', label: '-chen', note: 'Small things ending in -chen (Brot → Brötchen) are always neuter.',
    examples: ['das Mädchen', 'das Brötchen', 'das Häuschen'], watch: ['der Kuchen', 'der Knochen (not small forms)'],
    // Small forms put -chen after a consonant (Mäd-chen, Bröt-chen); Ku-chen and Kno-chen are not small forms.
    matches: (w) => !/[aeiouäöü]chen$/.test(w),
  },
  { suffix: 'lein', gender: 'neuter', strength: 'always', label: '-lein', note: 'Small things ending in -lein are always neuter.', examples: ['das Fräulein', 'das Büchlein'] },
  { suffix: 'ment', gender: 'neuter', strength: 'usually', label: '-ment', note: 'Nouns ending in -ment are usually neuter.', examples: ['das Dokument', 'das Medikament', 'das Instrument'], watch: ['der Moment'] },
  { suffix: 'tum', gender: 'neuter', strength: 'usually', label: '-tum', note: 'Nouns ending in -tum are usually neuter.', examples: ['das Datum', 'das Eigentum'], watch: ['der Reichtum', 'der Irrtum'] },
  { suffix: 'um', gender: 'neuter', strength: 'usually', label: '-um', note: 'Latin nouns ending in -um are usually neuter.', examples: ['das Museum', 'das Zentrum', 'das Visum'], watch: ['der Baum', 'der Traum (short German words)'] },
  { suffix: 'ma', gender: 'neuter', strength: 'hint', label: '-ma', note: 'Greek nouns ending in -ma are usually neuter.', examples: ['das Thema', 'das Klima', 'das Drama'], watch: ['die Firma', 'die Mama'] },
  // The weakest, most common ending last.
  {
    suffix: 'e', gender: 'feminine', strength: 'usually', label: '-e', note: 'About 9 in 10 nouns ending in -e are feminine.',
    examples: ['die Lampe', 'die Tasche', 'die Straße'], watch: ['der Junge', 'der Name', 'das Auge', 'das Ende'],
    // "Tee", "See", "Kaffee" end in a long -ee, not the -e ending.
    matches: (w) => !w.endsWith('ee'),
  },
];

export function findSuffixRule(word: string): SuffixRule | null {
  const w = word.toLowerCase();
  for (const r of SUFFIX_RULES) {
    if (!w.endsWith(r.suffix)) continue;
    // Short words like "Tee" or "Ei" accidentally match suffix rules; require a stem.
    if (w.length <= r.suffix.length + 1) continue;
    if (r.matches && !r.matches(w)) continue;
    return r;
  }
  return null;
}

export interface MeaningGroup { gender: Gender; title: string; examples: string; watch?: string }

export const MEANING_GROUPS: MeaningGroup[] = [
  { gender: 'masculine', title: 'Days, months and seasons', examples: 'der Montag, der Mai, der Sommer' },
  { gender: 'masculine', title: 'Compass directions', examples: 'der Norden, der Süden, der Osten, der Westen' },
  { gender: 'masculine', title: 'Most weather words', examples: 'der Regen, der Schnee, der Wind', watch: 'das Wetter, das Gewitter' },
  { gender: 'masculine', title: 'Car brands', examples: 'der BMW, der Audi, der VW' },
  { gender: 'masculine', title: 'Most alcoholic drinks', examples: 'der Wein, der Wodka, der Schnaps', watch: 'das Bier' },
  { gender: 'masculine', title: 'Male people and animals', examples: 'der Vater, der Lehrer, der Löwe' },
  { gender: 'feminine', title: 'Most flowers and trees', examples: 'die Rose, die Tulpe, die Eiche', watch: 'der Ahorn' },
  { gender: 'feminine', title: 'Numbers used as nouns', examples: 'die Eins, die Drei, die Zehn' },
  { gender: 'feminine', title: 'Ships, motorbikes and planes', examples: 'die Titanic, die Harley, die Boeing', watch: 'a BMW motorbike is die BMW, a BMW car is der BMW' },
  { gender: 'feminine', title: 'Female people and animals', examples: 'die Mutter, die Lehrerin, die Kuh' },
  { gender: 'neuter', title: 'Babies and young animals', examples: 'das Kind, das Baby, das Kalb, das Küken' },
  { gender: 'neuter', title: 'Metals and most chemical elements', examples: 'das Gold, das Silber, das Eisen', watch: 'der Stahl, der Sauerstoff' },
  { gender: 'neuter', title: 'Colours used as nouns', examples: 'das Rot, das Blau, das Grün' },
  { gender: 'neuter', title: 'Verbs used as nouns', examples: 'das Essen, das Lernen, das Schwimmen' },
];

export const STRENGTH_LABEL: Record<RuleStrength, string> = { always: 'Always', usually: 'Usually', hint: 'Only a hint' };

export interface Prediction {
  gender: Gender;
  /** How the guess was made. */
  method: 'suffix' | 'compound';
  rule?: SuffixRule;
  /** For compounds: the last word that decides the gender. */
  head?: { word: string; gender: Gender };
}

/**
 * Guesses a noun's gender the way a learner should: a strong ending first, then the last
 * word of a compound, then weaker endings. `known` maps nouns the learner knows to their gender.
 */
export function predictGender(word: string, known: Map<string, Gender>): Prediction | null {
  const clean = word.trim().replace(/^(der|die|das)\s+/i, '');
  if (!clean) return null;
  const rule = findSuffixRule(clean);
  if (rule && rule.strength === 'always') return { gender: rule.gender, method: 'suffix', rule };
  const head = compoundHead(clean, known);
  if (head) return { gender: head.gender, method: 'compound', head };
  if (rule) return { gender: rule.gender, method: 'suffix', rule };
  return null;
}

/** Finds the longest known noun at the end of a compound, e.g. Tischlampe → Lampe. */
export function compoundHead(word: string, known: Map<string, Gender>): { word: string; gender: Gender } | null {
  const w = word.toLowerCase();
  let best: { word: string; gender: Gender } | null = null;
  for (let i = 3; i <= w.length - 3; i++) {
    const tail = w.slice(i);
    const g = known.get(tail);
    if (g) { best = { word: tail.charAt(0).toUpperCase() + tail.slice(1), gender: g }; break; }
  }
  return best;
}
