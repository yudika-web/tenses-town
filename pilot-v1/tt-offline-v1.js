// Scoped beside the versioned HTML on HTTPS hosting.
const cacheName = 'tense-town-student-v1-20261206';
const appUrl = new URL('Tense_Town_Student_Progress_v1.html', self.registration.scope).href;
self.addEventListener('install', event => event.waitUntil(caches.open(cacheName).then(cache => cache.add(appUrl))));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (name.startsWith('tense-town-student-v1-') && name !== cacheName) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate' || url.href.split('?')[0] !== appUrl) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(appUrl,response.clone());
      return response;
    } catch (error) {
      return (await cache.match(appUrl)) || Response.error();
    }
  })());
});
