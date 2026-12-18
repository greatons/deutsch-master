import { writeFileSync } from 'node:fs';
import { buildUnits, parseVocabulary, QUESTIONS, ACHIEVEMENTS } from '../src/content';
const units = buildUnits();
writeFileSync('/tmp/e2e/mock.json', JSON.stringify({
  vocabulary: parseVocabulary(),
  units: units.map(({ lessons, ...u }) => u),
  lessons: units.flatMap((u) => u.lessons),
  questions: QUESTIONS,
  achievements: ACHIEVEMENTS.map((a, i) => ({ code: a.code, title: a.title, description: a.description, icon: a.icon, xp_reward: a.xp, sort: i })),
}));
