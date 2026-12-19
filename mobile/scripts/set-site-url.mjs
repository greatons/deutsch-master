// Sets the website address the Android app opens.
// Usage: node scripts/set-site-url.mjs https://your-site.vercel.app
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const input = (process.argv[2] ?? '').trim();
let url;
try { url = new URL(input); } catch { url = null; }
if (!url || url.protocol !== 'https:' || /[\s"'<>`]/.test(input)) {
  console.error('Please give your website address starting with https://, e.g. https://deutsch-master.vercel.app');
  process.exit(1);
}
const start = `${url.origin}/dashboard`;

const cfgPath = join(root, 'capacitor.config.json');
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
cfg.server.url = start;
writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');

const offlinePath = join(root, 'www', 'offline.html');
const html = readFileSync(offlinePath, 'utf8').replace(/var START = "[^"]*";/, `var START = ${JSON.stringify(start)};`);
writeFileSync(offlinePath, html);

console.log(`The Android app will open ${start}`);
