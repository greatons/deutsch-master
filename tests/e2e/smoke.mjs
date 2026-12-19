// Browser checks against the production build. Supabase REST responses are served from the seed content.
import puppeteer from 'puppeteer-core';
import { readFileSync, mkdirSync } from 'node:fs';

const mock = JSON.parse(readFileSync('/tmp/e2e/mock.json', 'utf8'));
const BASE = 'http://localhost:3100';
mkdirSync('/tmp/e2e/shots', { recursive: true });
const results = [];
const log = (ok, msg) => { results.push({ ok, msg }); console.log(ok ? 'PASS' : 'FAIL', msg); };

function restResponse(url) {
  const u = new URL(url);
  const table = u.pathname.replace('/rest/v1/', '');
  let rows = mock[table] ?? [];
  const offset = Number(u.searchParams.get('offset') ?? 0);
  const limit = u.searchParams.get('limit');
  if (limit) rows = rows.slice(offset, offset + Number(limit));
  return rows;
}

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu'] });

async function newPage(viewport) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/supabase\.test|Failed to load resource|adsbygoogle/.test(m.text())) errors.push(m.text()); });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = req.url();
    if (url.startsWith('http://supabase.test/rest/v1/')) {
      if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info, accept-profile, content-profile, prefer, range', 'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS', 'access-control-allow-methods': '*' } });
      return req.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(restResponse(url)) });
    }
    if (url.startsWith('http://supabase.test/')) return req.respond({ status: 401, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"msg":"no session"}' });
    req.continue();
  });
  return { page, errors };
}

const desktop = { width: 1366, height: 900 };
const mobile = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

async function visit(path, viewport, name, check) {
  const { page, errors } = await newPage(viewport);
  const res = await page.goto(BASE + path, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 400));
  if (check) await check(page);
  if (viewport.width < 500) {
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    log(sw <= viewport.width, `${path} [${viewport.width}px] no horizontal scroll (scrollWidth ${sw})`);
  }
  await page.screenshot({ path: `/tmp/e2e/shots/${name}.png`, fullPage: false });
  log(res.status() < 400, `${path} [${viewport.width}px] HTTP ${res.status()}`);
  log(errors.length === 0, `${path} [${viewport.width}px] no JS errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
  await page.close();
}

const text = (page) => page.evaluate(() => document.body.innerText);

// Public pages
await visit('/', desktop, 'landing-desktop', async (p) => log((await text(p)).includes('Finally Understand'), 'landing hero title present'));
await visit('/', mobile, 'landing-mobile');
await visit('/grammar', desktop, 'grammar', async (p) => {
  const t = await text(p);
  log(t.includes('Ich sehe den Hund.') && t.includes('Why does der change to den?'), 'grammar page has Akkusativ example and explanation');
});
await visit('/gender', mobile, 'gender-mobile');
await visit('/login', desktop, 'login-redirect', async (p) => log(p.url().endsWith('/dashboard'), `old /login link opens the dashboard (${p.url()})`));

// No sign-in: the dashboard opens directly and starts empty
await visit('/dashboard', desktop, 'dashboard-empty', async (p) => {
  await p.waitForFunction(() => document.body.innerText.includes('Your statistics start here'), { timeout: 8000 });
  log(!(await text(p)).includes('Sign in'), 'dashboard needs no sign-in');
});

// Data pages (guest)
await visit('/learn', desktop, 'learn-desktop', async (p) => {
  await p.waitForFunction(() => document.body.innerText.includes('German Articles and Gender'), { timeout: 8000 });
  const locked = await p.$$eval('[aria-label$="— locked"]', (els) => els.length);
  log(locked > 30, `learning path shows locked lessons for guests (${locked})`);
});
await visit('/learn', mobile, 'learn-mobile');
await visit('/vocabulary', desktop, 'vocabulary', async (p) => {
  await p.waitForFunction(() => /1,043 German nouns/.test(document.body.innerText), { timeout: 8000 });
  await p.type('input[placeholder^="Search"]', 'Tisch');
  await new Promise((r) => setTimeout(r, 300));
  log((await text(p)).includes('der Tisch') || (await text(p)).includes('Tisch'), 'vocabulary search finds Tisch');
});
await visit('/quiz', mobile, 'quiz-center-mobile');

// Lesson + quiz flow as a guest
{
  const { page, errors } = await newPage(desktop);
  await page.goto(BASE + '/lessons/a1-u3-l1', { waitUntil: 'networkidle0' });
  log((await text(page)).includes('is locked'), 'later lessons are locked for a new learner');
  await page.goto(BASE + '/lessons/a1-u1-l1', { waitUntil: 'networkidle0' });
  const t = await text(page);
  log(t.includes('Der, die, das') && t.includes('The three genders'), 'lesson 1 content renders');
  await page.screenshot({ path: '/tmp/e2e/shots/lesson.png' });
  const start = await page.$$('button');
  let clicked = false;
  for (const b of start) { if ((await b.evaluate((e) => e.innerText)).includes('Start practice')) { await b.click(); clicked = true; break; } }
  log(clicked, 'start practice button found');
  await page.waitForSelector('[role="group"][aria-label="Answer options"]', { timeout: 8000 });
  let answered = 0;
  for (let i = 0; i < 20; i++) {
    const opts = await page.$$('[aria-label="Answer options"] button');
    if (!opts.length) break;
    await opts[0].click();
    answered++;
    if (i === 0) await page.screenshot({ path: '/tmp/e2e/shots/quiz-feedback.png' });
    await new Promise((r) => setTimeout(r, 150));
    const btns = await page.$$('button');
    let cont = null;
    for (const b of btns) { const tx = await b.evaluate((e) => e.innerText); if (/Continue|See results/.test(tx)) cont = b; }
    if (!cont) break;
    await cont.click();
    await new Promise((r) => setTimeout(r, 300));
  }
  await new Promise((r) => setTimeout(r, 500));
  const done = await text(page);
  log(answered >= 4 && /of \d+ correct/.test(done), `lesson quiz completed (${answered} answers) and results shown`);
  log(/XP earned/.test(done) && !done.includes('Sign in'), 'results show XP earned, no sign-in prompt');
  // Progress is saved on the device and survives a reload
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('dm-progress-v1') || 'null'));
  log(saved && saved.counters.quizzes === 1 && saved.sessions.length === 1, `progress saved on the device (quizzes: ${saved?.counters?.quizzes})`);
  await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.body.innerText.includes('Quizzes completed'), { timeout: 8000 });
  const dash = await text(page);
  log(/Quizzes completed\s*1/.test(dash), 'dashboard shows the saved quiz after reload');
  await page.screenshot({ path: '/tmp/e2e/shots/dashboard-after-quiz.png', fullPage: true });
  // Reset progress from Settings
  await page.goto(BASE + '/settings', { waitUntil: 'networkidle0' });
  log((await text(page)).includes('on this device only'), 'settings explains progress is saved on this device');
  for (const b of await page.$$('button')) { if ((await b.evaluate((e) => e.innerText)).includes('Reset progress')) { await b.click(); break; } }
  await page.type('#confirm-reset', 'RESET');
  for (const b of await page.$$('dialog button')) { if ((await b.evaluate((e) => e.innerText)).includes('Erase my progress')) { await b.click(); break; } }
  await new Promise((r) => setTimeout(r, 500));
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('dm-progress-v1') || 'null'));
  log(after && after.progress.xpTotal === 0 && after.sessions.length === 0, 'reset progress clears the saved data');
  await page.screenshot({ path: '/tmp/e2e/shots/quiz-results.png', fullPage: true });
  log(errors.length === 0, `quiz flow no JS errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
  await page.close();
}

// Mobile quiz + timed mode render
await visit('/quiz/play?mode=article', mobile, 'quiz-mobile', async (p) => {
  await p.waitForSelector('[aria-label="Answer options"]', { timeout: 8000 });
  const n = await p.$$eval('[aria-label="Answer options"] button', (b) => b.map((x) => x.innerText.replace(/\d/g, '').trim()));
  log(JSON.stringify([...n].sort()) === JSON.stringify(['das', 'der', 'die']), `article quiz offers der/die/das (${n.join(',')})`);
});

// Dark mode
{
  const { page } = await newPage(desktop);
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await page.goto(BASE + '/grammar', { waitUntil: 'networkidle0' });
  const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  log(dark, 'dark mode follows system preference');
  await page.screenshot({ path: '/tmp/e2e/shots/grammar-dark.png' });
  await page.close();
}

// Offline overlay
{
  const { page } = await newPage(mobile);
  await page.goto(BASE + '/learn', { waitUntil: 'networkidle0' });
  await page.setOfflineMode(true);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await new Promise((r) => setTimeout(r, 300));
  log((await text(page)).includes('Internet connection required'), 'offline message appears when connection drops');
  await page.screenshot({ path: '/tmp/e2e/shots/offline-mobile.png' });
  await page.close();
}

// Mobile "More" navigation sheet
{
  const { page } = await newPage(mobile);
  await page.goto(BASE + '/learn', { waitUntil: 'networkidle0' });
  await page.$eval('button[aria-controls="more-sheet"]', (b) => b.click());
  await new Promise((r) => setTimeout(r, 200));
  log((await text(page)).includes('Grammar Reference'), 'mobile More menu opens with all pages');
  await page.screenshot({ path: '/tmp/e2e/shots/mobile-more.png' });
  await page.close();
}

// Inside the Android app (custom user agent) pages still work
{
  const { page, errors } = await newPage(mobile);
  await page.setUserAgent('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36 DeutschMasterApp');
  await page.goto(BASE + '/vocabulary', { waitUntil: 'networkidle0' });
  log(errors.length === 0 && (await text(page)).includes('German nouns'), 'pages work inside the Android app');
  await page.close();
}

// SEO endpoints
for (const p of ['/robots.txt', '/sitemap.xml', '/manifest.webmanifest', '/ads.txt', '/sw.js']) {
  const r = await fetch(BASE + p);
  log(r.ok, `${p} served (${r.status}, ${r.headers.get('content-type')})`);
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
