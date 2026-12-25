/* AKÇAT PLUS: oyunu telefonda saklar, sonraki girişler hızlı açılır.
   Sayfa saklanan kopyadan açılır, yeni sürüm arkada iner ve bir sonraki girişte görünür. */
const DEPO = 'akcat-v1';
const FIREBASE = 'https://www.gstatic.com/firebasejs/';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const istek = e.request;
  if (istek.method !== 'GET') return;
  const adres = new URL(istek.url);
  const kok = new URL(self.registration.scope);

  /* oyun sayfası: önce saklanan kopya, arkada güncelle */
  if (istek.mode === 'navigate' && adres.origin === kok.origin &&
      (adres.pathname === kok.pathname || adres.pathname === kok.pathname + 'index.html')) {
    const depo = caches.open(DEPO);
    const yeni = depo.then(async d => {
      const c = await fetch(kok.href, { cache: 'no-cache' });
      if (c.ok) await d.put(kok.href, c.clone());
      return c;
    });
    e.waitUntil(yeni.catch(() => {}));
    e.respondWith(depo.then(d => d.match(kok.href)).then(eski => eski || yeni));
    return;
  }

  /* Firebase dosyaları sürüm numaralıdır, hiç değişmez: bir kez indir */
  if (istek.url.startsWith(FIREBASE)) {
    e.respondWith(caches.open(DEPO).then(async d => {
      const eski = await d.match(istek.url);
      if (eski) return eski;
      try {
        const c = await fetch(istek.url, { mode: 'cors' });
        if (c.ok) await d.put(istek.url, c.clone());
        return c;
      } catch (hata) { return fetch(istek); }
    }));
  }
  /* diğer her şey (oyun verisi, giriş) doğrudan internetten */
});
