#!/usr/bin/env node
// scripts/verify-rls.mjs — live RLS verification against the Supabase project (run at M2 go-live).
// Uses ONLY the publishable anon key. Exits 1 on any policy violation.
// Env: SUPABASE_URL, SUPABASE_ANON_KEY
const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const key = process.env.SUPABASE_ANON_KEY || '';
if (!url || !key) { console.error('set SUPABASE_URL and SUPABASE_ANON_KEY'); process.exit(2); }
let fails = 0;
const ok = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) fails++; };
const get = async (p) => fetch(url + '/rest/v1/' + p, { headers: { apikey: key, Authorization: 'Bearer ' + key } });
const post = async (p, body) => fetch(url + '/rest/v1/' + p, { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

const prods = await get('products?select=slug&limit=3');
ok('anon can read published products', prods.ok && Array.isArray(await prods.json()));
for (const t of ['orders', 'customers', 'order_items', 'coupon_redemptions', 'analytics_events']) {
  const r = await get(t + '?select=*&limit=1');
  const body = await r.json();
  ok('anon cannot read ' + t + ' (PII)', Array.isArray(body) && body.length === 0 || r.status === 401 || r.status === 403);
}
const ins = await post('orders', { subtotal_egp: 1, total_egp: 1 });
ok('anon cannot insert orders directly', ins.status === 401 || ins.status === 403);
const rev = await get('reviews?select=id,status&limit=5');
const revBody = await rev.json();
ok('anon sees only approved reviews', Array.isArray(revBody) && revBody.every(r => r.status === 'approved'));
const inv = await get('inventory?select=id&limit=1');
ok('inventory readable but empty until owner supplies stock', inv.ok && (await inv.json()).length === 0);
process.exit(fails ? 1 : 0);
