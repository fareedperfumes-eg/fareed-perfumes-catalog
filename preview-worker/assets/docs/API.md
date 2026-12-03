# API.md — Stage 3 API Design (PROPOSAL, not adopted)

Status: proposal. Runtime target: Cloudflare Workers free tier (100k req/day, static
assets free) or Supabase Edge Functions if the owner picks Supabase. Same HTTP surface
either way. Database per docs/DATABASE.md.

Auth model
- Public endpoints: read-only, rate-limited per IP, cache-friendly.
- Admin endpoints: session cookie (HttpOnly, Secure, SameSite=Lax) from admin login;
  argon2id password hashes; lockout after 5 failed attempts; sessions expire in 12h.
- Webhook/ERP endpoints: bearer token per integration, scoped read-only by default.
- CORS: locked to the storefront origin. No wildcard.

Public (no auth)
- GET  /api/v1/products?family=&gender=&q=&cursor=     list active products + prices
- GET  /api/v1/products/:slug                          one product, prices, approved reviews
- GET  /api/v1/catalog.json                            full feed, ETag + 5-min cache (replaces the baked file)
- POST /api/v1/orders                                  create order from cart; validates prices server-side,
                                                       applies coupon, returns order_no + WhatsApp deep link.
                                                       Until this is proven end to end the storefront keeps
                                                       WhatsApp as the order channel.
- POST /api/v1/reviews                                 submit review -> status pending (never auto-published)
- POST /api/v1/events                                  analytics ingest (page/product/cart events), 1 kb cap

Admin (session auth)
- POST /api/v1/admin/login, /api/v1/admin/logout
- GET/POST/PATCH/DELETE /api/v1/admin/products[/:id]   catalog CRUD incl. prices
- GET/PATCH /api/v1/admin/orders[/:id]                 status flow new->confirmed->preparing->shipped->delivered/cancelled
- GET/POST/PATCH /api/v1/admin/coupons                 coupon management (mirrors frontend engine rules)
- GET/PATCH /api/v1/admin/reviews                      moderation queue approve/reject
- GET /api/v1/admin/analytics/summary                  counts by kind/day, top products, conversion
- GET /api/v1/export/:table.csv                        ERP export (products, orders, order_items, customers)

Conventions
- JSON in/out, UTF-8, Arabic content stored as-is.
- Errors: {error:{code,message}} with 4xx/5xx; no stack traces, no internals.
- Cursor pagination: ?cursor=<uuid>&limit<=100, response carries next_cursor.
- Versioned under /api/v1; breaking changes get /api/v2, v1 stays live for ERP.

OWASP checklist (verify before go-live)
- Parameterized queries only (no string-built SQL).
- Server-side price/coupon validation; never trust client totals.
- Rate limits: 100 req/min/IP public, 5 login attempts/15 min.
- Security headers: CSP, X-Content-Type-Options, Referrer-Policy, HSTS.
- Secrets only in Worker secrets / env vars, never in repo (SECRETS_INVENTORY.md policy).
- Audit log on admin writes (who/when/what) -> analytics_events kind='admin_audit'.
