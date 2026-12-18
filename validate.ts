import { parseVocabulary } from './vocabulary';
import { CATEGORIES } from '../lib/types';
import { ARTICLE_GENDER } from '../lib/grammar';

/** Structural validation of the vocabulary (accuracy of meaning still needs human review). */
export function validateAll() {
  const errors: string[] = [];
  const warnings: string[] = [];
  const vocab = parseVocabulary();
  const seen = new Map<string, number>();

  for (const v of vocab) {
    const tag = `${v.article} ${v.word} (#${v.id})`;
    if (!['der', 'die', 'das'].includes(v.article)) errors.push(`${tag}: invalid article`);
    if (ARTICLE_GENDER[v.article] !== v.gender) errors.push(`${tag}: gender mismatch`);
    if (!/^[A-ZÄÖÜ]/.test(v.word)) errors.push(`${tag}: noun must be capitalised`);
    if (v.plural && !/^[A-ZÄÖÜ]/.test(v.plural)) errors.push(`${tag}: plural must be capitalised`);
    if (!CATEGORIES.includes(v.category)) errors.push(`${tag}: unknown category`);
    if (!v.english.trim()) errors.push(`${tag}: missing English`);
    if (!/[.!?]$/.test(v.example_de)) errors.push(`${tag}: German example must end with punctuation`);
    if (!/[.!?]$/.test(v.example_en)) errors.push(`${tag}: English example must end with punctuation`);
    const forms = [v.word, v.plural, `${v.word}n`, `${v.word}en`, `${v.word}s`, `${v.word}es`].filter(Boolean) as string[];
    if (!forms.some((f) => new RegExp(`(^|[^A-Za-zÄÖÜäöüß])${f.replace(/[-.]/g, '\\$&')}([^A-Za-zÄÖÜäöüß]|$)`).test(v.example_de))) {
      errors.push(`${tag}: example sentence does not contain the noun: "${v.example_de}"`);
    }
    const key = `${v.article}|${v.word}`;
    if (seen.has(key)) errors.push(`${tag}: duplicate of #${seen.get(key)}`);
    seen.set(key, v.id);
    if (v.is_weak && v.gender !== 'masculine') errors.push(`${tag}: only masculine nouns can be weak`);
  }

  // Same word with different articles is legitimate (der See / die See) but worth a look.
  const byWord = new Map<string, string[]>();
  for (const v of vocab) byWord.set(v.word, [...(byWord.get(v.word) ?? []), v.article]);
  for (const [w, arts] of byWord) if (arts.length > 1) warnings.push(`${w} appears with articles ${arts.join(', ')}`);

  const byCat: Record<string, number> = {};
  for (const v of vocab) byCat[v.category] = (byCat[v.category] ?? 0) + 1;
  const byGender = { masculine: 0, feminine: 0, neuter: 0 };
  for (const v of vocab) byGender[v.gender]++;
  return { errors, warnings, stats: { total: vocab.length, byGender, byCat, a1: vocab.filter((v) => v.level === 'A1').length } };
}
