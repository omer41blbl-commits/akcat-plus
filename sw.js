/* AKÇAT PLUS: sayfa telefondaki kopyadan hemen açılır, yenisi arkada indirilir */
const KOPYA = 'akcat-sayfa';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== KOPYA) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || q.mode !== 'navigate') return;
  const url = new URL(q.url);
  if (url.origin !== location.origin) return;
  const anahtar = url.origin + url.pathname;
  const taze = (async () => {
    const y = await fetch(q.url, { cache: 'no-store', credentials: 'same-origin' });
    if (y.ok && !y.redirected) { const c = await caches.open(KOPYA); await c.put(anahtar, y.clone()); }
    return y;
  })();
  e.waitUntil(taze.catch(() => {}));
  e.respondWith((async () => (await caches.match(anahtar)) || taze)());
});
