const CACHE_NAME = 'mygymcompanion-v7';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/icons/maskable-icon.svg',
  '/icons/apple-touch-icon.svg',
  '/assets/muscles-front-back.svg',
  '/assets/machines/lat-pulldown.jpg',
  '/assets/machines/seated-cable-row.jpg',
  '/assets/machines/chest-press.jpg',
  '/assets/machines/pec-deck.png',
  '/assets/machines/shoulder-press.jpg',
  '/assets/machines/biceps-curl.jpg',
  '/assets/machines/triceps-pushdown.jpg',
  '/assets/machines/leg-press.jpg',
  '/assets/machines/leg-extension.jpg',
  '/assets/machines/leg-curl.jpg',
  '/assets/machines/calf-raise.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request)
        .then((response) => {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
          return response;
        })
        .catch(() => caches.match('/index.html'));
    })
  );
});
