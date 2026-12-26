const CACHE = 'palestra-v138';
const ACACHE = 'palestra-anim'; // animazioni 120 fps: le gestisce la pagina, restano fra un aggiornamento e l'altro
const FILES = ['./', './index.html', './manifest.json', './logo.png', './logo-nome.png', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './medaglie/mw.webp', './medaglie/cw.webp', './medaglie/rw.webp', './medaglie/fw.webp', './medaglie/pw.webp', './medaglie/sw.webp', './medaglie/m0.webp', './medaglie/m1.webp', './medaglie/m2.webp', './medaglie/m3.webp', './medaglie/m4.webp', './medaglie/m5.webp', './medaglie/c0.webp', './medaglie/c1.webp', './medaglie/c2.webp', './medaglie/c3.webp', './medaglie/c4.webp', './medaglie/c5.webp', './medaglie/r0.webp', './medaglie/r1.webp', './medaglie/r2.webp', './medaglie/r3.webp', './medaglie/r4.webp', './medaglie/r5.webp', './medaglie/f0.webp', './medaglie/f1.webp', './medaglie/f2.webp', './medaglie/f3.webp', './medaglie/f4.webp', './medaglie/f5.webp', './medaglie/p0.webp', './medaglie/p1.webp', './medaglie/p2.webp', './medaglie/p3.webp', './medaglie/p4.webp', './medaglie/p5.webp', './medaglie/s0.webp', './medaglie/s1.webp', './medaglie/s2.webp', './medaglie/s3.webp', './medaglie/s4.webp', './medaglie/s5.webp', './medaglie/tw.webp', './medaglie/t0.webp', './medaglie/t1.webp', './medaglie/t2.webp', './medaglie/t3.webp', './medaglie/t4.webp', './medaglie/t5.webp', './medaglie/bw.webp', './medaglie/b0.webp', './medaglie/b1.webp', './medaglie/b2.webp', './medaglie/b3.webp', './medaglie/b4.webp', './medaglie/b5.webp', './medaglie/vw.webp', './medaglie/v0.webp', './medaglie/v1.webp', './medaglie/v2.webp', './medaglie/v3.webp', './medaglie/v4.webp', './medaglie/v5.webp', './medaglie/ew.webp', './medaglie/e0.webp', './medaglie/e1.webp', './medaglie/e2.webp', './medaglie/e3.webp', './medaglie/e4.webp', './medaglie/e5.webp', './medaglie/gw.webp', './medaglie/g0.webp', './medaglie/g1.webp', './medaglie/g2.webp', './medaglie/g3.webp', './medaglie/g4.webp', './medaglie/g5.webp'];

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
