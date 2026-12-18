import type {
  Article, BankQuestion, CaseName, Category, Gender, MasteryRow, MistakeRow, QuestionType, QuizMode,
  QuizQuestion, VocabItem, GrammarStat, LessonPractice,
} from '../types';
import {
  ARTICLE_GENDER, CASE_LABEL, CASE_ROLE, DEFINITE, DEFINITE_FORMS, INDEFINITE, INDEFINITE_FORMS,
  capitalize, dativePlural, genderTip, plainEnglish,
} from '../grammar';

// ---------------------------------------------------------------------------
// Randomness (seedable for tests)
// ---------------------------------------------------------------------------
export type Rng = () => number;
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(arr: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const pick = <T,>(arr: readonly T[], rng: Rng): T => arr[Math.floor(rng() * arr.length)];
const uniq = <T,>(arr: T[]): T[] => [...new Set(arr)];

// ---------------------------------------------------------------------------
// Noun suitability for sentence templates
// ---------------------------------------------------------------------------
/** Abstract or uncountable nouns that make templated sentences unnatural. */
export const ABSTRACT = new Set([
  'Hunger', 'Durst', 'Geschmack', 'Essen', 'Mahlzeit', 'Lebensmittel', 'Alter', 'Leben', 'Name', 'Vorname',
  'Nachname', 'Nationalität', 'Persönlichkeit', 'Charakter', 'Hobby', 'Interesse', 'Natur', 'Umwelt', 'Luft',
  'Welt', 'Mode', 'Hochzeit', 'Geburtstag', 'Ehe', 'Technik', 'Gruppe', 'Paar', 'Mitglied', 'Gemüse', 'Obst',
  'Fleisch', 'Rindfleisch', 'Schweinefleisch', 'Kleidung', 'Unterwäsche', 'Schmuck', 'Geschirr', 'Besteck',
  'Wäsche', 'Toilettenpapier', 'Fan', 'Star', 'Held', 'Teenager', 'Ausländer', 'Bürger', 'Einwohner', 'Zuschauer',
]);

const SURFACES = new Set(['Tisch', 'Stuhl', 'Sofa', 'Sessel', 'Bett', 'Schrank', 'Regal', 'Schreibtisch', 'Teppich',
  'Kommode', 'Kissen', 'Matratze', 'Kühlschrank', 'Hocker', 'Nachttisch', 'Esstisch', 'Bücherregal', 'Boden']);
const VEHICLES = new Set(['Auto', 'Bus', 'Zug', 'Bahn', 'U-Bahn', 'S-Bahn', 'Straßenbahn', 'Taxi', 'Fahrrad',
  'Motorrad', 'Flugzeug', 'Schiff', 'Boot', 'Fähre', 'Roller']);
const PERSON_EXCLUDE = new Set(['Familie', 'Person', 'Mensch']);

type Kind = 'def' | 'indef';
interface Template {
  id: string;
  case: CaseName;
  de: string; // '___' marks the article slot; {N} the noun
  en: string; // {A} = the/a, {E} = English gloss
  kinds: Kind[];
  plural?: { de: string; en: string };
  accepts: (v: VocabItem) => boolean;
}

const inCats = (...cats: Category[]) => (v: VocabItem) => cats.includes(v.category);
const isPerson = (v: VocabItem) => (v.category === 'family' || v.category === 'people') && !PERSON_EXCLUDE.has(v.word);
const CONCRETE: Category[] = ['furniture', 'food', 'drinks', 'animals', 'clothing', 'everyday', 'transportation', 'technology', 'school', 'home'];

export const TEMPLATES: Template[] = [
  { id: 'nom-hier', case: 'nominativ', de: 'Hier ist ___ {N}.', en: 'Here is {A} {E}.', kinds: ['def', 'indef'],
    plural: { de: 'Hier sind ___ {N}.', en: 'Here are the {E} (plural).' }, accepts: inCats(...CONCRETE) },
  { id: 'nom-neu', case: 'nominativ', de: '___ {N} ist neu.', en: '{A} {E} is new.', kinds: ['def', 'indef'],
    plural: { de: '___ {N} sind neu.', en: 'The {E} (plural) are new.' }, accepts: inCats('furniture', 'clothing', 'everyday', 'technology', 'transportation') },
  { id: 'nom-da', case: 'nominativ', de: 'Da kommt ___ {N}.', en: 'Here comes {A} {E}.', kinds: ['def', 'indef'],
    plural: { de: 'Da kommen ___ {N}.', en: 'Here come the {E} (plural).' }, accepts: (v) => isPerson(v) || v.category === 'animals' },
  { id: 'akk-sehe', case: 'akkusativ', de: 'Ich sehe ___ {N}.', en: 'I see {A} {E}.', kinds: ['def', 'indef'],
    plural: { de: 'Ich sehe ___ {N}.', en: 'I see the {E} (plural).' }, accepts: (v) => isPerson(v) || inCats('animals', 'furniture', 'transportation', 'clothing', 'everyday', 'city', 'nature')(v) },
  { id: 'akk-kaufe', case: 'akkusativ', de: 'Wir kaufen ___ {N}.', en: 'We are buying {A} {E}.', kinds: ['def', 'indef'],
    plural: { de: 'Wir kaufen ___ {N}.', en: 'We are buying the {E} (plural).' }, accepts: inCats('food', 'clothing', 'furniture', 'everyday') },
  { id: 'akk-brauche', case: 'akkusativ', de: 'Ich brauche ___ {N}.', en: 'I need {A} {E}.', kinds: ['def', 'indef'],
    accepts: inCats('everyday', 'furniture', 'clothing') },
  { id: 'akk-habe', case: 'akkusativ', de: 'Ich habe ___ {N}.', en: 'I have {A} {E}.', kinds: ['indef'],
    accepts: (v) => v.category === 'family' || v.category === 'animals' },
  { id: 'dat-helfe', case: 'dativ', de: 'Ich helfe ___ {N}.', en: 'I am helping {A} {E}.', kinds: ['def', 'indef'],
    plural: { de: 'Ich helfe ___ {N}.', en: 'I am helping the {E} (plural).' }, accepts: isPerson },
  { id: 'dat-gebe', case: 'dativ', de: 'Ich gebe ___ {N} das Buch.', en: 'I give {A} {E} the book.', kinds: ['def', 'indef'],
    accepts: isPerson },
  { id: 'dat-wohne', case: 'dativ', de: 'Ich wohne bei ___ {N}.', en: 'I live with {A} {E}.', kinds: ['indef'],
    accepts: (v) => isPerson(v) && v.word !== 'Baby' },
  { id: 'dat-spiele', case: 'dativ', de: 'Wir spielen mit ___ {N}.', en: 'We are playing with {A} {E}.', kinds: ['def', 'indef'],
    plural: { de: 'Wir spielen mit ___ {N}.', en: 'We are playing with the {E} (plural).' }, accepts: inCats('animals') },
  { id: 'dat-liegt', case: 'dativ', de: 'Das Buch liegt auf ___ {N}.', en: 'The book is lying on {A} {E}.', kinds: ['def', 'indef'],
    accepts: (v) => SURFACES.has(v.word) },
  { id: 'dat-faehrt', case: 'dativ', de: 'Er fährt mit ___ {N}.', en: 'He is going by {E}.', kinds: ['def'],
    accepts: (v) => VEHICLES.has(v.word) },
];

/** Whether a noun can be safely used in generated case sentences. */
export function templateSafe(v: VocabItem): boolean {
  return !v.is_weak && !ABSTRACT.has(v.word);
}

// ---------------------------------------------------------------------------
// Option building
// ---------------------------------------------------------------------------
function withDistractors(answer: string, pool: readonly string[], preferred: string[], n: number, rng: Rng): string[] {
  const out = [answer];
  for (const p of uniq(preferred)) if (out.length < n && p !== answer && !out.includes(p)) out.push(p);
  for (const p of shuffle(pool, rng)) if (out.length < n && !out.includes(p)) out.push(p);
  return shuffle(out, rng);
}

const genderLabel = (g: Gender) => capitalize(g);

function articleExplanation(v: VocabItem): string {
  const parts = [`${v.word} is ${v.gender} → ${v.article} ${v.word}.`];
  if (v.plural) parts.push(`Plural: die ${v.plural}.`);
  const tip = genderTip(v.word, v.gender);
  if (tip) parts.push(tip);
  return parts.join(' ');
}

// ---------------------------------------------------------------------------
// Question generators
// ---------------------------------------------------------------------------
export function articleQuestion(v: VocabItem, rng: Rng): QuizQuestion {
  return {
    key: `article:${v.id}`, type: 'article', vocabId: v.id, article: v.article,
    prompt: 'Choose the correct article.', sentence: v.word, translation: `the ${plainEnglish(v.english)}`,
    options: shuffle(['der', 'die', 'das'], rng), answer: v.article,
    explanation: articleExplanation(v), category: `gender:${v.gender}`,
  };
}

export function pluralArticleQuestion(v: VocabItem, rng: Rng): QuizQuestion | null {
  if (!v.plural) return null;
  return {
    key: `plural:${v.id}`, type: 'article', vocabId: undefined, article: 'plural',
    prompt: 'Choose the correct article for this plural noun.', sentence: v.plural,
    translation: `the ${plainEnglish(v.english)} (plural)`,
    options: shuffle(['der', 'die', 'das'], rng), answer: 'die',
    explanation: `${v.plural} is the plural of ${v.article} ${v.word}. In the Nominativ, every plural takes die — whatever the singular gender.`,
    category: 'plural',
  };
}

export function genderQuestion(v: VocabItem, rng: Rng): QuizQuestion {
  return {
    key: `gender:${v.id}`, type: 'gender', vocabId: v.id, article: v.article,
    prompt: 'What is the grammatical gender of this noun?', sentence: v.word, translation: plainEnglish(v.english),
    options: shuffle(['masculine', 'feminine', 'neuter'], rng), answer: v.gender,
    explanation: articleExplanation(v), category: `gender:${v.gender}`,
  };
}

function translationPool(v: VocabItem, vocab: VocabItem[]): VocabItem[] {
  const same = vocab.filter((x) => x.id !== v.id && x.category === v.category);
  return same.length >= 6 ? same : vocab.filter((x) => x.id !== v.id);
}

export function deEnQuestion(v: VocabItem, vocab: VocabItem[], rng: Rng): QuizQuestion {
  const answer = plainEnglish(v.english);
  const pool = translationPool(v, vocab).map((x) => plainEnglish(x.english)).filter((e) => e !== answer);
  return {
    key: `de_en:${v.id}`, type: 'de_en', vocabId: v.id, article: v.article,
    prompt: 'What does this mean?', sentence: `${v.article} ${v.word}`,
    options: withDistractors(answer, uniq(pool), [], 4, rng), answer,
    explanation: `${v.article} ${v.word} = the ${v.english}. Example: ${v.example_de} (${v.example_en})`,
    category: 'vocabulary',
  };
}

export function enDeQuestion(v: VocabItem, vocab: VocabItem[], rng: Rng): QuizQuestion {
  const answer = `${v.article} ${v.word}`;
  const wrongArticles = (['der', 'die', 'das'] as Article[]).filter((a) => a !== v.article).map((a) => `${a} ${v.word}`);
  const other = pick(translationPool(v, vocab), rng);
  return {
    key: `en_de:${v.id}`, type: 'en_de', vocabId: v.id, article: v.article,
    prompt: 'How do you say this in German?', sentence: `the ${plainEnglish(v.english)}`,
    options: shuffle([answer, ...wrongArticles, `${other.article} ${other.word}`], rng), answer,
    explanation: articleExplanation(v), category: 'vocabulary',
  };
}

interface CaseBuild { de: string; en: string; form: string; noun: string; slot: Gender | 'plural' }

function buildCaseSentence(t: Template, v: VocabItem, kind: Kind, plural: boolean): CaseBuild | null {
  if (plural) {
    if (!t.plural || kind !== 'def' || !v.plural) return null;
    const noun = t.case === 'dativ' ? dativePlural(v.plural) : v.plural;
    const form = DEFINITE[t.case].plural;
    return { de: t.plural.de.replace('{N}', noun), en: t.plural.en.replace('{E}', plainEnglish(v.english)), form, noun, slot: 'plural' };
  }
  if (kind === 'indef' && !v.plural) return null; // uncountable nouns don't take ein
  const form = kind === 'def' ? DEFINITE[t.case][v.gender] : INDEFINITE[t.case][v.gender];
  const a = kind === 'def' ? 'the' : /^[aeiou]/i.test(plainEnglish(v.english)) ? 'an' : 'a';
  const startsWithA = t.en.startsWith('{A}');
  return {
    de: t.de.replace('{N}', v.word),
    en: t.en.replace('{A}', startsWithA ? capitalize(a) : a).replace('{E}', plainEnglish(v.english)),
    form, noun: v.word, slot: v.gender,
  };
}

function caseExplanation(c: CaseBuild, v: VocabItem, t: Template, kind: Kind): string {
  const who = c.slot === 'plural' ? `${c.noun} is plural` : `${v.word} is ${v.gender}`;
  let s = `${who}. Here it is ${CASE_ROLE[t.case]}, so it is ${CASE_LABEL[t.case]} → "${c.form} ${c.noun}".`;
  if (t.case === 'akkusativ' && c.slot === 'masculine') s += kind === 'def' ? ' In the Akkusativ, der changes to den.' : ' In the Akkusativ, ein changes to einen.';
  if (t.case === 'dativ' && c.slot === 'plural') s += ' Dativ plural uses den, and the noun adds -n unless it already ends in -n or -s.';
  if (t.case === 'dativ' && c.slot === 'feminine') s += ' Feminine nouns take der (or einer) in the Dativ.';
  if (t.id === 'dat-helfe') s += ' helfen always takes the Dativ.';
  if (t.id.startsWith('dat-') && /mit|bei/.test(t.de)) s += ` The preposition "${t.de.includes('mit') ? 'mit' : 'bei'}" always takes the Dativ.`;
  return s;
}

export function caseQuestion(
  t: Template, v: VocabItem, kind: Kind, plural: boolean, type: 'definite' | 'indefinite' | 'fill_article', rng: Rng,
): QuizQuestion | null {
  if (!templateSafe(v) || !t.accepts(v) || !t.kinds.includes(kind)) return null;
  const c = buildCaseSentence(t, v, kind, plural);
  if (!c) return null;
  const sentence = c.de.replace('___', '___');
  const isStart = c.de.startsWith('___');
  const answer = isStart ? capitalize(c.form) : c.form;
  const forms = kind === 'def' ? DEFINITE_FORMS : INDEFINITE_FORMS;
  const table = kind === 'def' ? DEFINITE : INDEFINITE;
  const slot = c.slot as keyof (typeof DEFINITE)['nominativ'];
  const preferred = (['nominativ', 'akkusativ', 'dativ'] as CaseName[]).map((cs) => (table[cs] as Record<string, string>)[slot]).filter(Boolean);
  let pool: string[] = [...forms];
  if (type === 'fill_article') pool = [...DEFINITE_FORMS, ...INDEFINITE_FORMS];
  let options = withDistractors(c.form, pool, preferred, 4, rng);
  if (isStart) options = options.map(capitalize);
  return {
    key: `${type}:${t.id}:${v.id}:${plural ? 'p' : 's'}${kind === 'indef' ? ':i' : ''}`,
    type, vocabId: plural ? undefined : v.id, article: plural ? 'plural' : v.article,
    prompt: type === 'fill_article' ? 'Fill in the missing article.' : kind === 'def' ? 'Choose the correct definite article.' : 'Choose the correct indefinite article.',
    sentence, translation: c.en, options, answer,
    explanation: caseExplanation(c, v, t, kind), category: `case:${t.case}`,
  };
}

export function caseIdQuestion(t: Template, v: VocabItem, rng: Rng): QuizQuestion | null {
  if (!templateSafe(v) || !t.accepts(v) || !t.kinds.includes('def')) return null;
  const c = buildCaseSentence(t, v, 'def', false);
  if (!c) return null;
  const filledForm = c.de.startsWith('___') ? capitalize(c.form) : c.form;
  const phrase = `${filledForm} ${c.noun}`;
  const answer = CASE_LABEL[t.case];
  return {
    key: `case_id:${t.id}:${v.id}`, type: 'case_id', vocabId: undefined, article: v.article,
    prompt: `Which case is "${phrase}" in?`, sentence: c.de.replace('___', filledForm), translation: c.en,
    options: shuffle(['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'], rng), answer,
    explanation: `"${phrase}" is ${CASE_ROLE[t.case]}, so it is in the ${answer}. ${caseExplanation(c, v, t, 'def')}`,
    category: `case:${t.case}`,
  };
}

export function bankToQuiz(q: BankQuestion, rng: Rng): QuizQuestion {
  return {
    key: `bank:${q.id}`, type: q.type, questionId: q.id, prompt: q.prompt,
    sentence: q.sentence ?? undefined, translation: q.translation ?? undefined,
    options: shuffle(q.options, rng), answer: q.answer, explanation: q.explanation, category: q.category,
  };
}

export function mistakeToQuiz(m: MistakeRow, rng: Rng): QuizQuestion {
  const options = m.options?.length ? m.options : uniq([m.correct_answer, m.selected_answer]);
  return {
    key: m.question_key, type: m.question_type, vocabId: m.vocab_id ?? undefined, questionId: m.question_id ?? undefined,
    prompt: m.prompt, sentence: m.sentence ?? undefined, translation: m.translation ?? undefined,
    options: shuffle(options, rng), answer: m.correct_answer, explanation: m.explanation ?? '', category: m.category,
  };
}

// ---------------------------------------------------------------------------
// Adaptive vocabulary selection (spaced repetition priority)
// ---------------------------------------------------------------------------
export function vocabPriority(m: MasteryRow | undefined, now: number): number {
  if (!m) return 2; // new word
  const due = new Date(m.due_at).getTime() <= now;
  const missBoost = Math.min(3, m.incorrect_count * 0.5);
  if (m.mastered_at && !due) return 0.15;
  if (due) return 5 + (100 - m.mastery) / 20 + missBoost;
  return 0.4 + (100 - m.mastery) / 60 + missBoost / 2;
}

export function selectVocab(
  vocab: VocabItem[], mastery: Map<number, MasteryRow>, n: number, rng: Rng,
  opts: { now?: number; maxNewShare?: number } = {},
): VocabItem[] {
  const now = opts.now ?? Date.now();
  const maxNew = Math.max(1, Math.round(n * (opts.maxNewShare ?? 0.5)));
  const pool = vocab.map((v) => ({ v, w: vocabPriority(mastery.get(v.id), now), isNew: !mastery.has(v.id) }));
  const out: VocabItem[] = [];
  let newCount = 0;
  // Tier 1: words that are due for review always come first (up to 70% of the quiz),
  // highest priority first with a little jitter so sessions vary.
  const isDue = (id: number) => { const m = mastery.get(id); return !!m && new Date(m.due_at).getTime() <= now; };
  const due = pool.filter((p) => isDue(p.v.id))
    .map((p) => ({ p, k: p.w * (0.85 + rng() * 0.3) }))
    .sort((a, b) => b.k - a.k)
    .slice(0, Math.ceil(n * 0.7));
  for (const { p } of due) { out.push(p.v); pool.splice(pool.indexOf(p), 1); }
  // Tier 2: weighted sampling from the rest (new words, weak words, occasionally mastered ones).
  while (out.length < n && pool.length) {
    const eligible = pool.filter((p) => !(p.isNew && newCount >= maxNew));
    const list = eligible.length ? eligible : pool;
    const total = list.reduce((s, p) => s + p.w, 0);
    let r = rng() * total;
    let chosen = list[list.length - 1];
    for (const p of list) { r -= p.w; if (r <= 0) { chosen = p; break; } }
    out.push(chosen.v);
    if (chosen.isNew) newCount++;
    pool.splice(pool.indexOf(chosen), 1);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Weakness detection
// ---------------------------------------------------------------------------
export interface WeakArea { category: string; label: string; accuracy: number; total: number; recommendation: string }

export const CATEGORY_LABELS: Record<string, string> = {
  'gender:masculine': 'Masculine articles', 'gender:feminine': 'Feminine articles', 'gender:neuter': 'Neuter articles',
  plural: 'Plural nouns', vocabulary: 'Vocabulary meaning', 'case:nominativ': 'Nominativ', 'case:akkusativ': 'Akkusativ',
  'case:dativ': 'Dativ', 'case:genitiv': 'Genitiv', indefinite: 'Indefinite articles', negation: 'Negation (kein/nicht)',
  pronouns: 'Pronouns', sentence: 'Sentence structure', prepositions: 'Prepositions', gender: 'Gender rules',
};

export function categoryLabel(cat: string): string {
  if (cat.startsWith('confusion:')) {
    const [a, b] = cat.slice(10).split('-');
    return `${capitalize(a)} vs ${capitalize(b)}`;
  }
  return CATEGORY_LABELS[cat] ?? capitalize(cat.replace(/[_:]/g, ' '));
}

export function weakAreas(stats: GrammarStat[], minTotal = 5, threshold = 0.75): WeakArea[] {
  return stats
    .filter((s) => !s.category.startsWith('confusion:') && s.total >= minTotal && s.correct / s.total < threshold)
    .map((s) => {
      const accuracy = s.correct / s.total;
      const label = categoryLabel(s.category);
      return {
        category: s.category, label, accuracy, total: s.total,
        recommendation: `Your ${label} accuracy is ${Math.round(accuracy * 100)}%. Complete a 10-question ${label} review to improve.`,
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy);
}

export function topConfusions(stats: GrammarStat[], min = 2): { category: string; label: string; count: number }[] {
  return stats
    .filter((s) => s.category.startsWith('confusion:') && s.total >= min)
    .map((s) => ({ category: s.category, label: categoryLabel(s.category), count: s.total }))
    .sort((a, b) => b.count - a.count);
}

// ---------------------------------------------------------------------------
// Quiz builders
// ---------------------------------------------------------------------------
export interface QuizContext {
  vocab: VocabItem[];
  bank: BankQuestion[];
  mastery?: Map<number, MasteryRow>;
  grammar?: GrammarStat[];
  mistakes?: MistakeRow[];
  rng?: Rng;
  now?: number;
}

type GenType = 'article' | 'plural' | 'gender' | 'de_en' | 'en_de' | 'definite' | 'indefinite' | 'fill_article' | 'case_id';

/** Generates one question of a given type, trying candidates until a valid one is found. */
function generate(type: GenType, candidates: VocabItem[], ctx: Required<Pick<QuizContext, 'vocab' | 'rng'>>, cases?: CaseName[]): QuizQuestion | null {
  const { rng, vocab } = ctx;
  for (const v of candidates) {
    switch (type) {
      case 'article': return articleQuestion(v, rng);
      case 'gender': return genderQuestion(v, rng);
      case 'de_en': return deEnQuestion(v, vocab, rng);
      case 'en_de': return enDeQuestion(v, vocab, rng);
      case 'plural': { const q = pluralArticleQuestion(v, rng); if (q) return q; break; }
      default: {
        const templates = shuffle(TEMPLATES.filter((t) => !cases || cases.includes(t.case)), rng);
        for (const t of templates) {
          if (type === 'case_id') { const q = caseIdQuestion(t, v, rng); if (q) return q; continue; }
          const kind: Kind = type === 'indefinite' ? 'indef' : type === 'definite' ? 'def' : rng() < 0.5 ? 'def' : 'indef';
          const plural = kind === 'def' && rng() < 0.25;
          const q = caseQuestion(t, v, kind, plural, type as 'definite' | 'indefinite' | 'fill_article', rng)
            ?? (plural ? caseQuestion(t, v, kind, false, type as 'definite' | 'indefinite' | 'fill_article', rng) : null);
          if (q) return q;
        }
      }
    }
  }
  return null;
}

function fillFromVocab(
  types: GenType[], n: number, ctx: QuizContext, filter: (v: VocabItem) => boolean = () => true, cases?: CaseName[],
): QuizQuestion[] {
  const rng = ctx.rng ?? Math.random;
  const pool = ctx.vocab.filter(filter);
  if (!pool.length) return [];
  const mastery = ctx.mastery ?? new Map();
  const chosen = selectVocab(pool, mastery, Math.min(pool.length, n * 3), rng, { now: ctx.now });
  const out: QuizQuestion[] = [];
  const keys = new Set<string>();
  let i = 0;
  let guard = 0;
  while (out.length < n && guard++ < n * 20) {
    const type = types[out.length % types.length];
    const start = i % chosen.length;
    const cands = [...chosen.slice(start), ...chosen.slice(0, start)];
    const sentenceType = type === 'case_id' || type === 'definite' || type === 'indefinite' || type === 'fill_article';
    // Sentence templates only fit some nouns: try SRS-prioritised words first, then any suitable noun.
    const q = generate(type, sentenceType ? uniq([...cands, ...shuffle(pool, rng)]).slice(0, 120) : cands.slice(0, 1), { vocab: ctx.vocab, rng }, cases);
    i++;
    if (q && !keys.has(q.key)) { keys.add(q.key); out.push(q); }
  }
  return out;
}

const bankBy = (ctx: QuizContext, pred: (q: BankQuestion) => boolean, n: number) =>
  shuffle(ctx.bank.filter(pred), ctx.rng ?? Math.random).slice(0, n).map((q) => bankToQuiz(q, ctx.rng ?? Math.random));

export function buildLessonQuiz(practice: LessonPractice, lessonId: string, ctx: QuizContext): QuizQuestion[] {
  const rng = ctx.rng ?? Math.random;
  const filter = (v: VocabItem) =>
    (!practice.gender || practice.gender.includes(v.gender)) &&
    (!practice.categories || practice.categories.includes(v.category)) &&
    (!practice.plural || !!v.plural);
  const types: GenType[] = practice.plural ? ['plural', 'article'] : (practice.types as GenType[]);
  const generated = fillFromVocab(types, practice.count, ctx, filter, practice.cases);
  const fromBank = ctx.bank.filter((q) => q.lesson_id === lessonId).map((q) => bankToQuiz(q, rng));
  return shuffle([...generated, ...fromBank], rng).slice(0, Math.max(practice.count, 12));
}

export const MODE_INFO: Record<QuizMode, { title: string; description: string; count: number; seconds?: number }> = {
  practice: { title: 'Practice', description: 'Practise a set of words.', count: 10 },
  lesson: { title: 'Lesson quiz', description: 'Practise this lesson.', count: 10 },
  article: { title: 'Choose the article', description: 'der, die or das?', count: 10 },
  translation: { title: 'Translation', description: 'German ↔ English vocabulary.', count: 10 },
  gender: { title: 'Grammatical gender', description: 'Masculine, feminine or neuter?', count: 10 },
  cases: { title: 'Choose the case', description: 'Nominativ, Akkusativ, Dativ or Genitiv?', count: 10 },
  definite: { title: 'Definite articles', description: 'der/den/dem/des in real sentences.', count: 10 },
  indefinite: { title: 'Indefinite articles', description: 'ein/einen/einem/einer and kein.', count: 10 },
  correction: { title: 'Sentence correction', description: 'Pick the correct sentence.', count: 8 },
  grammar: { title: 'Grammar multiple choice', description: 'Pronouns, prepositions, word order and more.', count: 10 },
  flashcards: { title: 'Vocabulary memorisation', description: 'Flashcards with spaced repetition.', count: 15 },
  mixed: { title: 'Mixed grammar challenge', description: 'Everything at once.', count: 12 },
  mistakes: { title: 'Mistake review', description: 'Re-try questions you got wrong.', count: 10 },
  timed: { title: 'Timed challenge', description: 'As many as you can in 90 seconds.', count: 40, seconds: 90 },
  mastery: { title: 'Mastery challenge', description: '20 questions on words you have not mastered. Aim for 90%.', count: 20 },
  review: { title: 'Personalised review', description: 'Due words and your weakest topics.', count: 12 },
  daily: { title: 'Daily quiz', description: 'A quick mixed quiz for today.', count: 10 },
};

/** Builds a personalised review focusing on due vocabulary and weak topics. */
export function buildReviewQuiz(ctx: QuizContext, n: number): QuizQuestion[] {
  const rng = ctx.rng ?? Math.random;
  const grammar = ctx.grammar ?? [];
  const weak = weakAreas(grammar, 3, 0.8).slice(0, 3);
  const conf = topConfusions(grammar).slice(0, 2);
  const out: QuizQuestion[] = [];
  const push = (qs: QuizQuestion[]) => { for (const q of qs) if (!out.some((o) => o.key === q.key)) out.push(q); };

  // 1. Due / weak vocabulary (≈40%)
  push(fillFromVocab(['article', 'en_de'], Math.ceil(n * 0.4), ctx));

  // 2. Confusions
  for (const c of conf) {
    const pair = c.category.slice(10);
    if (/^(das-der|das-die|der-die)$/.test(pair)) {
      const genders = pair.split('-').map((a) => ARTICLE_GENDER[a as Article]).filter(Boolean);
      push(fillFromVocab(['article'], 2, ctx, (v) => genders.includes(v.gender)));
    } else if (/dem|den|einem|einen|einer/.test(pair)) {
      push(fillFromVocab(['definite', 'indefinite'], 2, ctx, () => true, ['akkusativ', 'dativ']));
    } else if (/ein/.test(pair)) {
      push(fillFromVocab(['indefinite'], 2, ctx, () => true, ['nominativ', 'akkusativ']));
    } else if (/akkusativ|nominativ|dativ/.test(pair)) {
      push(fillFromVocab(['case_id'], 2, ctx));
    }
  }

  // 3. Weak topics
  for (const w of weak) {
    const per = 2;
    if (w.category.startsWith('gender:')) push(fillFromVocab(['article'], per, ctx, (v) => `gender:${v.gender}` === w.category));
    else if (w.category === 'plural') push(fillFromVocab(['plural'], per, ctx));
    else if (w.category === 'vocabulary') push(fillFromVocab(['de_en', 'en_de'], per, ctx));
    else if (w.category.startsWith('case:') && w.category !== 'case:genitiv') {
      const cs = w.category.slice(5) as CaseName;
      push(fillFromVocab(['definite', 'indefinite', 'case_id'], per, ctx, () => true, [cs]));
      push(bankBy(ctx, (q) => q.category === w.category, 1));
    } else push(bankBy(ctx, (q) => q.category === w.category, per));
  }

  // 4. Top up with mixed questions
  if (out.length < n) push(buildModeQuiz('mixed', { ...ctx }, n - out.length));
  return shuffle(out, rng).slice(0, n);
}

export function buildModeQuiz(mode: QuizMode, ctx: QuizContext, count?: number): QuizQuestion[] {
  const rng = ctx.rng ?? Math.random;
  const n = count ?? MODE_INFO[mode].count;
  switch (mode) {
    case 'article': return shuffle([...fillFromVocab(['article'], n - 2, ctx), ...fillFromVocab(['plural'], 2, ctx)], rng);
    case 'translation': return fillFromVocab(['de_en', 'en_de'], n, ctx);
    case 'gender': return fillFromVocab(['gender'], n, ctx);
    case 'cases': return shuffle([...fillFromVocab(['case_id'], n - 3, ctx), ...bankBy(ctx, (q) => q.type === 'case_id', 3)], rng).slice(0, n);
    case 'definite': return shuffle([...fillFromVocab(['definite'], n - 2, ctx), ...bankBy(ctx, (q) => q.category === 'case:genitiv' && q.type === 'fill_article', 2)], rng);
    case 'indefinite': return shuffle([...fillFromVocab(['indefinite'], n - 3, ctx), ...bankBy(ctx, (q) => q.category === 'indefinite' || q.category === 'negation', 3)], rng);
    case 'correction': return bankBy(ctx, (q) => q.type === 'correction', n);
    case 'grammar': return bankBy(ctx, (q) => q.type === 'grammar_mc' || q.type === 'fill_article', n);
    case 'mistakes': {
      const open = (ctx.mistakes ?? []).filter((m) => !m.resolved_at)
        .sort((a, b) => b.frequency - a.frequency || +new Date(b.last_seen) - +new Date(a.last_seen));
      return shuffle(open.slice(0, n), rng).map((m) => mistakeToQuiz(m, rng));
    }
    case 'mastery': {
      const mastery = ctx.mastery ?? new Map();
      const notMastered = (v: VocabItem) => !mastery.get(v.id)?.mastered_at;
      return fillFromVocab(['article', 'en_de', 'definite', 'gender'], n, ctx, notMastered);
    }
    case 'review': return buildReviewQuiz(ctx, n);
    case 'practice': return fillFromVocab(['article', 'de_en', 'en_de', 'gender'], n, ctx);
    case 'timed':
    case 'mixed':
    case 'daily':
    default: {
      const gen = fillFromVocab(['article', 'definite', 'de_en', 'indefinite', 'en_de', 'case_id', 'fill_article', 'gender'], Math.ceil(n * 0.75), ctx);
      const bank = bankBy(ctx, () => true, n - gen.length);
      return shuffle([...gen, ...bank], rng).slice(0, n);
    }
  }
}

/** Builds flashcard-style "memorisation" items for the vocabulary trainer. */
export function buildFlashcards(ctx: QuizContext, n: number, filter: (v: VocabItem) => boolean = () => true): VocabItem[] {
  return selectVocab(ctx.vocab.filter(filter), ctx.mastery ?? new Map(), n, ctx.rng ?? Math.random, { now: ctx.now, maxNewShare: 0.6 });
}

export function flashcardQuestion(v: VocabItem, known: boolean): { q: QuizQuestion; selected: string } {
  return {
    q: {
      key: `flashcard:${v.id}`, type: 'flashcard' as QuestionType, vocabId: v.id, article: v.article,
      prompt: 'Flashcard', sentence: `${v.article} ${v.word}`, translation: v.english,
      options: ['known', 'again'], answer: 'known', explanation: articleExplanation(v), category: 'vocabulary',
    },
    selected: known ? 'known' : 'again',
  };
}
