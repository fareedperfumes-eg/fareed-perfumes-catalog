/* Fareed Perfumes storefront service worker.
   Caches the public shop only: shell, catalogue, images, pages.
   NEVER caches cost/supplier inputs (oil-prices.json, supplier-additions.json,
   catalog-prices.json, price-suspects.json) or anything under /api/ — those go
   straight to the network every time. The cache name is versioned so a change
   here drops any older cache that might have stored them. */
const V = 'fp-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './catalog.json', './assets/data/feed-catalog.json'];
const DENY = ['oil-prices.json', 'supplier-additions.json', 'catalog-prices.json', 'price-suspects.json', '/api/'];
const denied = (u) => DENY.some((d) => u.indexOf(d) !== -1);
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = await caches.open(V);
    for (const k of await caches.keys()) {
      if (k !== V) { await caches.delete(k); continue; }
      for (const req of await keep.keys()) { if (denied(req.url)) await keep.delete(req); }
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;      // worker/api calls go to the network
  if (denied(url.pathname)) return;                // cost inputs: never cached, never intercepted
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
