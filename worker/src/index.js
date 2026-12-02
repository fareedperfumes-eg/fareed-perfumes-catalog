// fareed-store-api — Stage 3 backend worker (see docs/API.md)
// Bindings: HYPERDRIVE (Hyperdrive -> Neon project fareed-store)
// Secrets:  none in code. Neon credentials live in the Hyperdrive config.

import postgres from 'postgres';

const CORS = {
  'Access-Control-Allow-Origin': 'https://fareedperfumes-eg.github.io',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    try {
      if (url.pathname === '/api/health') {
        return json({ ok: true, ts: Date.now() });
      }

      if (url.pathname === '/api/catalog' && request.method === 'GET') {
        const sql = postgres(env.HYPERDRIVE.connectionString, { max: 1, fetch_types: false });
        try {
          const products = await sql`
            SELECT p.id, p.slug, p.name_ar, p.name_en, p.inspired_by, p.gender,
                   p.family, p.notes_ar, p.image,
                   json_agg(json_build_object(
                     'size_ml', pp.size_ml, 'tier', pp.tier, 'price_egp', pp.price_egp
                   ) ORDER BY pp.size_ml, pp.tier) AS prices
            FROM products p
            LEFT JOIN product_prices pp ON pp.product_id = p.id
            WHERE p.active = true
            GROUP BY p.id
            ORDER BY p.slug`;
          return json({ updated: new Date().toISOString(), count: products.length, products });
        } finally {
          await sql.end({ timeout: 5 });
        }
      }

      return json({ error: 'not_found' }, 404);
    } catch (err) {
      return json({ error: 'internal', detail: String(err && err.message || err) }, 500);
    }
  },
};
