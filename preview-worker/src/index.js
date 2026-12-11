// fareed-preview: the storefront build, served with one visible preview banner.
// Reads are proxied to the real API so the preview shows the real content and
// price steps; anything that would write is refused, so nothing done here can
// reach the live store.
const API = 'https://fareed-store-api.engsalaheldinahmed.workers.dev';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return new Response(JSON.stringify({ error: 'preview is read-only' }), {
          status: 403,
          headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
        });
      }
      const target = API + url.pathname + url.search;
      const up = env.API
        ? await env.API.fetch(new Request(target, { method: req.method, headers: { accept: 'application/json' } }))
        : await fetch(target, { headers: { accept: 'application/json' }, cf: { cacheTtl: 0 } });
      return new Response(up.body, {
        status: up.status,
        headers: {
          'content-type': up.headers.get('content-type') || 'application/json',
          'cache-control': 'no-store',
        },
      });
    }
    return env.ASSETS.fetch(req);
  },
};
