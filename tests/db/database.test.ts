/**
 * Integration tests against a real PostgreSQL database that emulates Supabase
 * (roles anon/authenticated, auth.uid(), RLS). Run with: npm run test:db
 *
 * Since learning progress is stored on the device, the database only serves public
 * lesson content and accepts contact messages.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';

const DB = process.env.TEST_DB;
const describeDb = DB ? describe : describe.skip;

let admin: pg.Client;
const cfg = () => ({
  host: process.env.PGHOST ?? 'localhost', user: process.env.PGUSER ?? 'postgres',
  password: process.env.PGPASSWORD ?? 'postgres', database: DB,
});

/** Runs queries as the public API role (anon), like the app does. */
async function asAnon<T>(fn: (c: pg.Client) => Promise<T>): Promise<T> {
  const c = new pg.Client(cfg());
  await c.connect();
  try {
    await c.query('begin');
    await c.query('set local role anon');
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

describeDb('database (Supabase emulation, content only)', () => {
  beforeAll(async () => { admin = new pg.Client(cfg()); await admin.connect(); });
  afterAll(async () => { await admin?.end(); });

  it('serves all lesson content to the public', async () => {
    const counts = await asAnon(async (c) => (await c.query(`select
      (select count(*)::int from vocabulary) as vocab, (select count(*)::int from units) as units,
      (select count(*)::int from lessons) as lessons, (select count(*)::int from questions) as questions,
      (select count(*)::int from achievements) as achievements, (select count(*)::int from levels) as levels`)).rows[0]);
    expect(counts.vocab).toBeGreaterThanOrEqual(1000);
    expect(counts).toMatchObject({ units: 10, lessons: 51, achievements: 12, levels: 10 });
    expect(counts.questions).toBeGreaterThan(100);
  });

  it('pages through vocabulary in id order', async () => {
    const rows = await asAnon(async (c) => (await c.query('select id, word, article from vocabulary order by id limit 3')).rows);
    expect(rows[0]).toMatchObject({ word: 'Familie', article: 'die' });
  });

  it('does not let the public change content', async () => {
    await expect(asAnon((c) => c.query(`update vocabulary set article = 'das' where word = 'Tisch'`))).rejects.toThrow(/permission denied/);
    await expect(asAnon((c) => c.query(`delete from lessons`))).rejects.toThrow(/permission denied/);
    await expect(asAnon((c) => c.query(`insert into units (id, level, position, title, description) values ('x','A1',99,'x','x')`))).rejects.toThrow(/permission denied/);
  });

  it('accepts contact messages but nobody can read them through the API', async () => {
    await asAnon((c) => c.query(`insert into contact_messages (name, email, message) values ('Guest', 'g@example.com', 'Hello there!')`));
    await expect(asAnon((c) => c.query('select * from contact_messages'))).rejects.toThrow(/permission denied/);
    const n = (await admin.query('select count(*)::int as n from contact_messages')).rows[0].n;
    expect(n).toBeGreaterThan(0);
  });

  it('rejects contact messages that claim a user id or are invalid', async () => {
    await expect(asAnon((c) => c.query(`insert into contact_messages (name, email, message, user_id) values ('a','a@b.c','hello!', gen_random_uuid())`))).rejects.toThrow();
    await expect(asAnon((c) => c.query(`insert into contact_messages (name, email, message) values ('a','not-an-email','hello!')`))).rejects.toThrow();
  });

  it('has no account or progress tables or functions left', async () => {
    const tables = (await admin.query(`select table_name from information_schema.tables where table_schema = 'public' order by 1`)).rows.map((r) => r.table_name);
    expect(tables).toEqual(['achievements', 'contact_messages', 'daily_challenges', 'lessons', 'levels', 'questions', 'units', 'vocabulary']);
    const fns = (await admin.query(`select proname from pg_proc p where pronamespace = 'public'::regnamespace
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')`)).rows;
    expect(fns).toEqual([]);
    const trig = (await admin.query(`select count(*)::int as n from pg_trigger where tgname = 'on_auth_user_created'`)).rows[0].n;
    expect(trig).toBe(0);
  });

  it('every table has row level security enabled', async () => {
    const off = (await admin.query(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`)).rows;
    expect(off).toEqual([]);
  });
});
