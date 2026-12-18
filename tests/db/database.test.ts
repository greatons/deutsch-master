/**
 * Integration tests against a real PostgreSQL database that emulates Supabase
 * (roles anon/authenticated, auth.uid(), RLS). Run with: npm run test:db
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
import { applySrs, NEW_SRS } from '@/lib/srs';

const DB = process.env.TEST_DB;
const describeDb = DB ? describe : describe.skip;

let admin: pg.Client;
const cfg = () => ({
  host: process.env.PGHOST ?? 'localhost', user: process.env.PGUSER ?? 'postgres',
  password: process.env.PGPASSWORD ?? 'postgres', database: DB,
});

async function createUser(name = 'Test User') {
  const id = randomUUID();
  await admin.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)`,
    [id, `${id.slice(0, 8)}@example.com`, { full_name: name, avatar_url: 'https://lh3.googleusercontent.com/a/x' }]);
  return id;
}

/** Runs queries as an authenticated user (or anon when uid is null), like PostgREST does. */
async function as<T>(uid: string | null, fn: (c: pg.Client) => Promise<T>): Promise<T> {
  const c = new pg.Client(cfg());
  await c.connect();
  try {
    await c.query('begin');
    await c.query(`set local role ${uid ? 'authenticated' : 'anon'}`);
    await c.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid ?? '']);
    const r = await fn(c);
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback').catch(() => {});
    throw e;
  } finally {
    await c.end();
  }
}

const vocabRow = async (word: string) => (await admin.query('select id, article, gender from vocabulary where word = $1', [word])).rows[0];

function articleAnswer(v: { id: number; article: string }, selected: string, timeMs = 3000) {
  return { key: `article:${v.id}`, type: 'article', vocab_id: v.id, category: 'gender:x', prompt: 'Choose', options: ['der', 'die', 'das'], correct: v.article, selected, time_ms: timeMs };
}
const submit = (uid: string, payload: object) => as(uid, async (c) => (await c.query('select public.complete_quiz($1) as r', [payload])).rows[0].r);

describeDb('database (Supabase emulation)', () => {
  beforeAll(async () => { admin = new pg.Client(cfg()); await admin.connect(); });
  afterAll(async () => { await admin?.end(); });

  it('creates a profile and progress row for new Google users', async () => {
    const id = await createUser('Anna Schmidt');
    const p = (await admin.query('select display_name, avatar_url, timezone from profiles where id = $1', [id])).rows[0];
    expect(p).toMatchObject({ display_name: 'Anna Schmidt', timezone: 'UTC' });
    expect(p.avatar_url).toContain('googleusercontent');
    const up = (await admin.query('select xp_total, level from user_progress where user_id = $1', [id])).rows[0];
    expect(up).toEqual({ xp_total: 0, level: 1 });
  });

  describe('row level security', () => {
    let a: string; let b: string;
    beforeAll(async () => {
      a = await createUser('Alice'); b = await createUser('Bob');
      const tisch = await vocabRow('Tisch');
      await submit(a, { mode: 'article', answers: [articleAnswer(tisch, 'die')] });
      await submit(b, { mode: 'article', answers: [articleAnswer(tisch, 'der')] });
    });

    it('users only see their own learning data', async () => {
      for (const table of ['quiz_sessions', 'user_answers', 'user_mistakes', 'vocabulary_mastery', 'grammar_mastery', 'xp_events', 'daily_activity', 'user_progress']) {
        const rows = await as(a, async (c) => (await c.query(`select user_id from ${table}`)).rows);
        expect(rows.length, table).toBeGreaterThan(0);
        expect(rows.every((r) => r.user_id === a), table).toBe(true);
      }
      const profiles = await as(a, async (c) => (await c.query('select id from profiles')).rows);
      expect(profiles).toEqual([{ id: a }]);
    });

    it('users cannot read another user by id', async () => {
      const rows = await as(a, async (c) => (await c.query('select * from user_progress where user_id = $1', [b])).rows);
      expect(rows).toEqual([]);
    });

    it('users cannot write XP, progress or answers directly', async () => {
      await expect(as(a, (c) => c.query(`update user_progress set xp_total = 99999 where user_id = $1`, [a]))).rejects.toThrow(/permission denied/);
      await expect(as(a, (c) => c.query(`insert into xp_events (user_id, source, amount) values ($1, 'hack', 1000)`, [a]))).rejects.toThrow(/permission denied/);
      await expect(as(a, (c) => c.query(`delete from user_mistakes`))).rejects.toThrow(/permission denied/);
      await expect(as(a, (c) => c.query(`insert into vocabulary (id, word, article, gender, english, example_de, example_en, category, level) values (99999,'X','der','masculine','x','x.','x.','time','A1')`))).rejects.toThrow(/permission denied/);
    });

    it('users can edit only safe profile columns', async () => {
      await as(a, (c) => c.query(`update profiles set display_name = 'Alice B', timezone = 'Europe/Berlin' where id = $1`, [a]));
      await expect(as(a, (c) => c.query(`update profiles set email = 'evil@example.com' where id = $1`, [a]))).rejects.toThrow(/permission denied/);
      const r = await as(b, async (c) => c.query(`update profiles set display_name = 'pwned' where id = $1`, [a]));
      expect(r.rowCount).toBe(0); // RLS hides Alice's row from Bob
      const name = (await admin.query('select display_name from profiles where id = $1', [a])).rows[0].display_name;
      expect(name).toBe('Alice B');
    });

    it('users can remove a mistake from review, but not edit other columns', async () => {
      const id = (await admin.query('select id from user_mistakes where user_id = $1 limit 1', [a])).rows[0].id;
      await as(a, (c) => c.query('update user_mistakes set resolved_at = now() where id = $1', [id]));
      await expect(as(a, (c) => c.query('update user_mistakes set frequency = 0 where id = $1', [id]))).rejects.toThrow(/permission denied/);
      const bobsMistake = await as(b, async (c) => c.query('update user_mistakes set resolved_at = now() where id = $1', [id]));
      expect(bobsMistake.rowCount).toBe(0);
    });

    it('guests can read content but not user data or RPCs', async () => {
      const vocab = await as(null, async (c) => (await c.query('select count(*)::int as n from vocabulary')).rows[0].n);
      expect(vocab).toBeGreaterThanOrEqual(1000);
      const lessons = await as(null, async (c) => (await c.query('select count(*)::int as n from lessons')).rows[0].n);
      expect(lessons).toBeGreaterThan(40);
      const profiles = await as(null, async (c) => (await c.query('select * from profiles')).rows);
      expect(profiles).toEqual([]);
      await expect(as(null, (c) => c.query(`select complete_quiz('{"answers":[]}')`))).rejects.toThrow(/permission denied/);
      await expect(as(null, (c) => c.query(`select reset_progress()`))).rejects.toThrow(/permission denied/);
    });

    it('contact form accepts submissions but nobody can read them via the API', async () => {
      await as(null, (c) => c.query(`insert into contact_messages (name, email, message) values ('Guest', 'g@example.com', 'Hello there!')`));
      await expect(as(a, (c) => c.query('select * from contact_messages'))).rejects.toThrow(/permission denied/);
    });
  });

  describe('complete_quiz rewards', () => {
    it('awards 5 XP per correct answer and trusts the server answer key', async () => {
      const u = await createUser();
      const tisch = await vocabRow('Tisch'); const lampe = await vocabRow('Lampe');
      // The client claims "das" is correct for Lampe — the server must use the real article.
      const forged = { ...articleAnswer(lampe, 'das'), correct: 'das' };
      const r = await submit(u, { mode: 'article', answers: [articleAnswer(tisch, 'der'), forged] });
      expect(r.correct).toBe(1);
      expect(r.xp.answers).toBe(5);
      const m = (await admin.query('select correct_answer from user_mistakes where user_id = $1', [u])).rows[0];
      expect(m.correct_answer).toBe('die');
    });

    it('does not award XP twice for the same question on the same day', async () => {
      const u = await createUser();
      const v = await vocabRow('Stuhl');
      const first = await submit(u, { mode: 'article', answers: [articleAnswer(v, 'der')] });
      const second = await submit(u, { mode: 'article', answers: [articleAnswer(v, 'der')] });
      expect(first.xp.answers).toBe(5);
      expect(second.xp.answers).toBe(0);
    });

    it('caps answer XP per day', async () => {
      const u = await createUser();
      const words = (await admin.query('select id, article from vocabulary order by id limit 100')).rows;
      const r = await submit(u, { mode: 'mixed', answers: words.map((w) => articleAnswer(w, w.article)) });
      expect(r.xp.answers).toBe(400);
      expect(r.answer_cap_reached).toBe(true);
    });

    it('gives lesson XP only on first completion, and only when passed', async () => {
      const u = await createUser();
      const words = (await admin.query("select id, article from vocabulary where category = 'furniture' order by id limit 10")).rows;
      const fail = await submit(u, { mode: 'lesson', lesson_id: 'a1-u1-l1', answers: words.map((w, i) => articleAnswer(w, i < 6 ? w.article : 'xx')) });
      expect(fail.lesson_passed).toBe(false);
      expect(fail.xp.lesson).toBe(0);
      const pass = await submit(u, { mode: 'lesson', lesson_id: 'a1-u1-l1', answers: words.map((w) => articleAnswer(w, w.article)) });
      expect(pass.lesson_passed).toBe(true);
      expect(pass.xp.lesson).toBe(25);
      expect(pass.new_achievements).toContain('first_lesson');
      const again = await submit(u, { mode: 'lesson', lesson_id: 'a1-u1-l1', answers: words.map((w) => articleAnswer(w, w.article)) });
      expect(again.xp.lesson).toBe(0);
      const lp = (await admin.query('select attempts, best_score from lesson_progress where user_id = $1', [u])).rows[0];
      expect(lp.attempts).toBe(3);
      expect(Number(lp.best_score)).toBe(1);
    });

    it('awards the perfect-quiz bonus once per mode per day', async () => {
      const u = await createUser();
      const words = (await admin.query("select id, article from vocabulary where category = 'animals' order by id limit 10")).rows;
      const r1 = await submit(u, { mode: 'article', answers: words.slice(0, 5).map((w) => articleAnswer(w, w.article)) });
      const r2 = await submit(u, { mode: 'article', answers: words.slice(5, 10).map((w) => articleAnswer(w, w.article)) });
      expect(r1.xp.perfect).toBe(20);
      expect(r2.xp.perfect).toBe(0);
      expect(r1.new_achievements).toEqual(expect.arrayContaining(['first_quiz', 'first_perfect']));
    });

    it('records mistakes with frequency and resolves them after 3 correct answers', async () => {
      const u = await createUser();
      const v = await vocabRow('Mädchen');
      await submit(u, { mode: 'article', answers: [articleAnswer(v, 'die')] });
      await submit(u, { mode: 'article', answers: [articleAnswer(v, 'der')] });
      let m = (await admin.query('select * from user_mistakes where user_id = $1', [u])).rows[0];
      expect(m).toMatchObject({ frequency: 2, selected_answer: 'der', correct_answer: 'das', resolved_at: null });
      expect(m.options).toEqual(['der', 'die', 'das']);
      for (let i = 0; i < 3; i++) await submit(u, { mode: 'mistakes', answers: [articleAnswer(v, 'das')] });
      m = (await admin.query('select * from user_mistakes where user_id = $1', [u])).rows[0];
      expect(m.correct_streak).toBe(3);
      expect(m.resolved_at).not.toBeNull();
      const conf = (await admin.query("select total from grammar_mastery where user_id = $1 and category = 'confusion:das-der'", [u])).rows[0];
      expect(conf.total).toBe(1);
    });

    it('updates vocabulary mastery exactly like the TypeScript SRS', async () => {
      const u = await createUser();
      const v = await vocabRow('Fenster');
      const seq: [string, number][] = [['das', 3000], ['das', 9000], ['der', 2000], ['das', 3000]];
      let expected = NEW_SRS;
      for (const [sel, t] of seq) {
        await submit(u, { mode: 'article', answers: [articleAnswer(v, sel, t)] });
        expected = applySrs(expected, sel === 'das' ? (t < 6000 ? 5 : 4) : 1);
      }
      const m = (await admin.query('select * from vocabulary_mastery where user_id = $1 and vocab_id = $2', [u, v.id])).rows[0];
      expect({ ease: Number(m.ease), intervalDays: m.interval_days, repetitions: m.repetitions, mastery: m.mastery }).toEqual(expected);
      expect(m).toMatchObject({ correct_count: 3, incorrect_count: 1 });
    });

    it('rejects empty, oversized and invalid payloads', async () => {
      const u = await createUser();
      await expect(submit(u, { mode: 'article', answers: [] })).rejects.toThrow(/answers required/);
      await expect(submit(u, { mode: 'hack', answers: [{ key: 'x', selected: 'a', correct: 'a' }] })).rejects.toThrow(/invalid mode/);
      const many = Array.from({ length: 101 }, (_, i) => ({ key: `k${i}`, selected: 'a', correct: 'a' }));
      await expect(submit(u, { mode: 'mixed', answers: many })).rejects.toThrow(/too many/);
    });
  });

  describe('streaks and timezones', () => {
    it('increments on consecutive days and resets after a gap', async () => {
      const u = await createUser();
      const v = await vocabRow('Hund');
      let r = await submit(u, { mode: 'article', answers: [articleAnswer(v, 'der')] });
      expect(r.streak).toBe(1);
      await admin.query("update user_progress set last_active_date = (now() at time zone 'UTC')::date - 1, current_streak = 6, longest_streak = 6 where user_id = $1", [u]);
      r = await submit(u, { mode: 'article', answers: [articleAnswer(v, 'der')] });
      expect(r.streak).toBe(7);
      expect(r.new_achievements).toContain('streak_7');
      await admin.query("update user_progress set last_active_date = (now() at time zone 'UTC')::date - 3 where user_id = $1", [u]);
      r = await submit(u, { mode: 'article', answers: [articleAnswer(v, 'der')] });
      expect(r.streak).toBe(1);
      expect(r.longest_streak).toBe(7);
    });

    it('uses the user configured timezone for the activity date', async () => {
      const u = await createUser();
      await admin.query("update profiles set timezone = 'Pacific/Kiritimati' where id = $1", [u]); // UTC+14
      const v = await vocabRow('Katze');
      await submit(u, { mode: 'article', answers: [articleAnswer(v, 'die')] });
      const { rows } = await admin.query(
        "select activity_date::text, (now() at time zone 'Pacific/Kiritimati')::date::text as expected from daily_activity where user_id = $1", [u]);
      expect(rows[0].activity_date).toBe(rows[0].expected);
    });

    it('falls back to UTC for an invalid timezone', async () => {
      const u = await createUser();
      await admin.query("update profiles set timezone = 'Mars/Olympus' where id = $1", [u]);
      const v = await vocabRow('Katze');
      const r = await submit(u, { mode: 'article', answers: [articleAnswer(v, 'die')] });
      expect(r.streak).toBe(1);
    });
  });

  describe('daily challenges', () => {
    it('creates 3 challenges per day and tracks progress', async () => {
      const u = await createUser();
      const list = await as(u, async (c) => (await c.query('select * from get_daily_challenges()')).rows);
      expect(list).toHaveLength(3);
      const words = (await admin.query('select id, article from vocabulary order by id limit 25')).rows;
      await submit(u, { mode: 'mixed', answers: words.map((w) => articleAnswer(w, w.article)) });
      const after = await as(u, async (c) => (await c.query('select * from get_daily_challenges()')).rows);
      expect(after.some((c: { progress: number }) => c.progress > 0)).toBe(true);
    });
  });

  describe('reset progress', () => {
    it("erases only the caller's learning data and keeps the profile", async () => {
      const a = await createUser('Resetter'); const b = await createUser('Bystander');
      const words = (await admin.query('select id, article from vocabulary order by id limit 10')).rows;
      for (const u of [a, b]) await submit(u, { mode: 'lesson', lesson_id: 'a1-u1-l1', answers: words.map((w, i) => articleAnswer(w, i === 0 ? 'xx' : w.article)) });
      const r = await as(a, async (c) => (await c.query('select reset_progress() as r')).rows[0].r);
      expect(r.ok).toBe(true);
      const count = async (u: string) => {
        const out: Record<string, number> = {};
        for (const t of ['quiz_sessions', 'user_answers', 'user_mistakes', 'vocabulary_mastery', 'grammar_mastery', 'lesson_progress', 'user_achievements', 'xp_events', 'daily_activity', 'user_daily_challenges']) {
          out[t] = (await admin.query(`select count(*)::int as n from ${t} where user_id = $1`, [u])).rows[0].n;
        }
        return out;
      };
      const ca = await count(a);
      expect(Object.values(ca).every((n) => n === 0)).toBe(true);
      const cb = await count(b);
      expect(cb.quiz_sessions).toBe(1);
      expect(cb.user_mistakes).toBe(1);
      const pa = (await admin.query('select * from user_progress where user_id = $1', [a])).rows[0];
      expect(pa).toMatchObject({ xp_total: 0, level: 1, current_streak: 0, longest_streak: 0, last_active_date: null });
      const prof = (await admin.query('select display_name from profiles where id = $1', [a])).rows[0];
      expect(prof.display_name).toBe('Resetter');
      const pb = (await admin.query('select xp_total from user_progress where user_id = $1', [b])).rows[0];
      expect(pb.xp_total).toBeGreaterThan(0);
    });
  });

  describe('leaderboard', () => {
    it('shows only opted-in users plus yourself, with no emails', async () => {
      const shy = await createUser('Shy Person'); const proud = await createUser('Proud Person'); const me = await createUser('Me Myself');
      await admin.query("update profiles set show_on_leaderboard = true, leaderboard_name = 'ProudOne' where id = $1", [proud]);
      const v = await vocabRow('Tisch');
      for (const u of [shy, proud, me]) await submit(u, { mode: 'article', answers: [articleAnswer(v, 'der')] });
      const rows = await as(me, async (c) => (await c.query("select * from get_leaderboard('week')")).rows);
      const names = rows.map((r: { name: string }) => r.name);
      expect(names).toContain('ProudOne');
      expect(names).toContain('Me');
      expect(names).not.toContain('Shy');
      expect(JSON.stringify(rows)).not.toContain('@');
      expect(rows.find((r: { is_me: boolean }) => r.is_me)).toBeTruthy();
    });
  });
});
