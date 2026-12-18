import type { Article, Category, VocabItem } from '../../lib/types';
import { ARTICLE_GENDER } from '../../lib/grammar';
import { family, people, home, furniture, food, drinks } from './part1';
import { animals, nature, school, work, travel } from './part2';
import { transportation, shopping, clothing, body, health } from './part3';
import { technology, time, weather, city, emotions, everyday } from './part4';

/**
 * Category order defines stable IDs: id = (categoryIndex + 1) * 1000 + position.
 * To keep user progress intact, ONLY APPEND new words at the end of a category block.
 */
export const SOURCES: [Category, string][] = [
  ['family', family], ['people', people], ['home', home], ['furniture', furniture],
  ['food', food], ['drinks', drinks], ['animals', animals], ['nature', nature],
  ['school', school], ['work', work], ['travel', travel], ['transportation', transportation],
  ['shopping', shopping], ['clothing', clothing], ['body', body], ['health', health],
  ['technology', technology], ['time', time], ['weather', weather], ['city', city],
  ['emotions', emotions], ['everyday', everyday],
];

export function parseVocabulary(): VocabItem[] {
  const out: VocabItem[] = [];
  SOURCES.forEach(([category, block], ci) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    lines.forEach((line, i) => {
      const parts = line.split('|');
      if (parts.length < 7) throw new Error(`Malformed vocabulary line in ${category}: ${line}`);
      const [lvl, word, article, plural, english, exDe, exEn, flag] = parts;
      out.push({
        id: (ci + 1) * 1000 + i + 1,
        word,
        article: article as Article,
        gender: ARTICLE_GENDER[article as Article],
        plural: plural === '-' ? null : plural,
        english,
        example_de: exDe,
        example_en: exEn,
        category,
        level: lvl === '2' ? 'A2' : 'A1',
        is_weak: flag === 'w',
      });
    });
  });
  return out;
}
