/* Fareed Perfumes storefront service worker.
   Offline: the shop shell, the catalogue, the calculator picker lists.
   Strategy: network-first for pages (so a publish is never hidden behind the
   cache), stale-while-revalidate for static assets. A new deploy changes the
   stamped asset URLs, so the cache never pins an old file. */
const V = 'fp-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './catalog.json',
  './assets/data/feed-catalog.json', './assets/data/oil-prices.json', './assets/data/supplier-additions.json'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            // worker/api calls go to the network
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => { const cp = r.clone(); caches.open(V).then((c) => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then((m) => m || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((r) => { if (r && r.ok) { const cp = r.clone(); caches.open(V).then((c) => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
