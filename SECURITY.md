# SECURITY — Fareed Perfumes Catalog

Last updated: 2026-12-07

## Anti-framing on the static store (2026-12-07)

GitHub Pages cannot send HTTP response headers, and `frame-ancestors` is ignored in `<meta>`, so the storefront carries an in-page guard instead: if the page is loaded inside a frame it tries to break out to its own URL, and if the browser blocks that it hides its content entirely. A framed copy therefore cannot be clickjacked.

This is a mitigation, not a header. A header-level guarantee (`X-Frame-Options: DENY` / `Content-Security-Policy: frame-ancestors 'none'`) needs a host that can send headers, such as the Cloudflare Worker deployment of this repo.

## Current state (static stage)

- No secrets, tokens or keys in the repo or the frontend. Verified before every push.
- GitHub access for automation uses short-lived classic tokens (7-day expiry, `repo`+`workflow` scope), created per push session and deleted immediately after; deletion is re-verified on the token list.
- Customer PII is minimal by design: name/address/phone are typed by the customer and leave only inside the WhatsApp message they send themselves. Nothing is transmitted to any server — there is no server.
- The owner's area and the encrypted payload in the owner's wider ecosystem are out of scope and untouched.
- Secrets for the project live in the owner's vault; the recovery code exists only in a local file destined for encrypted Drive upload. Neither is ever printed or sent in chat. See SECRETS_INVENTORY.md (names and locations only, never values).

## Queued for the backend stage

- Full OWASP audit (XSS, injection, authz, rate limits, secrets handling) before the admin panel and API ship.
- Supabase/Neon/Workers keys will be stored as CI secrets and in the vault, never in the repo.
- Reviews, analytics and order tracking will be built on real data only; no synthetic content.

## Reporting

Security concerns go to the project owner directly. If Drive/GitHub access is ever unavailable, say so and never claim an upload or publish happened.
