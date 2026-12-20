// coachi service worker: keeps the app on the phone so it works offline.
// Stale-while-revalidate: answer from the phone's copy at once, fetch a fresh copy in the background
// and tell the page when index.html changed (it shows "ny version finns" and is new on the next start).
'use strict';
const CACHE = 'coachi-v1';
const FILES = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  // cache: 'reload' = straight from the server, not from the browser's own HTTP cache
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const old = await cache.match(key, { ignoreSearch: true });
    // read the old page now: once it is handed to the browser it can't be copied any more
    const oldText = old && req.mode === 'navigate' ? old.clone().text() : null;
    const fresh = fetch(req).then(async res => {
      if (res.ok) {
        await cache.put(key, res.clone());
        if (oldText && (await oldText) !== (await res.clone().text())) notify();
      }
      return res;
    }).catch(() => old);
    if (old) { e.waitUntil(fresh); return old; }
    return fresh;
  }));
});
async function notify() {
  for (const c of await self.clients.matchAll()) c.postMessage('updated');
}
