const CACHE_VERSION = 'gym-companion-v30';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/icons/maskable-icon.svg',
  '/icons/apple-touch-icon.svg',
  '/assets/exercises/real-male/biceps-curl-start.webp',
  '/assets/exercises/real-male/biceps-curl-finish.webp',
  '/assets/exercises/real-male/cable-crunch-start.webp',
  '/assets/exercises/real-male/cable-crunch-finish.webp',
  '/assets/exercises/real-male/calf-raise-start.webp',
  '/assets/exercises/real-male/calf-raise-finish.webp',
  '/assets/exercises/real-male/chest-press-start.webp',
  '/assets/exercises/real-male/chest-press-finish.webp',
  '/assets/exercises/real-male/lat-pulldown-start.webp',
  '/assets/exercises/real-male/lat-pulldown-finish.webp',
  '/assets/exercises/real-male/leg-curl-start.webp',
  '/assets/exercises/real-male/leg-curl-finish.webp',
  '/assets/exercises/real-male/leg-extension-start.webp',
  '/assets/exercises/real-male/leg-extension-finish.webp',
  '/assets/exercises/real-male/leg-press-start.webp',
  '/assets/exercises/real-male/leg-press-finish.webp',
  '/assets/exercises/real-male/pec-deck-start.webp',
  '/assets/exercises/real-male/pec-deck-finish.webp',
  '/assets/exercises/real-male/seated-cable-row-start.webp',
  '/assets/exercises/real-male/seated-cable-row-finish.webp',
  '/assets/exercises/real-male/shoulder-press-start.webp',
  '/assets/exercises/real-male/shoulder-press-finish.webp',
  '/assets/exercises/real-male/triceps-pushdown-start.webp',
  '/assets/exercises/real-male/triceps-pushdown-finish.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('gym-companion-') || key.startsWith('mygymcompanion-'))
            .filter((key) => key !== STATIC_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const request = event.request;
  const url = new URL(request.url);

  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(networkFirstHtml(request));
    return;
  }

  if (url.origin === self.location.origin && isHashedStaticAsset(url)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (url.origin === self.location.origin && isStaticAsset(request)) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
});

async function networkFirstHtml(request) {
  try {
    const response = await fetch(request, { cache: 'no-store' });
    if (response.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      await cache.put('/index.html', response.clone());
    }
    return response;
  } catch {
    return (await caches.match('/index.html')) || caches.match('/');
  }
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cached = await caches.match(request);
  const update = fetch(request)
    .then((response) => {
      if (response.ok) {
        caches.open(cacheName).then((cache) => cache.put(request, response.clone()));
      }
      return response;
    })
    .catch(() => cached);

  return cached || update;
}

function isHashedStaticAsset(url) {
  return url.pathname.startsWith('/assets/') && /-[A-Za-z0-9_-]{8,}\.(js|css|png|jpg|jpeg|webp|svg)$/.test(url.pathname);
}

function isStaticAsset(request) {
  return ['style', 'script', 'image', 'font', 'manifest'].includes(request.destination);
}
