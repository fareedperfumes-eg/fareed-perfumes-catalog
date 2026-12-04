// Pure helpers for admin price tools. No I/O, so they can be tested without a database.
// Prices are whole EGP. Bulk updates round UP to the next 5, the same rule the price formula uses.

export function roundUp5(n) {
  return Math.ceil(Math.round(Number(n) * 100) / 100 / 5) * 5;
}

// mode: 'percent' (e.g. 10 = +10%, -10 = -10%) or 'fixed' (EGP added, may be negative).
// Returns { ok, error?, changes: [{ id, old, new }] } and never produces a price below 5.
export function planBulkPrice(rows, { mode, amount }) {
  const a = Number(amount);
  if (mode !== 'percent' && mode !== 'fixed') return { ok: false, error: 'mode must be percent or fixed' };
  if (!Number.isFinite(a) || a === 0) return { ok: false, error: 'amount must be a non-zero number' };
  if (mode === 'percent' && (a < -90 || a > 300)) return { ok: false, error: 'percent out of range (-90..300)' };
  if (mode === 'fixed' && Math.abs(a) > 5000) return { ok: false, error: 'fixed amount out of range' };
  const changes = [];
  for (const r of rows) {
    const old = Number(r.price_egp);
    if (!(old > 0)) continue; // never touch unpriced rows
    const raw = mode === 'percent' ? old * (1 + a / 100) : old + a;
    const nw = Math.max(5, roundUp5(raw));
    if (nw !== old) changes.push({ id: r.id, product_id: r.product_id, size_ml: r.size_ml, tier: r.tier, old, new: nw });
  }
  return { ok: true, changes };
}

// Promotion eligibility. A promotion only applies when it is active, inside its dates,
// above the minimum subtotal, under its usage limit, and (if it lists products) the cart has one.
export function promoApplies(p, { now = new Date(), subtotal = 0, productIds = [], usedCount = 0 } = {}) {
  if (!p || p.active !== true) return false;
  if (p.starts_at && new Date(p.starts_at) > now) return false;
  if (p.ends_at && new Date(p.ends_at) < now) return false;
  if (Number(subtotal) < Number(p.min_subtotal_egp || 0)) return false;
  if (p.max_uses != null && usedCount >= p.max_uses) return false;
  if (Array.isArray(p.product_ids) && p.product_ids.length && !productIds.some(id => p.product_ids.includes(id))) return false;
  return true;
}

// Discount amount in EGP, never more than the subtotal. Only the kinds the admin can create.
export function promoDiscount(p, subtotal) {
  const s = Number(subtotal);
  let d = 0;
  if (p.kind === 'percent') d = Math.round((s * Number(p.value)) / 100);
  else if (p.kind === 'fixed') d = Number(p.value);
  return Math.max(0, Math.min(d, s));
}

// ---- Store-wide percent adjustment (owner only, see /api/admin/products/price-adjust) ----
// A step is stored as integer hundredths of a percent (10% = 1000, -5.5% = -550), so there is no float drift.
// New price = old * (1 + pct/100), rounded UP to the next 5 EGP, never below 5. Rows priced 0 are never touched.
// The storefront (index.html, PADJ) and the SQL UPDATE in the worker implement exactly this arithmetic.
export function pctToHundredths(pct) {
  const n = Number(pct);
  if (!Number.isFinite(n) || n === 0) return null;
  const h = Math.round(n * 100);
  if (Math.abs(n * 100 - h) > 1e-6) return null; // at most 2 decimals
  if (h < -9000 || h > 30000) return null;       // -90% .. +300%
  return h;
}
export function adjustPrice(old, hundredths) {
  const o = Number(old);
  if (!(o > 0)) return o;
  return Math.max(5, Math.ceil((o * (10000 + hundredths)) / 50000) * 5);
}
export function applySteps(old, steps) {
  let v = Number(old);
  for (const s of steps || []) v = adjustPrice(v, s);
  return v;
}
