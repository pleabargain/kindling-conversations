// Offline copy of the app. The network comes first, so a new release never mixes with old files.
// Other projects share this origin on GitHub Pages: only touch caches with our own prefix.
const PREFIX = 'kindling-blood-';
const CACHE = `${PREFIX}v2`;
const SHELL = [
  './', 'app.js', 'engine.js', 'kindling.wasm', 'styles.css', 'fonts.css', 'manifest.webmanifest', 'icon.svg', 'icon-192.png',
  'fonts/fraunces-latin-full-normal.woff2', 'fonts/fraunces-latin-full-italic.woff2', 'fonts/manrope-latin-wght-normal.woff2',
  'fonts/atkinson-hyperlegible-latin-400-normal.woff2', 'fonts/atkinson-hyperlegible-latin-700-normal.woff2',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put(request, response.clone()));
      return response;
    } catch (error) {
      const cached = await cache.match(request, { ignoreSearch: true })
        ?? (request.mode === 'navigate' ? await cache.match('./') : undefined);
      if (cached) return cached;
      throw error;
    }
  })());
});
