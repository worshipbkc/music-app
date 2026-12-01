const SHELL_CACHE = 'selah-shell-v8';
const RUNTIME_CACHE = 'selah-runtime-v1';
const SHELL_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './config.js',
  './firebase-service.js',
  './manifest.json',
  './selah-music.jpg',
];
const RUNTIME_HOSTS = new Set([
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'images.unsplash.com',
  'lh3.googleusercontent.com',
  'res.cloudinary.com',
  'www.gstatic.com',
]);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(cache => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('selah-') && ![SHELL_CACHE, RUNTIME_CACHE].includes(key))
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') {
      event.respondWith(
        fetch(request)
          .then(async response => {
            if (response.ok) {
              const cache = await caches.open(SHELL_CACHE);
              await cache.put('./index.html', response.clone());
            }
            return response;
          })
          .catch(async error => {
            const cached = await caches.match(request) || await caches.match('./index.html');
            if (cached) return cached;
            throw error;
          }),
      );
      return;
    }

    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(SHELL_CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    })());
    return;
  }

  if (!RUNTIME_HOSTS.has(url.hostname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(RUNTIME_CACHE);
    const cacheable = url.hostname !== 'res.cloudinary.com' || /\/image\/upload\//.test(url.pathname);
    const cached = cacheable ? await cache.match(request) : null;
    if (cached) return cached;
    const response = await fetch(request);
    if (cacheable && (response.ok || response.type === 'opaque')) await cache.put(request, response.clone());
    return response;
  })());
});
