const CACHE = 'mood-v66';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-star-192.png', './icon-star-512.png', './icon-star-180.png', './lottie.min.js', './fonts/manrope-latin-wght-normal.woff2', './fonts/fraunces-latin-full-normal.woff2', ...[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].map((i) => './avatars/star/' + i + '.json')];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // météo : toujours en ligne
  // Réseau d'abord, sans cache HTTP, pour avoir la dernière version ; cache seulement hors ligne
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
