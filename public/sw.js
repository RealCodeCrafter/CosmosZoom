// Cache the public app shell and its matching build assets together.
const prefix = 'cosmoszoom-';
const build = new URL(self.location.href).searchParams.get('v');
const cacheName = prefix + build;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const manifest = await fetch('/offline-assets.json', { cache: 'no-store' });
    if (!manifest.ok) throw new Error('Offline asset list unavailable');
    const assets = await manifest.json();
    if (!build || assets.build !== build) throw new Error('Offline build changed');
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.urls.map(path => new Request(path, { cache: 'reload', credentials: 'omit' })));
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate' && url.pathname === '/' &&
      [...url.searchParams.keys()].every(key => key === 'object')) {
    event.respondWith(fetch(req).catch(async () =>
      (await (await caches.open(cacheName)).match('/')) || Response.error()));
  } else if (url.pathname.startsWith('/assets/') || ['/cosmos-icon.svg', '/manifest.webmanifest'].includes(url.pathname)) {
    event.respondWith((async () => (await (await caches.open(cacheName)).match(req)) || fetch(req))());
  }
});
