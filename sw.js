const CACHE = 'palestra-v93';
const ACACHE = 'palestra-anim'; // animazioni 120 fps: le gestisce la pagina, restano fra un aggiornamento e l'altro
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './medaglie/m0.webp', './medaglie/m1.webp', './medaglie/m2.webp', './medaglie/m3.webp', './medaglie/m4.webp', './medaglie/m5.webp', './medaglie/c0.webp', './medaglie/c1.webp', './medaglie/c2.webp', './medaglie/c3.webp', './medaglie/c4.webp', './medaglie/c5.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== ACACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache subito, poi aggiorna in background (funziona anche senza rete)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).pathname.includes('/anim/')) return; // niente copia nella cache dell'app
  // richiesta di aggiornamento dall'app: va in rete e sostituisce la copia salvata
  if (e.request.cache === 'reload' && e.request.mode !== 'navigate') {
    e.respondWith(fetch(e.request).then(async res => {
      if (res.ok) await (await caches.open(CACHE)).put(e.request, res.clone());
      return res;
    }));
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(e.request.url, { cache: 'no-cache' }).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
