import type { Article, CaseName, Gender } from './types';

export const ARTICLE_GENDER: Record<Article, Gender> = { der: 'masculine', die: 'feminine', das: 'neuter' };
export const GENDER_ARTICLE: Record<Gender, Article> = { masculine: 'der', feminine: 'die', neuter: 'das' };

export type Slot = Gender | 'plural';

/** Definite articles by case and gender/plural. */
export const DEFINITE: Record<CaseName, Record<Slot, string>> = {
  nominativ: { masculine: 'der', feminine: 'die', neuter: 'das', plural: 'die' },
  akkusativ: { masculine: 'den', feminine: 'die', neuter: 'das', plural: 'die' },
  dativ: { masculine: 'dem', feminine: 'der', neuter: 'dem', plural: 'den' },
  genitiv: { masculine: 'des', feminine: 'der', neuter: 'des', plural: 'der' },
};

/** Indefinite articles (no plural form). */
export const INDEFINITE: Record<CaseName, Record<Gender, string>> = {
  nominativ: { masculine: 'ein', feminine: 'eine', neuter: 'ein' },
  akkusativ: { masculine: 'einen', feminine: 'eine', neuter: 'ein' },
  dativ: { masculine: 'einem', feminine: 'einer', neuter: 'einem' },
  genitiv: { masculine: 'eines', feminine: 'einer', neuter: 'eines' },
};

/** Negative article kein- (plural uses keine/keine/keinen/keiner). */
export const NEGATIVE: Record<CaseName, Record<Slot, string>> = {
  nominativ: { masculine: 'kein', feminine: 'keine', neuter: 'kein', plural: 'keine' },
  akkusativ: { masculine: 'keinen', feminine: 'keine', neuter: 'kein', plural: 'keine' },
  dativ: { masculine: 'keinem', feminine: 'keiner', neuter: 'keinem', plural: 'keinen' },
  genitiv: { masculine: 'keines', feminine: 'keiner', neuter: 'keines', plural: 'keiner' },
};

export const CASE_LABEL: Record<CaseName, string> = {
  nominativ: 'Nominativ', akkusativ: 'Akkusativ', dativ: 'Dativ', genitiv: 'Genitiv',
};

export const CASE_ROLE: Record<CaseName, string> = {
  nominativ: 'the subject (who or what does the action)',
  akkusativ: 'the direct object (who or what receives the action)',
  dativ: 'the indirect object (to whom or for whom something is done)',
  genitiv: 'possession (whose)',
};

export const DEFINITE_FORMS = ['der', 'die', 'das', 'den', 'dem', 'des'] as const;
export const INDEFINITE_FORMS = ['ein', 'eine', 'einen', 'einem', 'einer', 'eines'] as const;

/** Dative plural nouns take -n unless the plural already ends in -n or -s. */
export function dativePlural(plural: string): string {
  return /[ns]$/.test(plural) ? plural : `${plural}n`;
}

/**
 * Colour slot for any article form, used to colour-code text.
 * Ambiguous forms (die, der, den) resolve to their most common reading.
 */
export function articleColor(form: string): Slot | null {
  const f = form.toLowerCase();
  if (f === 'der' || f === 'den' || f === 'dem' || f === 'des' || f === 'ein' || f === 'einen' || f === 'einem' || f === 'eines') return 'masculine';
  if (f === 'die' || f === 'eine' || f === 'einer') return 'feminine';
  if (f === 'das') return 'neuter';
  return null;
}

export function slotOfArticle(a: Article | 'plural'): Slot {
  return a === 'plural' ? 'plural' : ARTICLE_GENDER[a];
}

interface SuffixRule { suffix: string; gender: Gender; note: string }

/** Reliable (high-probability) gender rules by noun ending. Order matters: longer first. */
export const GENDER_RULES: SuffixRule[] = [
  { suffix: 'chen', gender: 'neuter', note: 'Nouns ending in -chen (diminutives) are always neuter.' },
  { suffix: 'lein', gender: 'neuter', note: 'Nouns ending in -lein (diminutives) are always neuter.' },
  { suffix: 'ment', gender: 'neuter', note: 'Nouns ending in -ment are usually neuter.' },
  { suffix: 'tum', gender: 'neuter', note: 'Nouns ending in -tum are usually neuter.' },
  { suffix: 'um', gender: 'neuter', note: 'Latin nouns ending in -um are usually neuter.' },
  { suffix: 'ung', gender: 'feminine', note: 'Nouns ending in -ung are always feminine.' },
  { suffix: 'heit', gender: 'feminine', note: 'Nouns ending in -heit are always feminine.' },
  { suffix: 'keit', gender: 'feminine', note: 'Nouns ending in -keit are always feminine.' },
  { suffix: 'schaft', gender: 'feminine', note: 'Nouns ending in -schaft are always feminine.' },
  { suffix: 'tion', gender: 'feminine', note: 'Nouns ending in -tion are always feminine.' },
  { suffix: 'sion', gender: 'feminine', note: 'Nouns ending in -sion are always feminine.' },
  { suffix: 'tät', gender: 'feminine', note: 'Nouns ending in -tät are always feminine.' },
  { suffix: 'ik', gender: 'feminine', note: 'Nouns ending in -ik are usually feminine.' },
  { suffix: 'ei', gender: 'feminine', note: 'Nouns ending in -ei are usually feminine.' },
  { suffix: 'ie', gender: 'feminine', note: 'Nouns ending in -ie are usually feminine.' },
  { suffix: 'in', gender: 'feminine', note: 'Female person nouns ending in -in are feminine.' },
  { suffix: 'ling', gender: 'masculine', note: 'Nouns ending in -ling are usually masculine.' },
  { suffix: 'ismus', gender: 'masculine', note: 'Nouns ending in -ismus are masculine.' },
  { suffix: 'ist', gender: 'masculine', note: 'Person nouns ending in -ist are masculine.' },
  { suffix: 'or', gender: 'masculine', note: 'Nouns ending in -or are usually masculine.' },
  { suffix: 'er', gender: 'masculine', note: 'Many nouns ending in -er (especially people and tools) are masculine — but check: die Butter, das Fenster.' },
  { suffix: 'e', gender: 'feminine', note: 'About 90% of nouns ending in -e are feminine — exceptions include der Junge, der Name, das Auge.' },
];

/** Returns a memory tip for the noun's gender if a rule applies and agrees with the real gender. */
export function genderTip(word: string, gender: Gender): string | null {
  const w = word.toLowerCase();
  const rule = GENDER_RULES.find((r) => w.endsWith(r.suffix));
  if (!rule) return null;
  // Short words like "Tee" or "See" accidentally match suffix rules; require a stem.
  if (w.length <= rule.suffix.length + 1) return null;
  if (rule.gender === gender) return rule.note;
  return `Exception to watch: most nouns ending in -${rule.suffix} are ${rule.gender}, but ${word} is ${gender}.`;
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Strips parenthetical notes from an English gloss, e.g. "bank (money)" → "bank". */
export function plainEnglish(english: string): string {
  return english.replace(/\s*\(.*?\)\s*/g, ' ').split(/[;,/]/)[0].trim();
}

// ---------------------------------------------------------------------------
// Article colouring for running text
// ---------------------------------------------------------------------------
const ARTICLE_RE = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines)$/i;

/** All article forms that are grammatically possible for a slot, in any case. */
function formsFor(slot: Slot): Set<string> {
  const s = new Set<string>();
  for (const c of Object.keys(DEFINITE) as CaseName[]) {
    s.add(DEFINITE[c][slot]);
    s.add(NEGATIVE[c][slot]);
    if (slot !== 'plural') s.add(INDEFINITE[c][slot]);
  }
  return s;
}
const FORMS: Record<Slot, Set<string>> = {
  masculine: formsFor('masculine'), feminine: formsFor('feminine'), neuter: formsFor('neuter'), plural: formsFor('plural'),
};

/** Builds a lookup of noun forms (singular, plural, Dativ plural, Genitiv, weak forms) → colour slot. */
export function buildNounMap(vocab: { word: string; gender: Gender; plural: string | null; is_weak?: boolean }[]): Map<string, Slot> {
  const m = new Map<string, Slot>();
  for (const v of vocab) {
    for (const f of [v.word, `${v.word}s`, `${v.word}es`, ...(v.is_weak ? [`${v.word}n`, `${v.word}en`] : [])]) if (!m.has(f)) m.set(f, v.gender);
    if (v.plural && v.plural !== v.word) for (const f of [v.plural, dativePlural(v.plural)]) if (!m.has(f)) m.set(f, 'plural');
  }
  return m;
}

/** Unambiguous forms can be coloured without knowing the noun. */
function unambiguous(form: string): Slot | null {
  const f = form.toLowerCase();
  if (f === 'das') return 'neuter';
  if (f === 'einen' || f === 'keinen' || f === 'ein' || f === 'kein') return f.endsWith('en') ? 'masculine' : null; // ein: masc. or neuter
  if (f === 'eine') return 'feminine';
  return null;
}

export interface Segment { text: string; article: boolean; slot: Slot | null }

/**
 * Splits text into segments and assigns a colour slot to each article by looking at the next noun.
 * `forced` colours every article with one slot (used when the question already knows the gender).
 */
export function colorSegments(text: string, nouns?: Map<string, Slot>, forced?: Slot): Segment[] {
  const tokens = text.split(/(\b[A-Za-zÄÖÜäöüß]+\b)/);
  const out: Segment[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!ARTICLE_RE.test(t)) { out.push({ text: t, article: false, slot: null }); continue; }
    let slot: Slot | null = null;
    if (forced) slot = FORMS[forced].has(t.toLowerCase()) ? forced : null;
    else {
      // Look ahead (skipping whitespace and up to one adjective) for a capitalised noun.
      for (let j = i + 1; j < Math.min(tokens.length, i + 6); j++) {
        const w = tokens[j];
        if (!/^[A-Za-zÄÖÜäöüß]+$/.test(w)) continue;
        if (/^[A-ZÄÖÜ]/.test(w)) {
          const s = nouns?.get(w);
          if (s && FORMS[s].has(t.toLowerCase())) slot = s;
          break;
        }
      }
      if (!slot) slot = unambiguous(t);
    }
    out.push({ text: t, article: true, slot });
  }
  return out;
}
