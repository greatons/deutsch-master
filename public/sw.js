/*
 * Deutsch Master service worker — ONLINE ONLY.
 * It never caches anything. It exists so the app can be installed on Android, and so that a
 * navigation without internet shows a clear "Internet connection required" page instead of
 * the browser's error page. The offline page is generated in memory, not stored.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Remove any caches an older version might have created.
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

const OFFLINE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Internet connection required</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#fafbf9;color:#111816}
.c{max-width:22rem;padding:2rem;text-align:center;background:#fff;border:1px solid #e4e8e2;border-radius:1.25rem;box-shadow:0 4px 16px -4px rgba(16,24,40,.08)}
h1{font-size:1.25rem;margin:.5rem 0}p{color:#5c6863;line-height:1.5}button{margin-top:1rem;width:100%;padding:.8rem;border:0;border-radius:.8rem;background:#039855;color:#fff;font-weight:600;font-size:1rem}
@media(prefers-color-scheme:dark){body{background:#0c1110;color:#ecf1ee}.c{background:#151c1a;border-color:#2c3733}p{color:#98a6a0}}</style></head>
<body><div class="c"><div style="font-size:2.5rem">📶</div><h1>Internet connection required.</h1><p>Please reconnect to continue learning.</p><button onclick="location.reload()">Try again</button></div></body></html>`;

self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return; // let the network handle everything else
  event.respondWith(
    fetch(event.request).catch(() => new Response(OFFLINE_HTML, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })),
  );
});
