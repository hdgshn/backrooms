// Cache-first service worker. Bump CACHE_VERSION on every deploy.
const CACHE_VERSION = 'backrooms-v10';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './wall2.jpg', './wall2-n.jpg', './tex-floor.jpg', './tex-floor-n.jpg', './tex-ceil.jpg',
  './amb.ogg', './steps.ogg', './voices.ogg',
  './stalker.glb', './lurker.glb', './bottle-water.glb', './tex-paper.jpg', './amiri-arabic.woff2',
  './entity-humanoid.glb', './body.glb', './torch.glb',
  './prop-stackable-school-chair.glb', './prop-houseplant-set.glb', './prop-cardboard-box-stack.glb',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(PRECACHE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
