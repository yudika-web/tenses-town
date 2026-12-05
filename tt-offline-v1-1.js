// The root and index.html share one offline copy. The pilot and classic pages keep their own scope.
const cacheName = 'tense-town-root-v1-1';
const appUrl = new URL('./',self.registration.scope).href;
const indexUrl = new URL('index.html',appUrl).href;
self.addEventListener('install', event => event.waitUntil((async () => {
 const cache=await caches.open(cacheName);
 await cache.add(new Request(appUrl,{cache:'reload'}));
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
 for(const name of await caches.keys()) {
  if(name.startsWith('tense-town-root-') && name!==cacheName)await caches.delete(name);
 }
 await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
 const url=new URL(event.request.url);
 url.search='';
 url.hash='';
 if(event.request.method!=='GET'||event.request.mode!=='navigate'||![appUrl,indexUrl].includes(url.href))return;
 event.respondWith((async () => {
  const cache=await caches.open(cacheName);
  try {
   const response=await fetch(event.request);
   if(response.ok)await cache.put(appUrl,response.clone());
   return response;
  } catch(error) {
   return (await cache.match(appUrl))||Response.error();
  }
 })());
});
