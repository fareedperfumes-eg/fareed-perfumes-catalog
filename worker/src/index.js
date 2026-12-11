// fareed-store-api — Stage 3 backend worker (see docs/API.md)
// Bindings: HYPERDRIVE (Hyperdrive -> Neon project fareed-store)
// Secrets:  none in code. Neon credentials live in the Hyperdrive config.

import postgres from 'postgres';
import { adminHtml } from './admin_ui.js';
import { adminHtmlV2 } from './admin_ui_v2.js';
import { syncFeed, searchSupplyOils } from './feed.js';
import { planBulkPrice, pctToHundredths, adjustPrice, PRICE_GROUPS, normSteps } from './pricing.js';

const CORS_ORIGINS = new Set([
  'https://fareedperfumes-eg.github.io',
  'https://fareed-preview.engsalaheldinahmed.workers.dev',
]);
const CORS = {
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Calc-Code',
};
function corsFor(request) {
  const o = request.headers.get('Origin');
  return { ...CORS, 'Access-Control-Allow-Origin': CORS_ORIGINS.has(o) ? o : 'https://fareedperfumes-eg.github.io' };
}

function json(body, status = 200, headers = {}, request = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...(request ? corsFor(request) : { ...CORS, 'Access-Control-Allow-Origin': 'https://fareedperfumes-eg.github.io' }), ...headers },
  });
}

async function sha256hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function pbkdf2hex(text, saltHex) {
  const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(text), 'PBKDF2', false, ['deriveBits']);
  const salt = new Uint8Array(saltHex.match(/../g).map(h => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, km, 256);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function getCookie(request, name) {
  const c = request.headers.get('Cookie') || '';
  const m = c.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : null;
}

async function getSession(sql, request) {
  const token = getCookie(request, 'fs_admin');
  if (!token) return null;
  const hash = await sha256hex(token);
  const rows = await sql`
    SELECT s.user_id, u.email, u.role FROM admin_sessions s
    JOIN admin_users u ON u.id = s.user_id
    WHERE s.token_hash = ${hash} AND s.expires_at > now()`;
  return rows[0] || null;
}

function isOwner(sess) { return sess && sess.role === 'owner'; }

async function audit(sql, userId, action, detail, request) {
  await sql`INSERT INTO admin_audit_log (user_id, action, detail, ip)
            VALUES (${userId}, ${action}, ${detail || {}}, ${request.headers.get('CF-Connecting-IP') || ''})`;
}

async function setting(sql, key, fallback) {
  const rows = await sql`SELECT value FROM store_settings WHERE key = ${key}`;
  return rows[0] ? rows[0].value : fallback;
}

const handler = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsFor(request) });

    const sql = postgres(env.HYPERDRIVE.connectionString, { max: 1, fetch_types: false });
    try {
      const path = url.pathname;

      // ---------- public ----------
      if (path === '/api/health') return json({ ok: true, ts: Date.now() });

      // supplier price feed for the calculator (scraped daily by cron, stored in KV).
      // OWNER DATA (sourcing costs): needs an admin session or the calculator code in X-Calc-Code. Never cached publicly.
      if ((path === '/api/feed/suppliers' || path === '/api/supplies/oils' || path === '/api/feed/suppliers/meta') && request.method === 'GET') {
        const fip = request.headers.get('CF-Connecting-IP') || '';
        let fok = !!(await getSession(sql, request));
        if (!fok) {
          const code = request.headers.get('X-Calc-Code') || '';
          const ffails = await sql`
            SELECT count(*)::int AS n FROM admin_audit_log
            WHERE action = 'calc_code_failed' AND ip = ${fip} AND created_at > now() - interval '15 minutes'`;
          if (ffails[0].n >= 5) return json({ error: 'locked' }, 429, { 'Cache-Control': 'no-store' }, request);
          const fver = JSON.parse((await env.FEED_KV.get('calc:verifier')) || 'null');
          fok = !!(code && code.length <= 128 && fver && (await pbkdf2hex(code, fver.salt)) === fver.hash);
          if (!fok) {
            await sql`INSERT INTO admin_audit_log (user_id, action, detail, ip) VALUES (${null}, 'calc_code_failed', ${{ via: 'feed' }}, ${fip})`;
            return json({ error: 'unauthorized' }, 401, { 'Cache-Control': 'no-store' }, request);
          }
        }
      }
      if (path === '/api/feed/suppliers' && request.method === 'GET') {
        const raw = await env.FEED_KV.get('feed:suppliers');
        if (!raw) return json({ ok: false, error: 'no_feed' }, 404);
        return new Response(raw, { headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsFor(request), 'Cache-Control': 'private, no-store' } });
      }
      if (path === '/api/supplies/oils' && request.method === 'GET') {
        const q = (url.searchParams.get('q') || '').trim();
        const limit = Math.min(+(url.searchParams.get('limit') || 30) || 30, 50);
        if (q.length < 2) return json({ ok: true, q, rows: [], hint: 'min2' }, 200, {}, request);
        const raw = await env.FEED_KV.get('feed:suppliers');
        if (!raw) return json({ ok: false, error: 'no_feed' }, 404);
        const rows = searchSupplyOils(JSON.parse(raw), q, limit);
        return json({ ok: true, q, rows }, 200, { 'Cache-Control': 'private, no-store' }, request);
      }

      if (path === '/api/feed/suppliers/meta' && request.method === 'GET') {
        const raw = await env.FEED_KV.get('feed:suppliers:meta');
        if (!raw) return json({ ok: false, error: 'no_feed' }, 404);
        return new Response(raw, { headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsFor(request), 'Cache-Control': 'private, no-store' } });
      }

      if (path === '/admin2') {
        // staging surface for the redesigned admin: same worker, same session, /admin untouched
        return new Response(adminHtmlV2(), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' } });
      }

      if (path === '/admin-legacy') {
        // previous admin build, kept reachable after the switch; same session, same data
        return new Response(adminHtml(), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' } });
      }

      if (path === '/admin') {
        // one-time ticket from the calculator's code check: sets the session here,
        // first party, then lands on a clean /admin
        const tk = url.searchParams.get('t');
        if (tk && /^[a-f0-9]{64}$/.test(tk)) {
          const uid = await env.FEED_KV.get('calc:ticket:' + tk);
          if (uid) {
            await env.FEED_KV.delete('calc:ticket:' + tk);
            const token = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
            await sql`INSERT INTO admin_sessions (token_hash, user_id, ip, user_agent, expires_at)
                      VALUES (${await sha256hex(token)}, ${uid}, ${request.headers.get('CF-Connecting-IP') || ''}, ${(request.headers.get('User-Agent') || '').slice(0, 300)}, now() + interval '7 days')`;
            await audit(sql, uid, 'login_calc', {}, request);
            // serve the page in this same first-party response: a Set-Cookie on a
            // cross-site redirect is a third-party cookie and some browsers drop it
            return new Response(adminHtmlV2(), { headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer',
              'Set-Cookie': `fs_admin=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`,
              'Cache-Control': 'no-store' } });
          }
        }
        return new Response(adminHtmlV2(), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' } });
      }

      if (path === '/api/bestsellers' && request.method === 'GET') {
        // real behavioral data only: delivered-order quantities weigh most,
        // then add-to-cart events, then product views. No fabricated ranking.
        const rows = await sql`
          SELECT p.slug, p.name_ar,
                 COALESCE(os.qty, 0) * 10 + COALESCE(ev.score, 0) AS score
          FROM products p
          LEFT JOIN (
            SELECT oi.product_id, SUM(oi.qty) AS qty
            FROM order_items oi JOIN orders o ON o.id = oi.order_id
            WHERE o.status != 'cancelled'
            GROUP BY oi.product_id
          ) os ON os.product_id = p.id
          LEFT JOIN (
            SELECT product_id,
                   SUM(CASE WHEN kind = 'add_to_cart' THEN 3 ELSE 1 END) AS score
            FROM analytics_events
            WHERE kind IN ('add_to_cart', 'product_view') AND product_id IS NOT NULL
            GROUP BY product_id
          ) ev ON ev.product_id = p.id
          WHERE p.active = true AND (os.qty > 0 OR ev.score > 0)
          ORDER BY score DESC LIMIT 8`;
        return json({ count: rows.length, bestsellers: rows });
      }

      if (path === '/api/catalog' && request.method === 'GET') {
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
      }

      if (path === '/api/stock' && request.method === 'GET') {
        // public: on-hand per size from the panel's inventory table, keyed by Arabic product name.
        // rule: an empty cell = size not tracked (never written); 0 = out of stock; >0 = available.
        // when a size has both tiers tracked, the larger count wins (a size is available if any tier has it).
        let inv = [];
        try {
          inv = await sql`SELECT p.name_ar, i.size_ml, i.on_hand
                          FROM inventory i JOIN products p ON p.id = i.product_id
                          WHERE p.active = true AND i.size_ml IN (30,55,110)`;
        } catch (e) { inv = []; }
        const sizes = {};
        for (const r of inv) {
          if (r.on_hand === null || r.on_hand === '') continue;
          const n = Number(r.on_hand);
          if (!Number.isFinite(n)) continue;
          const m = sizes[r.name_ar] = sizes[r.name_ar] || {};
          const k = String(r.size_ml);
          m[k] = (m[k] === undefined) ? n : Math.max(m[k], n);
        }
        return json({ updated: new Date().toISOString(), count: Object.keys(sizes).length, sizes }, 200, { 'Cache-Control': 'no-store' });
      }

      if (path === '/api/shipping-fees' && request.method === 'GET') {
        const fees = await sql`SELECT governorate_ar, fee_egp FROM shipping_fees WHERE active = true ORDER BY governorate_ar`;
        return json({ fees });
      }

      if (path === '/api/store/payment-info' && request.method === 'GET') {
        const flags = await setting(sql, 'flags', {});
        if (!flags.orders_enabled) return json({ enabled: false });
        const payment = await setting(sql, 'payment', {});
        return json({ enabled: true, payment });
      }

      if (path === '/api/store/price-steps' && request.method === 'GET') {
        // public: the store-wide percent steps the owner applied (integers, hundredths of a percent) and a revision.
        // The storefront applies them to its own base prices; nothing else from settings is exposed.
        const ps = await setting(sql, 'price_steps', {});
        const steps = normSteps(ps.steps);
        return json({ steps, rev: Number(ps.rev) || 0 }, 200, { 'Cache-Control': 'no-store' });
      }

      if (path === '/api/store/content' && request.method === 'GET') {
        // public storefront content: announcement bar + optional promo banner.
        // only the whitelisted home_content key is exposed; nothing else from settings.
        const hc = await setting(sql, 'home_content', {});
        return json({
          announcement_ar: typeof hc.announcement_ar === 'string' ? hc.announcement_ar : null,
          banner: (hc.banner && hc.banner.active && typeof hc.banner.text_ar === 'string' && hc.banner.text_ar)
            ? { text_ar: hc.banner.text_ar, href: typeof hc.banner.href === 'string' ? hc.banner.href : null,
                image: typeof hc.banner.image === 'string' ? hc.banner.image : null }
            : null,
          updated: hc.updated_at || null,
        });
      }

      if (path === '/api/coupons/validate' && request.method === 'POST') {
        const { code, subtotal } = await request.json();
        const rows = await sql`
          SELECT id, kind, value, min_subtotal_egp FROM coupons
          WHERE code = ${String(code || '').trim()} AND active = true
            AND (starts_at IS NULL OR starts_at <= now())
            AND (ends_at IS NULL OR ends_at >= now())
            AND (max_uses IS NULL OR used_count < max_uses)`;
        const c = rows[0];
        if (!c) return json({ valid: false });
        if (Number(subtotal) < c.min_subtotal_egp) return json({ valid: false, reason: 'min_subtotal', min: c.min_subtotal_egp });
        const discount = c.kind === 'percent' ? Math.round(Number(subtotal) * c.value / 100) : c.value;
        return json({ valid: true, discount_egp: Math.min(discount, Number(subtotal)) });
      }

      if (path === '/api/loyalty/lookup' && request.method === 'GET') {
        // No customer data leaves this endpoint any more. It used to answer "is this phone a
        // customer, and how many delivered orders do they have", which let anyone enumerate
        // phone numbers and profile customers. The response is now constant for every phone
        // (same shape, size and timing: no database read at all), and the real loyalty discount
        // is still computed server-side inside POST /api/orders.
        const lip = request.headers.get('CF-Connecting-IP') || '';
        const lhits = await sql`
          SELECT count(*)::int AS n FROM admin_audit_log
          WHERE action = 'loyalty_lookup' AND ip = ${lip} AND created_at > now() - interval '1 minute'`;
        if (lhits[0].n >= 10) return json({ ok: false, error: 'rate_limited' }, 429, { 'Cache-Control': 'no-store' }, request);
        await sql`INSERT INTO admin_audit_log (user_id, action, detail, ip) VALUES (${null}, 'loyalty_lookup', ${{}}, ${lip})`;
        return json({ ok: true }, 200, { 'Cache-Control': 'no-store' }, request);
      }

      if (path === '/api/orders' && request.method === 'POST') {
        const flags = await setting(sql, 'flags', {});
        if (!flags.orders_enabled) return json({ error: 'orders_disabled' }, 403);
        const body = await request.json();
        const items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
        if (!items.length) return json({ error: 'empty_order' }, 400);
        const pm = String(body.payment_method || '');
        if (!['full_transfer', 'deposit', 'cod'].includes(pm)) return json({ error: 'bad_payment_method' }, 400);

        // server-side pricing from DB, never trust client prices
        let subtotal = 0;
        const lines = [];
        for (const it of items) {
          const rows = await sql`
            SELECT p.id, p.name_ar, pp.size_ml, pp.tier, pp.price_egp
            FROM products p JOIN product_prices pp ON pp.product_id = p.id
            WHERE p.slug = ${String(it.slug || '')} AND p.active = true
              AND pp.size_ml = ${Number(it.size_ml)} AND pp.tier = ${String(it.tier || '')}`;
          const r = rows[0];
          if (!r) return json({ error: 'bad_item', slug: it.slug }, 400);
          const qty = Math.max(1, Math.min(20, Number(it.qty) || 1));
          subtotal += r.price_egp * qty;
          lines.push({ product_id: r.id, size_ml: r.size_ml, tier: r.tier, qty, unit_price_egp: r.price_egp, product_name_ar: r.name_ar });
        }

        // delivery fee from recorded fees only; null => confirm on WhatsApp
        let delivery = null;
        if (body.governorate) {
          const f = await sql`SELECT fee_egp FROM shipping_fees WHERE governorate_ar = ${String(body.governorate)} AND active = true`;
          if (f[0] && Number(f[0].fee_egp) > 0) delivery = Number(f[0].fee_egp);
        }
        if (pm === 'deposit' && delivery === null) return json({ error: 'deposit_needs_fee' }, 400);

        // coupon
        let discount = 0, couponId = null;
        if (body.coupon_code) {
          const cr = await sql`
            SELECT id, kind, value, min_subtotal_egp FROM coupons
            WHERE code = ${String(body.coupon_code).trim()} AND active = true
              AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at >= now())
              AND (max_uses IS NULL OR used_count < max_uses)`;
          if (cr[0] && subtotal >= cr[0].min_subtotal_egp) {
            couponId = cr[0].id;
            discount = cr[0].kind === 'percent' ? Math.round(subtotal * cr[0].value / 100) : cr[0].value;
            discount = Math.min(discount, subtotal);
          }
        }

        // loyalty: returning-customer discount by phone, on delivered orders
        let loyaltyDiscount = 0, loyaltyRuleId = null;
        const lc = await sql`SELECT id FROM customers WHERE phone = ${String(body.phone || '')}`;
        if (lc[0]) {
          const cnt = await sql`SELECT count(*)::int AS n FROM orders WHERE customer_id = ${lc[0].id} AND status = 'delivered'`;
          const rule = await sql`SELECT id, min_orders, kind, value FROM loyalty_rules WHERE active = true AND min_orders <= ${cnt[0].n} ORDER BY min_orders DESC LIMIT 1`;
          if (rule[0]) {
            loyaltyRuleId = rule[0].id;
            const baseAmt = subtotal - discount;
            loyaltyDiscount = rule[0].kind === 'percent' ? Math.round(baseAmt * rule[0].value / 100) : rule[0].value;
            loyaltyDiscount = Math.max(0, Math.min(loyaltyDiscount, baseAmt));
          }
        }

        const deliveryEgp = delivery || 0;
        const total = subtotal - discount - loyaltyDiscount + deliveryEgp;
        const orderNo = 'F' + Date.now().toString(36).toUpperCase();

        // Never overwrite a saved customer profile from this public, anonymous endpoint: the order
        // row below already carries exactly what was typed on this form, and the admin order view
        // reads those columns. A saved customers row is only changed by the customer themselves.
        const insCust = await sql`
          INSERT INTO customers (phone, name, governorate, city, address)
          VALUES (${String(body.phone || '')}, ${String(body.name || '')}, ${String(body.governorate || '')},
                  ${String(body.city || '')}, ${String(body.address || '')})
          ON CONFLICT (phone) DO NOTHING
          RETURNING id`;
        const cust = insCust.length ? insCust : await sql`SELECT id FROM customers WHERE phone = ${String(body.phone || '')}`;
        const channel = ['site', 'whatsapp'].includes(String(body.channel || '')) ? String(body.channel) : 'site';
        const ins = (ch) => sql`
          INSERT INTO orders (order_no, customer_id, channel, subtotal_egp, discount_egp, loyalty_discount_egp, loyalty_rule_id, delivery_egp, total_egp,
                              coupon_id, notes, payment_method, payment_status,
                              customer_name, customer_phone, governorate, city, address)
          VALUES (${orderNo}, ${cust[0].id}, ${ch}, ${subtotal}, ${discount}, ${loyaltyDiscount}, ${loyaltyRuleId}, ${deliveryEgp}, ${total},
                  ${couponId}, ${String(body.notes || '')}, ${pm},
                  'unpaid',
                  ${String(body.name || '')}, ${String(body.phone || '')}, ${String(body.governorate || '')},
                  ${String(body.city || '')}, ${String(body.address || '')})
          RETURNING id, order_no`;
        let o;
        try {
          o = await ins(channel);
        } catch (e) {
          if (channel === 'site') throw e;
          o = await ins('site'); // older schema without 'whatsapp' in channel constraint
        }
        for (const l of lines) {
          await sql`INSERT INTO order_items (order_id, product_id, size_ml, tier, qty, unit_price_egp, product_name_ar)
                    VALUES (${o[0].id}, ${l.product_id}, ${l.size_ml}, ${l.tier}, ${l.qty}, ${l.unit_price_egp}, ${l.product_name_ar})`;
        }
        if (couponId) await sql`UPDATE coupons SET used_count = used_count + 1 WHERE id = ${couponId}`;
        await sql`INSERT INTO analytics_events (kind, order_id, meta) VALUES ('order_created', ${o[0].id}, ${{ pm, total, channel }})`;
        return json({ ok: true, order_no: o[0].order_no, total_egp: total, delivery_egp: delivery, deposit_egp: pm === 'deposit' ? delivery : null, loyalty_egp: loyaltyDiscount, loyalty_applied: !!loyaltyRuleId });
      }

      if (path === '/api/reviews/featured' && request.method === 'GET') {
        const rows = await sql`
          SELECT r.rating, r.body, r.created_at, p.name_ar AS product FROM reviews r
          JOIN products p ON p.id = r.product_id
          WHERE r.status = 'approved' AND r.rating >= 4 AND length(trim(coalesce(r.body, ''))) >= 10
          ORDER BY r.created_at DESC LIMIT 6`;
        return json({ reviews: rows });
      }

      if (path.startsWith('/api/products/') && path.endsWith('/reviews')) {
        const slug = decodeURIComponent(path.split('/')[3]);
        if (request.method === 'GET') {
          const rows = await sql`
            SELECT r.rating, r.body, r.created_at FROM reviews r
            JOIN products p ON p.id = r.product_id
            WHERE p.slug = ${slug} AND r.status = 'approved' ORDER BY r.created_at DESC LIMIT 50`;
          return json({ reviews: rows });
        }
        if (request.method === 'POST') {
          const { rating, body } = await request.json();
          const pr = await sql`SELECT id FROM products WHERE slug = ${slug} AND active = true`;
          if (!pr[0]) return json({ error: 'not_found' }, 404);
          const rt = Number(rating);
          if (!(rt >= 1 && rt <= 5)) return json({ error: 'bad_rating' }, 400);
          await sql`INSERT INTO reviews (product_id, rating, body) VALUES (${pr[0].id}, ${rt}, ${String(body || '').slice(0, 2000)})`;
          return json({ ok: true, status: 'pending' });
        }
      }

      if (path === '/api/analytics' && request.method === 'POST') {
        const { kind, product_slug, meta } = await request.json().catch(() => ({}));
        const allowed = ['visit', 'product_view', 'add_to_cart', 'search', 'cart_abandon'];
        if (!allowed.includes(String(kind))) return json({ ok: false }, 400);
        let pid = null;
        if (product_slug) {
          const pr = await sql`SELECT id FROM products WHERE slug = ${String(product_slug)}`;
          pid = pr[0] ? pr[0].id : null;
        }
        await sql`INSERT INTO analytics_events (kind, product_id, meta) VALUES (${String(kind)}, ${pid}, ${meta || {}})`;
        return json({ ok: true });
      }

      // ---------- shared owner code: calculator unlock + admin sign-in ----------
      // The calculator wrap (encrypted key) is served from KV so the code can change without a republish.
      if (path === '/api/calc/wrap' && request.method === 'GET') {
        const w = await env.FEED_KV.get('calc:wrap');
        if (!w) return json({ wrap: null }, 200, { 'Cache-Control': 'no-store' }, request);
        return json({ wrap: w }, 200, { 'Cache-Control': 'no-store' }, request);
      }
      if (path === '/api/calc/code' && request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || '';
        const fails = await sql`
          SELECT count(*)::int AS n FROM admin_audit_log
          WHERE action = 'calc_code_failed' AND ip = ${ip} AND created_at > now() - interval '15 minutes'`;
        if (fails[0].n >= 5) return json({ error: 'locked' }, 429, {}, request);
        let b = {};
        try { b = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400, {}, request); }
        const cur = String(b.current || ''), nxt = String(b.next || ''), wrap = String(b.wrap || '');
        if (nxt.length < 8 || nxt.length > 128) return json({ error: 'code_too_short' }, 400, {}, request);
        if (!/^[A-Za-z0-9+\/=]{100,400}$/.test(wrap)) return json({ error: 'bad_wrap' }, 400, {}, request);
        const ver = JSON.parse((await env.FEED_KV.get('calc:verifier')) || 'null');
        const okCur = ver && (await pbkdf2hex(cur, ver.salt)) === ver.hash;
        if (!okCur) {
          await sql`INSERT INTO admin_audit_log (user_id, action, detail, ip) VALUES (${null}, 'calc_code_failed', ${{}}, ${ip})`;
          return json({ error: 'bad_code' }, 401, {}, request);
        }
        const salt = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
        await env.FEED_KV.put('calc:verifier', JSON.stringify({ salt, hash: await pbkdf2hex(nxt, salt) }));
        await env.FEED_KV.put('calc:wrap', wrap);
        const up = await sql`UPDATE admin_users SET password_hash = crypt(${nxt}, gen_salt('bf')) WHERE role = 'owner' RETURNING id`;
        await sql`INSERT INTO admin_audit_log (user_id, action, detail, ip) VALUES (${null}, 'calc_code_changed', ${{ owners_updated: up.length }}, ${ip})`;
        return json({ ok: true, owners_updated: up.length }, 200, {}, request);
      }

      // the calculator's code opens the dashboard: checked here, never stored
      if (path === '/api/admin/calc-session' && request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || '';
        const fails = await sql`
          SELECT count(*)::int AS n FROM admin_audit_log
          WHERE action = 'calc_session_failed' AND ip = ${ip} AND created_at > now() - interval '15 minutes'`;
        if (fails[0].n >= 5) return json({ error: 'no' }, 429, {}, request);
        let cb = {};
        try { cb = await request.json(); } catch (e) { return json({ error: 'no' }, 400, {}, request); }
        const code = String(cb.code || '');
        const ver = JSON.parse((await env.FEED_KV.get('calc:verifier')) || 'null');
        const ok = !!(ver && code && code.length <= 128 && (await pbkdf2hex(code, ver.salt)) === ver.hash);
        if (!ok) {
          await audit(sql, null, 'calc_session_failed', {}, request);
          return json({ error: 'no' }, 401, {}, request);
        }
        const who = await sql`SELECT id FROM admin_users ORDER BY (role = 'owner') DESC, id LIMIT 1`;
        if (!who[0]) return json({ error: 'no' }, 401, {}, request);
        const ticket = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
        await env.FEED_KV.put('calc:ticket:' + ticket, String(who[0].id), { expirationTtl: 180 });
        return json({ ticket }, 200, {}, request);
      }

      // ---------- admin auth ----------
      if (path === '/api/admin/login' && request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || '';
        const fails = await sql`
          SELECT count(*)::int AS n FROM admin_audit_log
          WHERE action = 'login_failed' AND ip = ${ip} AND created_at > now() - interval '15 minutes'`;
        if (fails[0].n >= 10) return json({ error: 'locked' }, 429);
        let lb = {};
        try { lb = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
        const { email, password } = lb || {};
        const rows = await sql`
          SELECT id, email, role FROM admin_users
          WHERE email = ${String(email || '')} AND password_hash = crypt(${String(password || '')}, password_hash)`;
        const u = rows[0];
        if (!u) {
          await audit(sql, null, 'login_failed', { email: String(email || '') }, request);
          return json({ error: 'bad_credentials' }, 401);
        }
        const token = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
        const hash = await sha256hex(token);
        await sql`INSERT INTO admin_sessions (token_hash, user_id, ip, user_agent, expires_at)
                  VALUES (${hash}, ${u.id}, ${ip}, ${(request.headers.get('User-Agent') || '').slice(0, 300)}, now() + interval '7 days')`;
        await audit(sql, u.id, 'login', {}, request);
        return json({ ok: true, email: u.email, role: u.role }, 200, {
          'Set-Cookie': `fs_admin=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`,
        });
      }

      if (path.startsWith('/api/admin/')) {
        const sess = await getSession(sql, request);
        if (!sess) return json({ error: 'unauthorized' }, 401);
        const uid = sess.user_id;
        const sub = path.slice('/api/admin/'.length);
        // CSRF: state-changing admin calls must come from this worker's own origin (SameSite=Lax cookie is the first layer)
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          const org = request.headers.get('Origin');
          if (org && org !== url.origin) return json({ error: 'bad_origin' }, 403);
        }

        if (sub === 'logout' && request.method === 'POST') {
          const token = getCookie(request, 'fs_admin');
          await sql`DELETE FROM admin_sessions WHERE token_hash = ${await sha256hex(token)}`;
          return json({ ok: true }, 200, { 'Set-Cookie': 'fs_admin=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' });
        }
        if (sub === 'me') return json({ email: sess.email, role: sess.role });

        // products
        if (sub === 'products' && request.method === 'GET') {
          const rows = await sql`
            SELECT p.id, p.slug, p.sku, p.name_ar, p.name_en, p.inspired_by, p.gender, p.family,
                   p.notes_ar, p.image, p.active,
                   json_agg(json_build_object('size_ml', pp.size_ml, 'tier', pp.tier, 'price_egp', pp.price_egp)
                            ORDER BY pp.size_ml, pp.tier) AS prices
            FROM products p LEFT JOIN product_prices pp ON pp.product_id = p.id
            GROUP BY p.id ORDER BY p.sku NULLS LAST, p.slug`;
          // stock: empty rows until the owner enters real numbers; the storefront hides stock it does not have
          let inv = [];
          try { inv = await sql`SELECT product_id, size_ml, tier, on_hand FROM inventory`; } catch (e) { inv = []; }
          const byId = {};
          for (const r of inv) { (byId[r.product_id] = byId[r.product_id] || []).push({ size_ml: r.size_ml, tier: r.tier, on_hand: r.on_hand }); }
          for (const r of rows) r.stock = byId[r.id] || [];
          return json({ products: rows });
        }
        if (sub === 'products' && request.method === 'POST') {
          // owner only: creating products changes the live catalog
          if (!isOwner(sess)) return json({ error: 'owner only' }, 403, {}, request);
          const b = await request.json();
          // server-side validation: slug format + uniqueness, required name, exactly the six size/tier prices
          const slug = String(b.slug || '').trim().toLowerCase();
          if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(slug)) return json({ error: 'bad_slug' }, 400, {}, request);
          const nameAr = String(b.name_ar || '').trim();
          if (!nameAr || nameAr.length > 120) return json({ error: 'bad_name' }, 400, {}, request);
          if (b.gender != null && !['w', 'm', 'u'].includes(b.gender)) return json({ error: 'bad_gender' }, 400, {}, request);
          if (b.family != null && !['oud', 'rose', 'fresh', 'amber', 'green'].includes(b.family)) return json({ error: 'bad_family' }, 400, {}, request);
          const dup = await sql`SELECT 1 FROM products WHERE slug = ${slug} LIMIT 1`;
          if (dup.length) return json({ error: 'slug_taken' }, 409, {}, request);
          const sizes = [30, 55, 110], tiers = ['lux', 'reg'];
          const seen = new Set();
          for (const pr of (b.prices || [])) {
            const sz = Number(pr.size_ml), tier = String(pr.tier), price = Number(pr.price_egp);
            if (!sizes.includes(sz) || !tiers.includes(tier) || !Number.isFinite(price) || price <= 0 || price > 100000)
              return json({ error: 'bad_price' }, 400, {}, request);
            seen.add(sz + ':' + tier);
          }
          if (seen.size !== 6) return json({ error: 'need_six_prices' }, 400, {}, request);
          const r = await sql`
            INSERT INTO products (slug, name_ar, name_en, inspired_by, gender, family, notes_ar, image, active)
            VALUES (${slug}, ${nameAr}, ${b.name_en || null}, ${b.inspired_by || null},
                    ${b.gender || null}, ${b.family || null}, ${b.notes_ar || null}, ${b.image || null}, ${b.active !== false})
            RETURNING id`;
          for (const pr of b.prices) {
            await sql`INSERT INTO product_prices (product_id, size_ml, tier, price_egp)
                      VALUES (${r[0].id}, ${Number(pr.size_ml)}, ${String(pr.tier)}, ${Number(pr.price_egp)})
                      ON CONFLICT (product_id, size_ml, tier) DO UPDATE SET price_egp = EXCLUDED.price_egp`;
          }
          try {
            const nx = await sql`SELECT COALESCE(MAX(NULLIF(regexp_replace(COALESCE(sku,''), '\\D', '', 'g'), '')::int), 0) + 1 AS n FROM products`;
            const sku = 'FP-' + String(nx[0].n).padStart(3, '0');
            await sql`UPDATE products SET sku = ${sku} WHERE id = ${r[0].id}`;
          } catch (e) { /* sku column not migrated yet: product still created */ }
          await audit(sql, uid, 'product_create', { slug }, request);
          return json({ ok: true, id: r[0].id });
        }
        if (sub.startsWith('products/') && request.method === 'PATCH') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const id = sub.split('/')[1];
          const b = await request.json();
          await sql`
            UPDATE products SET name_ar = COALESCE(${b.name_ar ?? null}, name_ar),
              name_en = COALESCE(${b.name_en ?? null}, name_en),
              inspired_by = COALESCE(${b.inspired_by ?? null}, inspired_by),
              gender = COALESCE(${b.gender ?? null}, gender),
              family = COALESCE(${b.family ?? null}, family),
              notes_ar = COALESCE(${b.notes_ar ?? null}, notes_ar),
              image = COALESCE(${b.image ?? null}, image),
              active = COALESCE(${b.active ?? null}, active),
              updated_at = now()
            WHERE id = ${id}`;
          if (Array.isArray(b.prices)) {
            for (const pr of b.prices) {
              await sql`INSERT INTO product_prices (product_id, size_ml, tier, price_egp)
                        VALUES (${id}, ${Number(pr.size_ml)}, ${String(pr.tier)}, ${Number(pr.price_egp)})
                        ON CONFLICT (product_id, size_ml, tier) DO UPDATE SET price_egp = EXCLUDED.price_egp`;
            }
          }
          if (b.sku != null) {
            const sku = String(b.sku).trim().toUpperCase();
            if (!/^FP-[0-9]{3,4}$/.test(sku)) return json({ error: 'bad_sku' }, 400, {}, request);
            const dup = await sql`SELECT 1 FROM products WHERE sku = ${sku} AND id <> ${id} LIMIT 1`;
            if (dup.length) return json({ error: 'sku_taken' }, 409, {}, request);
            await sql`UPDATE products SET sku = ${sku}, updated_at = now() WHERE id = ${id}`;
          }
          if (Array.isArray(b.stock)) {
            for (const st of b.stock) {
              const sz = Number(st.size_ml), tier = String(st.tier), n = Number(st.on_hand);
              if (![30, 55, 110].includes(sz) || !['lux', 'reg'].includes(tier)) continue;
              if (st.on_hand === null || st.on_hand === '' || !Number.isFinite(n) || n < 0) continue;
              await sql`INSERT INTO inventory (product_id, size_ml, tier, on_hand, updated_at)
                        VALUES (${id}, ${sz}, ${tier}, ${Math.round(n)}, now())
                        ON CONFLICT (product_id, size_ml, tier) DO UPDATE SET on_hand = EXCLUDED.on_hand, updated_at = now()`;
            }
          }
          await audit(sql, uid, 'product_update', { id, fields: Object.keys(b) }, request);
          return json({ ok: true });
        }
        if (sub.startsWith('products/') && request.method === 'DELETE') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const id = sub.split('/')[1];
          await sql`UPDATE products SET active = false, deleted_at = now() WHERE id = ${id}`;
          await audit(sql, uid, 'product_archive', { id }, request);
          return json({ ok: true });
        }

        // store-wide percent adjustment (owner only): preview first, explicit confirm, undo snapshot, audited.
        if (sub === 'products/price-adjust' && request.method === 'GET') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const ps = await setting(sql, 'price_steps', {});
          const un = await setting(sql, 'price_undo', {});
          const groups = Object.keys(PRICE_GROUPS).map(k => ({ key: k, label: PRICE_GROUPS[k].label }));
          return json({ steps: normSteps(ps.steps), rev: ps.rev || 0, log: (ps.log || []).slice(-20), can_undo: Array.isArray(un.stack) && un.stack.length > 0, groups }, 200, {}, request);
        }
        if (sub === 'products/price-adjust' && request.method === 'POST') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const b = await request.json();
          const P = pctToHundredths(b.pct);
          if (P === null || P === 0) return json({ error: 'bad_percent' }, 400, {}, request);
          const cat = String(b.cat || 'all');
          if (!PRICE_GROUPS[cat]) return json({ error: 'bad_category' }, 400, {}, request);
          const touchesDb = cat === 'all' || cat === 'bottles';
          let rows = [], plan = [], products = 0;
          if (touchesDb) {
            rows = await sql`
              SELECT pp.product_id, pp.size_ml, pp.tier, pp.price_egp, p.name_ar
              FROM product_prices pp JOIN products p ON p.id = pp.product_id
              WHERE p.deleted_at IS NULL AND pp.price_egp > 0
              ORDER BY p.slug, pp.size_ml, pp.tier`;
            plan = rows.map(r => ({ ...r, nw: adjustPrice(r.price_egp, P) })).filter(r => r.nw !== r.price_egp);
            products = new Set(plan.map(r => String(r.product_id))).size;
          }
          const fkeys = cat === 'all' ? Object.keys(PRICE_GROUPS).filter(k => PRICE_GROUPS[k].sample) : (PRICE_GROUPS[cat].sample ? [cat] : []);
          if (b.confirm !== true) {
            const seen = new Set(), sample = [];
            for (const r of plan) { if (seen.has(r.product_id)) continue; seen.add(r.product_id); sample.push({ group: PRICE_GROUPS.bottles.label, name: r.name_ar + ' ' + r.size_ml + ' مل (' + (r.tier === 'lux' ? 'فخم' : 'عادي') + ')', old: r.price_egp, new: r.nw }); if (sample.length >= 6) break; }
            for (const k of fkeys) for (const [nm, old] of PRICE_GROUPS[k].sample.slice(0, cat === 'all' ? 1 : 3)) sample.push({ group: PRICE_GROUPS[k].label, name: nm, old, new: adjustPrice(old, P) });
            return json({ dry_run: true, pct: P / 100, cat, cat_label: PRICE_GROUPS[cat].label, products, prices: plan.length, formula_groups: fkeys.map(k => PRICE_GROUPS[k].label), sample }, 200, {}, request);
          }
          if (touchesDb && (b.expect_prices !== plan.length || b.expect_products !== products)) return json({ error: 'preview_changed', prices: plan.length, products }, 409, {}, request);
          if (touchesDb && !plan.length && !fkeys.length) return json({ error: 'nothing_to_change' }, 400, {}, request);
          const ps = await setting(sql, 'price_steps', {});
          const steps = normSteps(ps.steps);
          if (steps.length >= 50) return json({ error: 'too_many_steps' }, 400, {}, request);
          const un = await setting(sql, 'price_undo', {});
          const stack = (Array.isArray(un.stack) ? un.stack : []).slice(-4);
          stack.push({ rev: (ps.rev || 0) + 1, at: new Date().toISOString(), rows: touchesDb ? rows.map(r => [r.product_id, r.size_ml, r.tier, r.price_egp]) : [] });
          await sql`INSERT INTO store_settings (key, value, updated_at) VALUES ('price_undo', ${{ stack }}, now())
                    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
          if (touchesDb) {
            await sql`UPDATE product_prices pp
                      SET price_egp = GREATEST(5, CEIL(pp.price_egp * ${10000 + P}::numeric / 50000) * 5)::int
                      FROM products p
                      WHERE p.id = pp.product_id AND p.deleted_at IS NULL AND pp.price_egp > 0`;
          }
          const log = (Array.isArray(ps.log) ? ps.log : []).slice(-49);
          log.push({ pct: P / 100, cat, at: new Date().toISOString(), by: sess.email || uid, products, prices: plan.length, action: 'apply' });
          const next = { steps: steps.concat([{ c: cat, p: P }]), rev: (ps.rev || 0) + 1, log };
          await sql`INSERT INTO store_settings (key, value, updated_at) VALUES ('price_steps', ${next}, now())
                    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
          await audit(sql, uid, 'price_adjust', { pct: P / 100, cat, products, prices: plan.length, rev: next.rev }, request);
          return json({ ok: true, pct: P / 100, cat, products, prices: plan.length, rev: next.rev }, 200, {}, request);
        }
        if (sub === 'products/price-adjust/undo' && request.method === 'POST') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const b = await request.json();
          if (b.confirm !== true) return json({ error: 'confirm_required' }, 400, {}, request);
          const ps = await setting(sql, 'price_steps', {});
          const steps = normSteps(ps.steps);
          const un = await setting(sql, 'price_undo', {});
          const stack = Array.isArray(un.stack) ? un.stack : [];
          if (!steps.length || !stack.length) return json({ error: 'nothing_to_undo' }, 400, {}, request);
          const snap = stack[stack.length - 1];
          if (snap.rev !== ps.rev) return json({ error: 'snapshot_mismatch' }, 409, {}, request);
          if (snap.rows.length) {
            const data = JSON.stringify(snap.rows.map(r => ({ pid: r[0], sz: r[1], tr: r[2], pr: r[3] })));
            await sql`UPDATE product_prices pp SET price_egp = r.pr
                      FROM jsonb_to_recordset((${data}::text)::jsonb) AS r(pid uuid, sz int, tr text, pr int)
                      WHERE pp.product_id = r.pid AND pp.size_ml = r.sz AND pp.tier = r.tr`;
          }
          const last = steps[steps.length - 1];
          const log = (Array.isArray(ps.log) ? ps.log : []).slice(-49);
          log.push({ pct: last.p / 100, cat: last.c, at: new Date().toISOString(), by: sess.email || uid, action: 'undo' });
          const next = { steps: steps.slice(0, -1), rev: (ps.rev || 0) + 1, log };
          await sql`INSERT INTO store_settings (key, value, updated_at) VALUES ('price_steps', ${next}, now())
                    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
          // earlier snapshots belong to older revisions: re-tag the new top so a second undo stays possible
          const rest = stack.slice(0, -1);
          if (rest.length) rest[rest.length - 1].rev = next.rev;
          await sql`INSERT INTO store_settings (key, value, updated_at) VALUES ('price_undo', ${{ stack: rest }}, now())
                    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
          await audit(sql, uid, 'price_adjust_undo', { undone_pct: last.p / 100, cat: last.c, rev: next.rev }, request);
          return json({ ok: true, steps: next.steps, rev: next.rev }, 200, {}, request);
        }

        // bulk price update (owner only). Default is a dry run: nothing is written without confirm:true.
        if (sub === 'products/bulk-price' && request.method === 'POST') {
          if (!isOwner(sess)) return json({ error: 'owner only' }, 403, {}, request);
          const b = await request.json();
          const rows = await sql`
            SELECT pp.product_id AS id_pp, pp.product_id, pp.size_ml, pp.tier, pp.price_egp, p.gender, p.family
            FROM product_prices pp JOIN products p ON p.id = pp.product_id
            WHERE p.active = true AND p.deleted_at IS NULL`;
          const pick = rows.filter(r =>
            (!b.gender || r.gender === b.gender) && (!b.family || r.family === b.family) &&
            (!Array.isArray(b.product_ids) || !b.product_ids.length || b.product_ids.includes(String(r.product_id))))
            .map(r => ({ id: r.product_id + ':' + r.size_ml + ':' + r.tier, product_id: r.product_id, size_ml: r.size_ml, tier: r.tier, price_egp: r.price_egp }));
          const plan = planBulkPrice(pick, { mode: b.mode, amount: b.amount });
          if (!plan.ok) return json({ error: plan.error }, 400, {}, request);
          if (b.confirm !== true) return json({ dry_run: true, count: plan.changes.length, sample: plan.changes.slice(0, 20) }, 200, {}, request);
          return json({ error: 'use_price_adjust', hint: 'writes go through products/price-adjust so the storefront stays in sync' }, 409, {}, request);
          for (const c of plan.changes) {
            await sql`UPDATE product_prices SET price_egp = ${c.new} WHERE product_id = ${c.product_id} AND size_ml = ${c.size_ml} AND tier = ${c.tier}`;
          }
          await audit(sql, uid, 'bulk_price_update', { mode: b.mode, amount: b.amount, count: plan.changes.length, before: plan.changes.slice(0, 200).map(c => [c.product_id, c.size_ml, c.tier, c.old]) }, request);
          return json({ ok: true, applied: plan.changes.length }, 200, {}, request);
        }

        // orders
        if (sub === 'orders' && request.method === 'GET') {
          const rows = await sql`
            SELECT o.id, o.order_no, o.status, o.channel, o.payment_method, o.payment_status, o.payment_ref,
                   o.customer_name, o.customer_phone, o.governorate, o.city,
                   o.subtotal_egp, o.discount_egp, o.delivery_egp, o.total_egp, o.notes, o.created_at,
                   json_agg(json_build_object('name', oi.product_name_ar, 'size_ml', oi.size_ml,
                     'tier', oi.tier, 'qty', oi.qty, 'unit', oi.unit_price_egp)) AS items
            FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
            GROUP BY o.id ORDER BY o.created_at DESC LIMIT 200`;
          return json({ orders: rows });
        }
        if (sub.startsWith('orders/') && request.method === 'PATCH') {
          const id = sub.split('/')[1];
          const b = await request.json();
          await sql`
            UPDATE orders SET status = COALESCE(${b.status ?? null}, status),
              payment_status = COALESCE(${b.payment_status ?? null}, payment_status),
              payment_ref = COALESCE(${b.payment_ref ?? null}, payment_ref),
              updated_at = now()
            WHERE id = ${id}`;
          await audit(sql, uid, 'order_update', { id, fields: Object.keys(b) }, request);
          return json({ ok: true });
        }

        // reviews
        if (sub === 'reviews' && request.method === 'GET') {
          const rows = await sql`
            SELECT r.id, r.rating, r.body, r.status, r.created_at, p.name_ar AS product
            FROM reviews r JOIN products p ON p.id = r.product_id
            ORDER BY r.created_at DESC LIMIT 200`;
          return json({ reviews: rows });
        }
        if (sub.startsWith('reviews/') && request.method === 'PATCH') {
          const id = sub.split('/')[1];
          const b = await request.json();
          if (!['approved', 'rejected'].includes(String(b.status))) return json({ error: 'bad_status' }, 400);
          await sql`UPDATE reviews SET status = ${String(b.status)} WHERE id = ${id}`;
          await audit(sql, uid, 'review_' + b.status, { id }, request);
          return json({ ok: true });
        }

        // coupons
        if (sub === 'coupons' && request.method === 'GET') {
          const rows = await sql`SELECT * FROM coupons ORDER BY code`;
          return json({ coupons: rows });
        }
        if (sub === 'coupons' && request.method === 'POST') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const b = await request.json();
          await sql`INSERT INTO coupons (code, kind, value, min_subtotal_egp, starts_at, ends_at, max_uses, active)
                    VALUES (${String(b.code).trim()}, ${String(b.kind)}, ${Number(b.value)},
                            ${Number(b.min_subtotal_egp) || 0}, ${b.starts_at || null}, ${b.ends_at || null},
                            ${b.max_uses ? Number(b.max_uses) : null}, ${b.active !== false})`;
          await audit(sql, uid, 'coupon_create', { code: b.code }, request);
          return json({ ok: true });
        }
        if (sub.startsWith('coupons/') && request.method === 'PATCH') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const id = sub.split('/')[1];
          const b = await request.json();
          await sql`UPDATE coupons SET active = COALESCE(${b.active ?? null}, active),
                      value = COALESCE(${b.value ? Number(b.value) : null}, value),
                      max_uses = COALESCE(${b.max_uses ? Number(b.max_uses) : null}, max_uses)
                    WHERE id = ${id}`;
          await audit(sql, uid, 'coupon_update', { id }, request);
          return json({ ok: true });
        }

        // promotions (admin only; table from migration 005, NOT applied yet). Created inactive; nothing shows to customers until the owner activates one.
        if (sub === 'promotions' && request.method === 'GET') {
          const rows = await sql`SELECT * FROM promotions ORDER BY created_at DESC`;
          return json({ promotions: rows });
        }
        if (sub === 'promotions' && request.method === 'POST') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403);
          const b = await request.json();
          if (!['percent', 'fixed'].includes(String(b.kind)) || !(Number(b.value) > 0) || !String(b.name_ar || '').trim()) return json({ error: 'bad_input' }, 400);
          if (b.kind === 'percent' && Number(b.value) > 100) return json({ error: 'bad_percent' }, 400);
          await sql`INSERT INTO promotions (name_ar, kind, value, min_subtotal_egp, starts_at, ends_at, max_uses, active)
                    VALUES (${String(b.name_ar).trim()}, ${String(b.kind)}, ${Number(b.value)}, ${Number(b.min_subtotal_egp) || 0},
                            ${b.starts_at || null}, ${b.ends_at || null}, ${b.max_uses ? Number(b.max_uses) : null}, false)`;
          await audit(sql, uid, 'promotion_create', { name: b.name_ar }, request);
          return json({ ok: true });
        }
        if (sub.startsWith('promotions/') && request.method === 'PATCH') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403);
          const id = sub.split('/')[1];
          const b = await request.json();
          if (typeof b.active !== 'boolean') return json({ error: 'bad_input' }, 400);
          await sql`UPDATE promotions SET active = ${b.active} WHERE id = ${id}`;
          await audit(sql, uid, b.active ? 'promotion_activate' : 'promotion_deactivate', { id }, request);
          return json({ ok: true });
        }

        // shipping fees
        if (sub === 'loyalty-rules' && request.method === 'GET') {
          const rows = await sql`SELECT * FROM loyalty_rules ORDER BY min_orders`;
          return json({ rules: rows });
        }
        if (sub === 'loyalty-rules' && request.method === 'POST') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const b = await request.json();
          if (!(Number(b.min_orders) >= 1) || !(Number(b.value) > 0) || !['percent','fixed'].includes(String(b.kind))) return json({ error: 'bad_rule' }, 400);
          const r = await sql`INSERT INTO loyalty_rules (min_orders, kind, value, note)
                              VALUES (${Number(b.min_orders)}, ${String(b.kind)}, ${Number(b.value)}, ${String(b.note || '').slice(0, 200)})
                              RETURNING id`;
          await audit(sql, uid, 'loyalty_rule_create', { min_orders: Number(b.min_orders) }, request);
          return json({ ok: true, id: r[0].id });
        }
        if (sub.startsWith('loyalty-rules/') && request.method === 'PATCH') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const id = sub.split('/')[1];
          const b = await request.json();
          const cur = await sql`SELECT * FROM loyalty_rules WHERE id = ${id}`;
          if (!cur[0]) return json({ error: 'not_found' }, 404);
          await sql`UPDATE loyalty_rules SET
                      min_orders = ${b.min_orders !== undefined ? Number(b.min_orders) : cur[0].min_orders},
                      kind = ${b.kind !== undefined ? String(b.kind) : cur[0].kind},
                      value = ${b.value !== undefined ? Number(b.value) : cur[0].value},
                      note = ${b.note !== undefined ? String(b.note).slice(0, 200) : cur[0].note},
                      active = ${b.active !== undefined ? !!b.active : cur[0].active}
                    WHERE id = ${id}`;
          await audit(sql, uid, 'loyalty_rule_update', { id }, request);
          return json({ ok: true });
        }
        if (sub.startsWith('loyalty-rules/') && request.method === 'DELETE') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403, {}, request);
          const id = sub.split('/')[1];
          await sql`DELETE FROM loyalty_rules WHERE id = ${id}`;
          await audit(sql, uid, 'loyalty_rule_delete', { id }, request);
          return json({ ok: true });
        }

        if (sub === 'shipping-fees' && request.method === 'GET') {
          const rows = await sql`SELECT * FROM shipping_fees ORDER BY governorate_ar`;
          return json({ fees: rows });
        }
        if (sub === 'shipping-fees' && request.method === 'PUT') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403);
          const b = await request.json();
          for (const f of (b.fees || [])) {
            await sql`INSERT INTO shipping_fees (governorate_ar, fee_egp, active)
                      VALUES (${String(f.governorate_ar)}, ${Number(f.fee_egp)}, ${f.active !== false})
                      ON CONFLICT (governorate_ar) DO UPDATE SET fee_egp = EXCLUDED.fee_egp, active = EXCLUDED.active`;
          }
          await audit(sql, uid, 'shipping_fees_update', { count: (b.fees || []).length }, request);
          return json({ ok: true });
        }

        // settings (payment config, flags, content)
        if (sub === 'settings' && request.method === 'GET') {
          const rows = await sql`SELECT key, value FROM store_settings`;
          const out = {};
          for (const r of rows) out[r.key] = r.value;
          return json({ settings: out });
        }
        if (sub === 'settings' && request.method === 'PUT') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403);
          const b = await request.json();
          for (const k of ['payment', 'flags', 'shipping', 'home_content', 'faqs', 'policies', 'contact']) {
            if (b[k] !== undefined) {
              await sql`INSERT INTO store_settings (key, value, updated_at) VALUES (${k}, ${b[k]}, now())
                        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
            }
          }
          await audit(sql, uid, 'settings_update', { keys: Object.keys(b) }, request);
          return json({ ok: true });
        }

        // customers
        if (sub === 'customers' && request.method === 'GET') {
          const rows = await sql`
            SELECT c.id, c.phone, c.name, c.governorate, c.city, c.created_at,
                   count(o.id)::int AS orders,
                   count(o.id) FILTER (WHERE o.status = 'delivered')::int AS delivered,
                   COALESCE(sum(o.total_egp) FILTER (WHERE o.status != 'cancelled'), 0)::int AS spent_egp,
                   max(o.created_at) AS last_order_at
            FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
            GROUP BY c.id ORDER BY last_order_at DESC NULLS LAST, c.created_at DESC LIMIT 500`;
          return json({ customers: rows });
        }
        if (sub.startsWith('customers/') && request.method === 'GET') {
          const id = sub.split('/')[1];
          const c = await sql`SELECT id, phone, name, governorate, city, address, created_at FROM customers WHERE id = ${id}`;
          if (!c[0]) return json({ error: 'not_found' }, 404);
          const orders = await sql`
            SELECT id, order_no, status, payment_method, payment_status, total_egp, delivery_egp, created_at,
                   (SELECT string_agg(oi.product_name_ar || ' ' || oi.size_ml || 'ml x' || oi.qty, '، ')
                    FROM order_items oi WHERE oi.order_id = o.id) AS items
            FROM orders o WHERE o.customer_id = ${id} ORDER BY o.created_at DESC LIMIT 100`;
          return json({ customer: c[0], orders });
        }

        // audit log (owner only)
        if (sub === 'audit-log' && request.method === 'GET') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403);
          const rows = await sql`
            SELECT a.id, a.action, a.detail, a.ip, a.created_at, u.email
            FROM admin_audit_log a LEFT JOIN admin_users u ON u.id = a.user_id
            ORDER BY a.created_at DESC LIMIT 300`;
          return json({ entries: rows });
        }

        // admin users + roles (owner only)
        if (sub === 'users' && request.method === 'GET') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403);
          const rows = await sql`SELECT id, email::text AS email, role, created_at FROM admin_users ORDER BY created_at`;
          return json({ users: rows });
        }
        if (sub === 'users' && request.method === 'POST') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403);
          const b = await request.json();
          const email = String(b.email || '').trim();
          const role = ['owner', 'staff'].includes(String(b.role)) ? String(b.role) : 'staff';
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'bad_email' }, 400);
          if (String(b.password || '').length < 10) return json({ error: 'weak_password' }, 400);
          const r = await sql`
            INSERT INTO admin_users (email, password_hash, role)
            VALUES (${email}, crypt(${String(b.password)}, gen_salt('bf')), ${role})
            ON CONFLICT (email) DO NOTHING RETURNING id`;
          if (!r[0]) return json({ error: 'email_taken' }, 409);
          await audit(sql, uid, 'admin_user_create', { email, role }, request);
          return json({ ok: true, id: r[0].id });
        }
        if (sub.startsWith('users/') && request.method === 'PATCH') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403);
          const id = sub.split('/')[1];
          const b = await request.json();
          if (id === String(uid) && b.role && b.role !== sess.role)
            return json({ error: 'cannot_change_own_role' }, 400);
          if (b.role) {
            if (!['owner', 'staff'].includes(String(b.role))) return json({ error: 'bad_role' }, 400);
            await sql`UPDATE admin_users SET role = ${String(b.role)} WHERE id = ${id}`;
          }
          if (b.password) {
            if (String(b.password).length < 10) return json({ error: 'weak_password' }, 400);
            await sql`UPDATE admin_users SET password_hash = crypt(${String(b.password)}, gen_salt('bf')) WHERE id = ${id}`;
            // force re-login on all sessions of that user
            await sql`DELETE FROM admin_sessions WHERE user_id = ${id}`;
          }
          await audit(sql, uid, 'admin_user_update', { id, fields: Object.keys(b) }, request);
          return json({ ok: true });
        }

        // reports: sales by date / product, orders by status
        if (sub === 'reports/sales' && request.method === 'GET') {
          const from = String(url.searchParams.get('from') || '').slice(0, 10);
          const to = String(url.searchParams.get('to') || '').slice(0, 10);
          const fromTs = /^\d{4}-\d{2}-\d{2}$/.test(from) ? from : '1970-01-01';
          const toTs = /^\d{4}-\d{2}-\d{2}$/.test(to) ? to + 'T23:59:59Z' : '2100-01-01';
          const byDate = await sql`
            SELECT date_trunc('day', o.created_at)::date::text AS day,
                   count(o.id)::int AS orders,
                   COALESCE(sum(o.total_egp), 0)::int AS revenue_egp
            FROM orders o WHERE o.status != 'cancelled'
              AND o.created_at >= ${fromTs} AND o.created_at <= ${toTs}
            GROUP BY 1 ORDER BY 1 DESC LIMIT 400`;
          const byProduct = await sql`
            SELECT oi.product_name_ar AS name, sum(oi.qty)::int AS qty,
                   sum(oi.qty * oi.unit_price_egp)::int AS revenue_egp
            FROM order_items oi JOIN orders o ON o.id = oi.order_id
            WHERE o.status != 'cancelled' AND o.created_at >= ${fromTs} AND o.created_at <= ${toTs}
            GROUP BY 1 ORDER BY revenue_egp DESC LIMIT 200`;
          const byStatus = await sql`
            SELECT status, count(*)::int AS n FROM orders
            WHERE created_at >= ${fromTs} AND created_at <= ${toTs}
            GROUP BY status ORDER BY n DESC`;
          return json({ from: fromTs, to: toTs, by_date: byDate, by_product: byProduct, by_status: byStatus });
        }
        if (sub === 'reports/export' && request.method === 'GET') {
          const kind = String(url.searchParams.get('kind') || 'sales_by_date');
          const from = String(url.searchParams.get('from') || '').slice(0, 10);
          const to = String(url.searchParams.get('to') || '').slice(0, 10);
          const fromTs = /^\d{4}-\d{2}-\d{2}$/.test(from) ? from : '1970-01-01';
          const toTs = /^\d{4}-\d{2}-\d{2}$/.test(to) ? to + 'T23:59:59Z' : '2100-01-01';
          let head = '', rows = [];
          if (kind === 'sales_by_product') {
            head = 'المنتج,الكمية,الإيراد (ج.م)';
            rows = (await sql`
              SELECT oi.product_name_ar AS name, sum(oi.qty)::int AS qty,
                     sum(oi.qty * oi.unit_price_egp)::int AS revenue_egp
              FROM order_items oi JOIN orders o ON o.id = oi.order_id
              WHERE o.status != 'cancelled' AND o.created_at >= ${fromTs} AND o.created_at <= ${toTs}
              GROUP BY 1 ORDER BY revenue_egp DESC LIMIT 1000`)
              .map(r => [r.name, r.qty, r.revenue_egp]);
          } else if (kind === 'orders') {
            head = 'رقم الطلب,التاريخ,العميل,التليفون,المحافظة,الحالة,الدفع,الإجمالي (ج.م)';
            rows = (await sql`
              SELECT order_no, created_at, customer_name, customer_phone, governorate, status, payment_method, total_egp
              FROM orders WHERE created_at >= ${fromTs} AND created_at <= ${toTs}
              ORDER BY created_at DESC LIMIT 5000`)
              .map(r => [r.order_no, new Date(r.created_at).toISOString().slice(0, 10), r.customer_name,
                         r.customer_phone, r.governorate, r.status, r.payment_method, r.total_egp]);
          } else {
            head = 'اليوم,عدد الطلبات,الإيراد (ج.م)';
            rows = (await sql`
              SELECT date_trunc('day', o.created_at)::date::text AS day,
                     count(o.id)::int AS orders, COALESCE(sum(o.total_egp), 0)::int AS revenue_egp
              FROM orders o WHERE o.status != 'cancelled'
                AND o.created_at >= ${fromTs} AND o.created_at <= ${toTs}
              GROUP BY 1 ORDER BY 1 DESC LIMIT 1000`)
              .map(r => [r.day, r.orders, r.revenue_egp]);
          }
          const escCsv = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
          const csv = '\uFEFF' + head + '\n' + rows.map(r => r.map(escCsv).join(',')).join('\n');
          await audit(sql, uid, 'report_export', { kind, from: fromTs, to: toTs }, request);
          return new Response(csv, { status: 200, headers: {
            ...CORS,
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="' + kind + '.csv"',
          } });
        }

        // analytics summary
        if (sub === 'analytics/summary' && request.method === 'GET') {
          const visits = await sql`SELECT count(*)::int AS n FROM analytics_events WHERE kind = 'visit'`;
          const topViewed = await sql`
            SELECT p.name_ar, count(*)::int AS n FROM analytics_events e JOIN products p ON p.id = e.product_id
            WHERE e.kind = 'product_view' GROUP BY p.name_ar ORDER BY n DESC LIMIT 10`;
          const topCart = await sql`
            SELECT p.name_ar, count(*)::int AS n FROM analytics_events e JOIN products p ON p.id = e.product_id
            WHERE e.kind = 'add_to_cart' GROUP BY p.name_ar ORDER BY n DESC LIMIT 10`;
          const topOrders = await sql`
            SELECT oi.product_name_ar, sum(oi.qty)::int AS n FROM order_items oi
            GROUP BY oi.product_name_ar ORDER BY n DESC LIMIT 10`;
          const orderStats = await sql`
            SELECT count(*)::int AS orders, COALESCE(avg(total_egp),0)::int AS avg_total,
                   COALESCE(sum(total_egp),0)::int AS revenue FROM orders WHERE status != 'cancelled'`;
          const topSearch = await sql`
            SELECT meta->>'q' AS q, count(*)::int AS n FROM analytics_events
            WHERE kind = 'search' AND meta->>'q' IS NOT NULL GROUP BY 1 ORDER BY n DESC LIMIT 10`;
          return json({ visits: visits[0].n, top_viewed: topViewed, top_cart: topCart,
                        top_ordered: topOrders, orders: orderStats[0], top_searches: topSearch });
        }
        // analytics reset: analytics_events only — never products, orders, prices or settings
        if (sub === 'analytics/reset' && request.method === 'POST') {
          if (!isOwner(sess)) return json({ error: 'owner_only' }, 403);
          const del = await sql`DELETE FROM analytics_events`;
          await audit(sql, uid, 'analytics_reset', { deleted: del.count }, request);
          return json({ ok: true, deleted: del.count });
        }
      }

      return json({ error: 'not_found' }, 404);
    } catch (err) {
      console.error('internal', String(err && err.message || err));
      return json({ error: 'internal' }, 500);
    } finally {
      await sql.end({ timeout: 5 });
    }
  },

  // daily supplier price sync (see wrangler.toml [triggers])
  async scheduled(event, env, ctx) {
    ctx.waitUntil(syncFeed(env.FEED_KV, async (u) => {
      const r = await fetch(u, { headers: { 'user-agent': 'fareed-calc-feed/1.0 (daily price sync; contact: owner)' } });
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }));
  },
};

// Security headers on every response (API + admin). The admin page also gets a CSP and anti-framing.
export default {
  async fetch(request, env, ctx) {
    const res = await handler.fetch(request, env, ctx);
    const h = new Headers(res.headers);
    h.set('X-Content-Type-Options', 'nosniff');
    h.set('Referrer-Policy', 'no-referrer');
    h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    h.set('Cross-Origin-Resource-Policy', 'cross-origin');
    h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (new URL(request.url).pathname === '/admin') {
      h.set('X-Frame-Options', 'DENY');
      h.set('Cache-Control', 'no-store');
      h.set('Content-Security-Policy', "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://wa.me; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    }
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  },
  scheduled: handler.scheduled,
};
