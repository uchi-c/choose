const CACHE_NAME = 'kiss-pwa-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './kiss-classic.png',
  './kiss-strawberry.png',
  './kiss-studded.png',
  './kiss-extra-time.png',
  './WhatsApp_Image_2026-02-27_at_10_44_08_PM.jpeg',
  './WhatsApp_Image_2026-03-01_at_11_04_53_AM.jpeg',
  './WhatsApp_Image_2026-03-01_at_11_40_06_AM.jpeg',
  './WhatsApp_Image_2026-03-01_at_11_40_09_AM.jpeg',
  './WhatsApp_Image_2026-03-01_at_11_56_15_AM.jpeg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        return cached;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          const shouldCache = [
            'image',
            'document',
            'manifest'
          ].includes(event.request.destination);

          if (shouldCache) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
          }

          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }

          if (event.request.destination === 'image') {
            return caches.match('./kiss-classic.png');
          }

          return null;
        });
    })
  );
});
