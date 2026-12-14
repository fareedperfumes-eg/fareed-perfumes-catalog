// DRAFT — NOT WIRED, NOT SAFE YET.
// boot.js defines window.PADJ (ap()), and c5o applies it to EVERY price. A
// table computed in Node without PADJ gives different numbers than the live
// page. The table must therefore be generated inside the page, with the real
// functions loaded, and diffed against them oil by oil before anything ships.
//
// Build the public price table: name -> [prices for every configuration the
// storefront can show]. Replaces the per-kilo cost that used to ship to the
// browser in catalog-core.js (TOILS + KMAP), oil-prices.json and
// supplier-additions.json.
//
// Slot order (must match assets/js/storefront-extras.js):
//   0 t35 f0   1 t35 f1   2 t5 f0   3 t5 f1   4 t10   5 s20   6 k20
//   7..11 tola sizes (TBOT order)
//
// The formulas below are copied verbatim from assets/js/catalog-core.js. If
// those change, this file changes with them, or the browser and the table
// disagree.
import fs from 'fs';

const ROOT = new URL('..', import.meta.url).pathname;
const read = p => fs.readFileSync(ROOT + p, 'utf8');
const core = read('assets/js/catalog-core.js');

// ---- formulas (verbatim from catalog-core.js) ----
function c5o(x, c) { var v = Math.ceil(x / 5) * 5; return typeof PADJ === 'function' ? PADJ(v, c) : v; }
function tsP(z, k, f) { var v = f ? (z == 5 ? 7.5 : 5.83) : 4.17; return c5o((z * 0.3 * 0.9 * k / 1000 + z * 0.7 * 0.13 + v) * 2.5, 'tester'); }
function tsP10f(k) { return c5o((10 * 0.3 * 0.9 * k / 1000 + 10 * 0.7 * 0.13 + 13.33) * 2.5, 'tester'); }
function kP(k) { return c5o((20 * k / 1000 + 10) * 2.5, 'card'); }
function sP(k) { return c5o((20 * 0.3 * 0.9 * k / 1000 + 14 * 0.13 + 17.5) * 2.5, 'spray'); }
function tP(kg, j) { return c5o((TBOT[j][1] * kg / 1000 + TBOT[j][2]) * 2.5, 'tola'); }

// ---- data lifted out of the current sources ----
const mToils = core.match(/var TOILS=(\[\[[\s\S]*?\]\]);/);
const mKmap = core.match(/KMAP=\{([^}]*)\}/);
const mTbot = core.match(/TBOT=(\[\[[\s\S]*?\]\]);/);
const jparse = t => JSON.parse(t.replace(/'/g, '"'));
const TOILS = mToils ? jparse(mToils[1]) : [];
const TBOT = jparse(mTbot[1]);
const KMAP = {};
if (mKmap) for (const p of mKmap[1].split(',')) { const [i, v] = p.split(':'); if (i !== undefined) KMAP[+i] = +v; }

const oilPrices = JSON.parse(read('assets/data/oil-prices.json'));
const supplier = JSON.parse(read('assets/data/supplier-additions.json'));

// kg per oil name: the live override wins, then the inline list, then supplier rows
const kg = new Map();
for (const [n, v] of TOILS) kg.set(n, +v);
for (const [n, v] of Object.entries(oilPrices)) kg.set(n, +v);
for (const r of supplier) if (r && r.n && +r.kg > 0 && !kg.has(r.n)) kg.set(r.n, +r.kg);

function prices(k) {
  return [tsP(3.5, k, 0), tsP(3.5, k, 1), tsP(5, k, 0), tsP(5, k, 1),
    tsP10f(k), sP(k), kP(k), ...TBOT.map((_, j) => tP(k, j))];
}

const table = {};
let zero = 0;
for (const [n, k] of kg) {
  if (!(k > 0)) { zero++; continue; }
  table[n] = prices(k);
}
const out = JSON.stringify(table);
fs.writeFileSync(ROOT + 'assets/data/price-table.json', out);

console.log('oils in table:', Object.keys(table).length, '| zero/absent cost skipped:', zero);
console.log('price-table.json bytes:', out.length);
console.log('sample:', Object.keys(table)[0], JSON.stringify(table[Object.keys(table)[0]]));
console.log('sanity k=5850:', JSON.stringify(prices(5850)));
