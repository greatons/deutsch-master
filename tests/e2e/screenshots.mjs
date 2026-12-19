// Captures phone-sized screenshots of the app (as the Android app sees it), with demo progress loaded.
// Usage: node tests/e2e/screenshots.mjs  (needs a running build on :3100, /tmp/e2e/mock.json and /tmp/e2e/demo-state.json)
import puppeteer from 'puppeteer-core';
import { readFileSync, mkdirSync } from 'node:fs';

const mock = JSON.parse(readFileSync('/tmp/e2e/mock.json', 'utf8'));
const demo = readFileSync('/tmp/e2e/demo-state.json', 'utf8');
const BASE = 'http://localhost:3100';
const OUT = '/tmp/shots';
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'] });

async function newPage({ dark = false, desktop = false, fresh = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport(desktop ? { width: 1440, height: 900, deviceScaleFactor: 1 } : { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  if (!desktop) await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 DeutschMasterApp');
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }]);
  await page.evaluateOnNewDocument((state, theme, fresh) => {
    if (!fresh) localStorage.setItem('dm-progress-v1', state);
    localStorage.setItem('dm-theme', theme);
  }, demo, dark ? 'dark' : 'light', fresh);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = req.url();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info, accept-profile, content-profile, prefer, range', 'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS' };
    if (url.startsWith('http://supabase.test/') && req.method() === 'OPTIONS') return req.respond({ status: 204, headers: cors });
    if (url.startsWith('http://supabase.test/rest/v1/')) {
      const u = new URL(url);
      let rows = mock[u.pathname.replace('/rest/v1/', '')] ?? [];
      const offset = Number(u.searchParams.get('offset') ?? 0);
      const limit = u.searchParams.get('limit');
      if (limit) rows = rows.slice(offset, offset + Number(limit));
      return req.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rows) });
    }
    if (url.startsWith('http://supabase.test/')) return req.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info, accept-profile, content-profile, prefer, range', 'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS' } });
    req.continue();
  });
  return page;
}

async function shot(name, path, opts = {}, act) {
  const page = await newPage(opts);
  await page.goto(BASE + path, { waitUntil: 'networkidle0' });
  await sleep(700);
  if (act) await act(page);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('saved', name);
  await page.close();
}

const clickText = async (page, sel, re) => {
  for (const el of await page.$$(sel)) if (re.test(await el.evaluate((e) => e.innerText))) { await el.click(); return true; }
  return false;
};

await shot('01-home', '/', { fresh: true });
await shot('02-dashboard', '/dashboard');
await shot('03-dashboard-weak-areas', '/dashboard', {}, (p) => p.evaluate(() => window.scrollTo(0, 1350)));
await shot('04-learning-path', '/learn', {}, (p) => p.evaluate(() => window.scrollTo(0, 260)));
await shot('05-lesson', '/lessons/a1-u2-l3', {}, (p) => p.evaluate(() => window.scrollTo(0, 360)));
await shot('06-quiz-question', '/quiz/play?mode=definite', {}, (p) => p.waitForSelector('[aria-label="Answer options"]'));
await shot('07-quiz-feedback', '/quiz/play?mode=definite', {}, async (p) => {
  await p.waitForSelector('[aria-label="Answer options"] button');
  await (await p.$$('[aria-label="Answer options"] button'))[0].click();
  await sleep(600);
  await p.evaluate(() => window.scrollTo(0, 260));
});
await shot('08-quiz-results', '/quiz/play?mode=article', {}, async (p) => {
  await p.waitForSelector('[aria-label="Answer options"] button');
  for (let i = 0; i < 12; i++) {
    const opts = await p.$$('[aria-label="Answer options"] button');
    if (!opts.length) break;
    await opts[i % 3 === 0 ? 1 : 0].click();
    await sleep(120);
    if (!(await clickText(p, 'button', /Continue|See results/))) break;
    await sleep(250);
  }
  await sleep(800);
});
await shot('09-quiz-center', '/quiz');
await shot('10-vocabulary', '/vocabulary', {}, (p) => p.evaluate(() => window.scrollTo(0, 330)));
await shot('11-flashcard', '/vocabulary?flashcards=1', {}, async (p) => {
  await p.waitForSelector('button[aria-label="Show answer"]');
  await p.click('button[aria-label="Show answer"]');
  await sleep(300);
});
await shot('12-grammar', '/grammar#akkusativ', {}, (p) => p.evaluate(() => document.getElementById('akkusativ').scrollIntoView()));
await shot('13-progress', '/progress');
await shot('14-streak-calendar', '/progress', {}, (p) => p.evaluate(() => window.scrollTo(0, 1060)));
await shot('15-mistakes', '/mistakes');
await shot('16-daily-challenge', '/daily');
await shot('17-achievements', '/achievements');
await shot('18-settings', '/settings');
await shot('19-dashboard-dark', '/dashboard', { dark: true });
await shot('20-menu', '/dashboard', {}, async (p) => { await p.$eval('button[aria-controls="more-sheet"]', (b) => b.click()); await sleep(300); });
// The Android app's own "no internet" screen
{
  const page = await newPage();
  await page.goto('file:///home/claude/deutsch-master/mobile/www/offline.html');
  await sleep(300);
  await page.screenshot({ path: `${OUT}/21-no-internet.png` });
  console.log('saved 21-no-internet');
  await page.close();
}
await shot('22-desktop-dashboard', '/dashboard', { desktop: true });
await shot('23-desktop-home', '/', { desktop: true, fresh: true });
await browser.close();
