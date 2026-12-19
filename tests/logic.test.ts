import { describe, expect, it } from 'vitest';
import { parseVocabulary, QUESTIONS, buildUnits } from '@/content';
import { validateAll } from '@/content/validate';
import {
  TEMPLATES, articleQuestion, buildLessonQuiz, buildModeQuiz, caseIdQuestion, caseQuestion, enDeQuestion,
  genderQuestion, pluralArticleQuestion, seededRng, selectVocab, templateSafe, weakAreas, topConfusions, vocabPriority,
} from '@/lib/quiz/engine';
import { DEFINITE, INDEFINITE, dativePlural, genderTip, capitalize, buildNounMap, colorSegments } from '@/lib/grammar';
import { applySrs, isMastered, NEW_SRS, qualityFor, nextDueDate } from '@/lib/srs';
import {
  XP, answersXp, applyActivity, displayedStreak, isPerfect, lessonPassed, levelForXp, localDate, quizScore, LEVELS,
} from '@/lib/gamification';
import { summarise, weeklySeries } from '@/lib/analytics';
import type { MasteryRow, QuizMode } from '@/lib/types';

const vocab = parseVocabulary();
const rng = seededRng(42);

describe('content', () => {
  it('has at least 1,000 structurally valid vocabulary entries', () => {
    const r = validateAll();
    expect(r.errors).toEqual([]);
    expect(vocab.length).toBeGreaterThanOrEqual(1000);
  });
  it('has 10 A1 units, each with lessons', () => {
    const units = buildUnits();
    expect(units).toHaveLength(10);
    for (const u of units) expect(u.lessons.length).toBeGreaterThan(0);
  });
  it('every bank question has its answer among the options and unique options', () => {
    for (const q of QUESTIONS) {
      expect(q.options, q.id).toContain(q.answer);
      expect(new Set(q.options).size, q.id).toBe(q.options.length);
      expect(q.explanation.length, q.id).toBeGreaterThan(10);
    }
  });
  it('bank fill-in questions contain exactly one blank', () => {
    for (const q of QUESTIONS.filter((x) => x.type === 'fill_article')) {
      expect((q.sentence ?? '').split('___').length - 1, q.id).toBe(1);
    }
  });
  it('vocabulary ids are stable and unique', () => {
    expect(new Set(vocab.map((v) => v.id)).size).toBe(vocab.length);
    expect(vocab.find((v) => v.word === 'Tisch')?.article).toBe('der');
  });
});

describe('article selection', () => {
  it('article questions have der/die/das and the correct answer', () => {
    for (const v of vocab) {
      const q = articleQuestion(v, rng);
      expect(q.options.sort()).toEqual(['das', 'der', 'die']);
      expect(q.answer).toBe(v.article);
    }
  });
  it('known nouns get the correct article', () => {
    const find = (w: string) => vocab.find((v) => v.word === w)!;
    expect(articleQuestion(find('Mädchen'), rng).answer).toBe('das');
    expect(articleQuestion(find('Wohnung'), rng).answer).toBe('die');
    expect(articleQuestion(find('Montag'), rng).answer).toBe('der');
  });
  it('plural article is always die', () => {
    for (const v of vocab.filter((x) => x.plural)) expect(pluralArticleQuestion(v, rng)!.answer).toBe('die');
  });
  it('gender questions map to the article', () => {
    for (const v of vocab.slice(0, 200)) expect(genderQuestion(v, rng).answer).toBe(v.gender);
  });
  it('en→de offers the right word with all three articles', () => {
    const v = vocab.find((x) => x.word === 'Tisch')!;
    const q = enDeQuestion(v, vocab, rng);
    expect(q.answer).toBe('der Tisch');
    expect(q.options).toEqual(expect.arrayContaining(['der Tisch', 'die Tisch', 'das Tisch']));
  });
  it('gender tips agree with the real gender or flag the exception', () => {
    expect(genderTip('Zeitung', 'feminine')).toMatch(/always feminine/);
    expect(genderTip('Mädchen', 'neuter')).toMatch(/neuter/);
    expect(genderTip('Junge', 'masculine')).toMatch(/Exception/);
  });
});

describe('grammar question validation (exhaustive)', () => {
  it('every generated case sentence uses the correct article form', () => {
    let count = 0;
    for (const t of TEMPLATES) {
      for (const v of vocab) {
        for (const kind of ['def', 'indef'] as const) {
          for (const plural of [false, true]) {
            const q = caseQuestion(t, v, kind, plural, kind === 'def' ? 'definite' : 'indefinite', rng);
            if (!q) continue;
            count++;
            const table = kind === 'def' ? DEFINITE : INDEFINITE;
            const slot = plural ? 'plural' : v.gender;
            const expected = (table[t.case] as Record<string, string>)[slot];
            expect(q.answer.toLowerCase(), q.key).toBe(expected);
            expect(q.options, q.key).toContain(q.answer);
            expect(q.options.length, q.key).toBe(4);
            expect(new Set(q.options).size, q.key).toBe(4);
            expect(q.sentence!.split('___').length - 1, q.key).toBe(1);
            // Weak nouns and abstract nouns are never used in templates.
            expect(templateSafe(v), q.key).toBe(true);
            // Uncountable nouns never get "ein".
            if (kind === 'indef') expect(v.plural, q.key).not.toBeNull();
            if (plural && t.case === 'dativ') expect(q.sentence, q.key).toContain(dativePlural(v.plural!));
            // Capitalise the article at sentence start.
            if (q.sentence!.startsWith('___')) expect(q.answer, q.key).toBe(capitalize(expected));
          }
        }
      }
    }
    expect(count).toBeGreaterThan(1000);
  });
  it('the classic example: Ich sehe ___ Mann → den', () => {
    const mann = vocab.find((v) => v.word === 'Mann')!;
    const t = TEMPLATES.find((x) => x.id === 'akk-sehe')!;
    const q = caseQuestion(t, mann, 'def', false, 'definite', rng)!;
    expect(q.sentence).toBe('Ich sehe ___ Mann.');
    expect(q.translation).toBe('I see the man.');
    expect(q.answer).toBe('den');
    expect(q.explanation).toMatch(/der changes to den/);
  });
  it('dative plural adds -n except after -n/-s', () => {
    expect(dativePlural('Kinder')).toBe('Kindern');
    expect(dativePlural('Frauen')).toBe('Frauen');
    expect(dativePlural('Autos')).toBe('Autos');
  });
  it('case identification answers match the template case', () => {
    for (const t of TEMPLATES) for (const v of vocab.slice(0, 400)) {
      const q = caseIdQuestion(t, v, rng);
      if (q) expect(q.answer.toLowerCase()).toBe(t.case);
    }
  });
  it('weak nouns are excluded from case templates', () => {
    const junge = vocab.find((v) => v.word === 'Junge')!;
    for (const t of TEMPLATES) expect(caseQuestion(t, junge, 'def', false, 'definite', rng)).toBeNull();
  });
});

describe('quiz building and scoring', () => {
  const modes: QuizMode[] = ['article', 'translation', 'gender', 'cases', 'definite', 'indefinite', 'correction', 'grammar', 'mixed', 'mastery', 'review', 'timed', 'daily'];
  it.each(modes)('mode %s builds unique, answerable questions', (mode) => {
    const qs = buildModeQuiz(mode, { vocab, bank: QUESTIONS, rng: seededRng(7) });
    expect(qs.length).toBeGreaterThanOrEqual(5);
    expect(new Set(qs.map((q) => q.key)).size).toBe(qs.length);
    for (const q of qs) expect(q.options).toContain(q.answer);
  });
  it('randomises answer positions', () => {
    const v = vocab[0];
    const positions = new Set(Array.from({ length: 30 }, (_, i) => articleQuestion(v, seededRng(i)).options.indexOf(v.article)));
    expect(positions.size).toBeGreaterThan(1);
  });
  it('every lesson builds a quiz', () => {
    for (const u of buildUnits()) for (const l of u.lessons) {
      const qs = buildLessonQuiz(l.practice, l.id, { vocab, bank: QUESTIONS, rng: seededRng(1) });
      expect(qs.length, l.id).toBeGreaterThanOrEqual(4);
      for (const q of qs) expect(q.options, l.id).toContain(q.answer);
    }
  });
  it('scores quizzes', () => {
    expect(quizScore(7, 10)).toBe(0.7);
    expect(quizScore(0, 0)).toBe(0);
    expect(lessonPassed(7, 10)).toBe(true);
    expect(lessonPassed(6, 10)).toBe(false);
    expect(isPerfect(5, 5)).toBe(true);
    expect(isPerfect(4, 4)).toBe(false);
  });
  it('mistake review re-asks stored mistakes, most frequent first', () => {
    const base = { question_type: 'article' as const, vocab_id: 1001, question_id: null, sentence: 'Tisch', translation: null, selected_answer: 'die', options: ['der', 'die', 'das'], category: 'gender:masculine', explanation: 'x', correct_streak: 0, first_seen: '2026-01-01', last_seen: '2026-01-02', resolved_at: null };
    const mistakes = [
      { ...base, id: 1, question_key: 'a', prompt: 'p', correct_answer: 'der', frequency: 1 },
      { ...base, id: 2, question_key: 'b', prompt: 'p', correct_answer: 'der', frequency: 5 },
      { ...base, id: 3, question_key: 'c', prompt: 'p', correct_answer: 'der', frequency: 2, resolved_at: '2026-01-03' },
    ];
    const qs = buildModeQuiz('mistakes', { vocab, bank: QUESTIONS, mistakes, rng }, 1);
    expect(qs.map((q) => q.key)).toEqual(['b']);
  });
});

describe('XP and levels', () => {
  it('awards 5 XP per correct answer', () => {
    expect(answersXp([{ correct: true, flashcard: false, alreadyCorrectToday: false }, { correct: false, flashcard: false, alreadyCorrectToday: false }], 0)).toBe(5);
  });
  it('does not award XP for repeating the same question in a day', () => {
    expect(answersXp([{ correct: true, flashcard: false, alreadyCorrectToday: true }], 0)).toBe(0);
  });
  it('caps answer XP per day', () => {
    const many = Array.from({ length: 200 }, () => ({ correct: true, flashcard: false, alreadyCorrectToday: false }));
    expect(answersXp(many, 0)).toBe(XP.dailyAnswerCap);
    expect(answersXp(many, XP.dailyAnswerCap)).toBe(0);
  });
  it('computes levels from XP', () => {
    expect(levelForXp(0)).toMatchObject({ level: 1, name: 'Anfänger', xpForNext: 100 });
    expect(levelForXp(99).level).toBe(1);
    expect(levelForXp(100)).toMatchObject({ level: 2, name: 'Lernender' });
    expect(levelForXp(1000)).toMatchObject({ level: 5, name: 'Deutsch-Profi' });
    expect(levelForXp(150).progress).toBeCloseTo(0.25);
    expect(levelForXp(999999)).toMatchObject({ level: LEVELS.length, xpForNext: null, progress: 1 });
    expect(levelForXp(-5).level).toBe(1);
  });
});

describe('streaks', () => {
  it('increments on consecutive days and resets after a gap', () => {
    let s = { current: 0, longest: 0, lastActive: null as string | null };
    s = applyActivity(s, '2026-12-01');
    s = applyActivity(s, '2026-12-01');
    s = applyActivity(s, '2026-12-02');
    s = applyActivity(s, '2026-12-03');
    expect(s).toEqual({ current: 3, longest: 3, lastActive: '2026-12-03' });
    s = applyActivity(s, '2026-12-05');
    expect(s).toEqual({ current: 1, longest: 3, lastActive: '2026-12-05' });
  });
  it('crosses month boundaries', () => {
    const s = applyActivity({ current: 4, longest: 4, lastActive: '2026-11-30' }, '2026-12-01');
    expect(s.current).toBe(5);
  });
  it('displays a broken streak as 0', () => {
    const s = { current: 5, longest: 5, lastActive: '2026-12-01' };
    expect(displayedStreak(s, '2026-12-02')).toBe(5);
    expect(displayedStreak(s, '2026-12-03')).toBe(0);
  });
  it('uses the user timezone for the local date', () => {
    const instant = new Date('2026-12-18T20:30:00Z');
    expect(localDate(instant, 'Asia/Manila')).toBe('2026-12-19');
    expect(localDate(instant, 'America/New_York')).toBe('2026-12-18');
    expect(localDate(instant, 'Not/AZone')).toBe('2026-12-18');
  });
});

describe('vocabulary mastery (SM-2 inspired)', () => {
  it('raises mastery and interval on correct answers', () => {
    let s = applySrs(NEW_SRS, 5);
    expect(s).toMatchObject({ repetitions: 1, intervalDays: 1, mastery: 25 });
    s = applySrs(s, 4);
    expect(s).toMatchObject({ repetitions: 2, intervalDays: 3, mastery: 45 });
    s = applySrs(s, 5);
    expect(s.intervalDays).toBeGreaterThanOrEqual(7);
    s = applySrs(s, 5);
    expect(isMastered({ mastery: s.mastery, repetitions: s.repetitions })).toBe(true);
  });
  it('resets on a wrong answer and schedules a quick relearn', () => {
    const s = applySrs({ ease: 2.5, intervalDays: 10, repetitions: 4, mastery: 90 }, 1);
    expect(s).toMatchObject({ repetitions: 0, intervalDays: 0, mastery: 60 });
    expect(s.ease).toBeLessThan(2.5);
    const now = new Date('2026-01-01T00:00:00Z');
    expect(nextDueDate(s, now).getTime() - now.getTime()).toBe(10 * 60 * 1000);
  });
  it('never lets ease drop below 1.3', () => {
    let s = NEW_SRS;
    for (let i = 0; i < 20; i++) s = applySrs(s, 1);
    expect(s.ease).toBe(1.3);
  });
  it('rates fast answers higher', () => {
    expect(qualityFor(true, 3000)).toBe(5);
    expect(qualityFor(true, 9000)).toBe(4);
    expect(qualityFor(false, 1000)).toBe(1);
  });
  it('prioritises due and frequently-missed words over mastered ones', () => {
    const now = Date.parse('2026-06-01T00:00:00Z');
    const row = (o: Partial<MasteryRow>): MasteryRow => ({ vocab_id: 1, ease: 2.5, interval_days: 1, repetitions: 1, mastery: 40, correct_count: 1, incorrect_count: 0, due_at: '2026-07-01T00:00:00Z', last_reviewed: null, mastered_at: null, ...o });
    const due = vocabPriority(row({ due_at: '2026-05-01T00:00:00Z', incorrect_count: 3 }), now);
    const mastered = vocabPriority(row({ mastery: 100, mastered_at: '2026-05-01', repetitions: 5 }), now);
    const fresh = vocabPriority(undefined, now);
    expect(due).toBeGreaterThan(fresh);
    expect(fresh).toBeGreaterThan(mastered);
  });
  it('selectVocab prefers due words', () => {
    const now = Date.parse('2026-06-01T00:00:00Z');
    const mastery = new Map<number, MasteryRow>();
    const dueIds = vocab.slice(0, 5).map((v) => v.id);
    for (const v of vocab) mastery.set(v.id, { vocab_id: v.id, ease: 2.5, interval_days: 30, repetitions: 5, mastery: 100, correct_count: 5, incorrect_count: 0, due_at: '2026-09-01T00:00:00Z', last_reviewed: null, mastered_at: '2026-01-01' });
    for (const id of dueIds) mastery.set(id, { ...mastery.get(id)!, mastery: 20, mastered_at: null, due_at: '2026-05-01T00:00:00Z', incorrect_count: 4 });
    const picked = selectVocab(vocab, mastery, 5, seededRng(3), { now }).map((v) => v.id);
    expect(picked.filter((id) => dueIds.includes(id)).length).toBeGreaterThanOrEqual(4);
  });
});

describe('weakness detection and analytics', () => {
  const stats = [
    { category: 'case:akkusativ', correct: 54, total: 100 },
    { category: 'gender:masculine', correct: 62, total: 100 },
    { category: 'case:dativ', correct: 90, total: 100 },
    { category: 'case:genitiv', correct: 1, total: 2 },
    { category: 'confusion:das-der', correct: 0, total: 6 },
    { category: 'confusion:dem-den', correct: 0, total: 1 },
  ];
  it('finds weak areas sorted by accuracy, ignoring tiny samples', () => {
    const w = weakAreas(stats);
    expect(w.map((x) => x.category)).toEqual(['case:akkusativ', 'gender:masculine']);
    expect(w[0].recommendation).toBe('Your Akkusativ accuracy is 54%. Complete a 10-question Akkusativ review to improve.');
  });
  it('detects repeated confusions', () => {
    expect(topConfusions(stats)).toEqual([{ category: 'confusion:das-der', label: 'Das vs Der', count: 6 }]);
  });
  it('builds a personalised review that targets the confusion', () => {
    const qs = buildModeQuiz('review', { vocab, bank: QUESTIONS, grammar: stats, rng: seededRng(9) });
    expect(qs.length).toBeGreaterThanOrEqual(8);
    expect(qs.some((q) => q.category === 'case:akkusativ')).toBe(true);
  });
  it('summarises dashboard stats from real rows', () => {
    const s = summarise(
      [{ activity_date: '2026-12-17', xp: 30, questions: 10, correct: 7, seconds: 120, sessions: 1 },
       { activity_date: '2026-12-18', xp: 50, questions: 10, correct: 9, seconds: 200, sessions: 2 }],
      [{ id: 'a', mode: 'mixed', lesson_id: null, total: 10, correct: 7, score: 0.7, duration_seconds: 120, xp_earned: 30, completed_at: '' },
       { id: 'b', mode: 'mixed', lesson_id: null, total: 10, correct: 9, score: 0.9, duration_seconds: 200, xp_earned: 50, completed_at: '' }],
    );
    expect(s).toMatchObject({ totalQuestions: 20, correct: 16, incorrect: 4, accuracy: 0.8, quizzes: 2, bestScore: 0.9, secondsLearning: 320 });
    const week = weeklySeries([{ activity_date: '2026-12-18', xp: 50, questions: 10, correct: 9, seconds: 1, sessions: 1 }], '2026-12-18');
    expect(week).toHaveLength(7);
    expect(week[6]).toMatchObject({ date: '2026-12-18', xp: 50, accuracy: 90 });
    expect(week[0]).toMatchObject({ date: '2026-12-12', xp: 0, accuracy: null });
  });
});

describe('article colouring in running text', () => {
  const nouns = buildNounMap(vocab);
  const slots = (t: string) => colorSegments(t, nouns).filter((s) => s.article).map((s) => `${s.text}:${s.slot}`);
  it('colours by the following noun, including Dativ/Genitiv forms', () => {
    expect(slots('Er fährt mit der Straßenbahn.')).toEqual(['der:feminine']);
    expect(slots('Wir spielen mit den Kindern.')).toEqual(['den:plural']);
    expect(slots('Ich gebe dem Kind das Buch.')).toEqual(['dem:neuter', 'das:neuter']);
    expect(slots('Den Mann sieht der Hund.')).toEqual(['Den:masculine', 'der:masculine']);
    expect(slots('Das ist das Auto des Vaters.')).toEqual(['Das:neuter', 'das:neuter', 'des:masculine']);
    expect(slots('Ich sehe den Jungen.')).toEqual(['den:masculine']);
  });
  it('does not guess ambiguous articles without a known noun', () => {
    expect(slots('der changes to den')).toEqual(['der:null', 'den:null']);
  });
});

describe('gender hacks', async () => {
  const { findSuffixRule, predictGender, compoundHead } = await import('@/lib/genderRules');
  const { parseVocabulary } = await import('@/content/vocabulary');
  const known = new Map(parseVocabulary().map((v) => [v.word.toLowerCase(), v.gender] as const));
  it('matches endings, most specific first', () => {
    expect(findSuffixRule('Wohnung')?.gender).toBe('feminine');
    expect(findSuffixRule('Datum')?.suffix).toBe('tum');
    expect(findSuffixRule('Frühling')?.gender).toBe('masculine');
    expect(findSuffixRule('Friseur')?.gender).toBe('masculine');
    expect(findSuffixRule('Honig')?.gender).toBe('masculine');
  });
  it('only uses -in for female people and ignores -ee', () => {
    expect(findSuffixRule('Lehrerin')?.suffix).toBe('in');
    expect(findSuffixRule('Ärztin')?.suffix).toBe('in');
    expect(findSuffixRule('Wein')).toBeNull();
    expect(findSuffixRule('Termin')).toBeNull();
    expect(findSuffixRule('Kaffee')).toBeNull();
  });
  it('"always" rules have no exceptions in the app vocabulary', () => {
    for (const v of parseVocabulary()) {
      const r = findSuffixRule(v.word);
      if (r?.strength === 'always') expect(`${v.word}:${r.gender}`).toBe(`${v.word}:${v.gender}`);
    }
  });
  it('compounds follow the last word', () => {
    expect(compoundHead('Tischlampe', known)).toEqual({ word: 'Lampe', gender: 'feminine' });
    expect(predictGender('Tischlampe', known)?.method).toBe('compound');
    expect(predictGender('Sonnenblume', known)?.gender).toBe('feminine');
    expect(predictGender('Bäckerei', known)?.gender).toBe('feminine');
    expect(predictGender('die Freiheit', known)?.rule?.suffix).toBe('heit');
    expect(predictGender('Xyz', known)).toBeNull();
  });
});
