// feed.js — Halim Group supplier feed scraper + diff.
// Runs inside the worker cron (daily) and is node-testable locally.
// Respectful by design: 12 pages total, sequential, with a delay between each.

export const HALIM_HOUSES = [
  { slug: 'argeville',         co: 'أرجيفيل Argeville' },
  { slug: 'givaudan',          co: 'جيفودان GIVAUDAN' },
  { slug: 'mane',              co: 'مان MANE' },
  { slug: 'technicoflor',      co: 'تكنيكو فلور TechnicoFlor' },
  { slug: 'luzi',              co: 'لوزي LUZI' },
  { slug: 'bell',              co: 'بيل Bell' },
  { slug: 'general-aromatic',  co: 'جنرال أروماتيك General Aromatic' },
  { slug: 'aromatic',          co: 'أروماتك Aromatic' },
  { slug: 'essences-parfums',  co: 'إيسنسز آند بارفان Essences & Parfums' },
  { slug: 'sfa',               co: 'إس إف إيه SFA' },
  { slug: 'romessence',        co: 'روميسنس Romessence' },
  { slug: 'lutus',             co: 'لوتس LUTUS' },
];

const LI_RE = /<li class="orow"[\s\S]*?<\/li>/g;

function unesc(t) {
  return t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"');
}
function grab(re, s) { const m = re.exec(s); return m ? unesc(m[1]).trim() : ''; }

export function parseHousePage(html, coLabel) {
  const rows = [];
  const blocks = html.match(LI_RE) || [];
  for (const b of blocks) {
    const price = parseInt(grab(/data-p="(\d+)"/, b) || '0', 10);
    if (!price) continue;
    const code = grab(/<code>([^<]*)<\/code>/, b);
    const nameAr = grab(/<small[^>]*>([^<]*)<\/small>/, b);
    // Arabic brand label (data-x) preferred to match the baked calc lists; fallback to the Latin reference
    const brand = grab(/data-x="([^"]*)"/, b) || grab(/<i>([^<]*)<\/i>/, b);
    if (!nameAr) continue;
    let label = nameAr + (brand ? ' — ' + brand : '');
    if (code) label += ' · ' + code;
    rows.push([label, coLabel, price]);
  }
  return rows;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// fetchFn: (url) => Promise<string html>; delayMs between houses.
export async function scrapeHalim(fetchFn, delayMs = 2000) {
  const all = [];
  const houses = {};
  const errors = [];
  for (const h of HALIM_HOUSES) {
    const url = 'https://halimperfumes.com/en/brands/' + h.slug + '/';
    try {
      const html = await fetchFn(url);
      const rows = parseHousePage(html, h.co);
      if (rows.length < 20) throw new Error('too few rows: ' + rows.length);
      houses[h.co] = rows.length;
      all.push(...rows);
    } catch (e) {
      errors.push(h.slug + ': ' + (e && e.message ? e.message : String(e)));
    }
    await sleep(delayMs);
  }
  return { rows: all, houses, errors };
}

// diff new rows vs previous snapshot. Snapshots store {name-brand|co: sorted price[]}
// so same-name variants (different codes/grades) match as multisets: identical data -> zero changes.
export function diffRows(rows, prevSnap) {
  const next = {};
  for (const [label, co, price] of rows) {
    const k = label.split(' · ')[0] + '|' + co;
    (next[k] = next[k] || []).push(price);
  }
  for (const k of Object.keys(next)) next[k].sort((a, b) => a - b);
  const ch = { 'new': 0, up: 0, down: 0, gone: 0, examples: [] };
  const keys = new Set([...Object.keys(next), ...(prevSnap ? Object.keys(prevSnap) : [])]);
  for (const k of keys) {
    const o = ((prevSnap && prevSnap[k]) || []).slice().sort((a, b) => a - b);
    const n = next[k] || [];
    const goneP = [], newP = [];
    let i = 0, j = 0;
    while (i < o.length && j < n.length) {
      if (o[i] === n[j]) { i++; j++; }
      else if (o[i] < n[j]) { goneP.push(o[i]); i++; }
      else { newP.push(n[j]); j++; }
    }
    while (i < o.length) goneP.push(o[i++]);
    while (j < n.length) newP.push(n[j++]);
    const pairs = Math.min(goneP.length, newP.length);
    for (let p = 0; p < pairs; p++) {
      if (newP[p] > goneP[p]) ch.up++; else ch.down++;
      if (ch.examples.length < 12) ch.examples.push(k.split('|')[0] + ': ' + goneP[p] + ' \u2190 ' + newP[p]);
    }
    ch.gone += goneP.length - pairs;
    ch['new'] += newP.length - pairs;
  }
  return { changes: ch, snapshot: next };
}

export function arabicDate(d) {
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return d.getUTCDate() + ' ' + months[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
}

// ---- Bukhari (elbokhary-list.elazeezy.workers.dev) ----
// Public Firestore behind their price-list site; config is published in their page source.
const BKH_KEY = 'AIzaSyCynpLFPe5mZCDGuphd7pgyqMUtrgnZ33s';
const BKH_BASE = 'https://firestore.googleapis.com/v1/projects/elbokhary-b33c3/databases/(default)/documents/system/';

function fsVal(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return parseInt(v.integerValue, 10);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fsVal);
  if ('mapValue' in v) {
    const o = {};
    for (const k of Object.keys(v.mapValue.fields)) o[k] = fsVal(v.mapValue.fields[k]);
    return o;
  }
  return null;
}

export async function scrapeBukhari(fetchFn) {
  const meta = JSON.parse(await fetchFn(BKH_BASE + 'bukhari_meta?key=' + BKH_KEY));
  const m = {};
  for (const k of Object.keys(meta.fields)) m[k] = fsVal(meta.fields[k]);
  const chunks = m.productChunkCount || 0;
  if (!chunks) throw new Error('no chunks');
  const rows = [];
  const houses = {};
  for (let i = 0; i < chunks; i++) {
    const doc = JSON.parse(await fetchFn(BKH_BASE + 'bukhari_chunk_' + i + '?key=' + BKH_KEY));
    const items = fsVal(doc.fields.items) || [];
    for (const it of items) {
      if (!it.name || !it.price || !it.companyName) continue;
      let label = it.name.trim() + (it.brand ? ' — ' + it.brand.trim() : '');
      const code = (it.code || '').trim();
      if (code) label += ' · ' + code;
      if (it.inStock === false) continue; // skip items the supplier lists as out of stock
      rows.push([label, it.companyName.trim(), it.price]);
      houses[it.companyName.trim()] = (houses[it.companyName.trim()] || 0) + 1;
    }
  }
  if (rows.length < 3000) throw new Error('too few rows: ' + rows.length);
  return { rows, houses, updatedAt: m.updatedAt || 0 };
}

// ---- worker-side sync (cron) ----
// Each supplier is independent: a failed supplier never touches the others' data.
// Snapshots and diffs are per supplier; keys avoid codes so label tweaks don't churn.
export async function syncFeed(kv, fetchFn, delayMs = 2000) {
  const now = new Date();
  const prevFeedRaw = await kv.get('feed:suppliers');
  const feed = prevFeedRaw ? JSON.parse(prevFeedRaw) : { v: 2, ts: 0, ar: '', suppliers: {} };
  const prevMetaRaw = await kv.get('feed:suppliers:meta');
  const prevMeta = prevMetaRaw ? JSON.parse(prevMetaRaw) : null;

  const changes = {};
  const status = {};
  let successes = 0;

  const SUPPLIERS = [
    {
      name: 'حليم جروب',
      snapKey: 'feed:snapshot:halim',
      legacySnapKey: 'feed:snapshot', // seeded halim snapshot (keys include codes)
      run: async () => {
        const r = await scrapeHalim(fetchFn, delayMs);
        if (r.errors.length) throw new Error(r.errors.join('; '));
        return r;
      },
    },
    {
      name: 'البخاري',
      snapKey: 'feed:snapshot:bukhari',
      run: async () => scrapeBukhari(fetchFn),
    },
  ];

  for (const sup of SUPPLIERS) {
    try {
      const { rows, houses } = await sup.run();
      let snapRaw = await kv.get(sup.snapKey);
      if (!snapRaw && sup.legacySnapKey) snapRaw = await kv.get(sup.legacySnapKey);
      const prevSnap = snapRaw ? JSON.parse(snapRaw) : null;
      const { changes: ch, snapshot } = diffRows(rows, prevSnap);
      feed.suppliers[sup.name] = { rows, houses };
      await kv.put(sup.snapKey, JSON.stringify(snapshot));
      changes[sup.name] = ch;
      status[sup.name] = { ok: true, n: rows.length, at: now.toISOString() };
      successes++;
    } catch (e) {
      status[sup.name] = { ok: false, error: String(e && e.message || e), at: now.toISOString() };
      if (prevMeta && prevMeta.changes && prevMeta.changes[sup.name]) changes[sup.name] = prevMeta.changes[sup.name];
    }
  }

  if (!successes) {
    const meta = { ok: true, v: 2, ts: feed.ts, ar: feed.ar, n: 0, changes, last_error: { at: now.toISOString(), status } };
    await kv.put('feed:suppliers:meta', JSON.stringify(meta));
    return { ok: false, status };
  }

  feed.ts = now.getTime();
  feed.ar = arabicDate(now);
  feed.changes = changes;
  const total = Object.values(feed.suppliers).reduce((a, s) => a + s.rows.length, 0);
  const meta = { ok: true, v: 2, ts: feed.ts, ar: feed.ar, n: total, changes, first: !prevMeta, status };
  await kv.put('feed:suppliers', JSON.stringify(feed));
  await kv.put('feed:suppliers:meta', JSON.stringify(meta));

  const histRaw = await kv.get('feed:history');
  const hist = histRaw ? JSON.parse(histRaw) : [];
  const summ = {};
  for (const name of Object.keys(changes)) {
    const c = changes[name];
    summ[name] = { new: c['new'], up: c.up, down: c.down, gone: c.gone };
  }
  hist.unshift({ ts: feed.ts, ar: feed.ar, n: total, by_supplier: summ, examples: Object.values(changes).flatMap(c => (c.examples || []).slice(0, 4)).slice(0, 8), status });
  await kv.put('feed:history', JSON.stringify(hist.slice(0, 30)));
  return { ok: true, n: total, status, changes: summ };
}

// --- supplies store (M11): customer-facing oil search with margin-inclusive prices.
// Wholesale supplier prices NEVER leave the worker: only c5(price*2.5) display prices.
function nzAr(t) {
  return (t || '').replace(/[\u064B-\u0652\u0670]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0629/g, '\u0647').replace(/\u0649/g, '\u064A')
    .toLowerCase();
}
export function searchSupplyOils(feed, q, limit) {
  const nq = nzAr(q).split(/\s+/).filter(Boolean);
  if (!nq.length) return [];
  const out = [];
  for (const sup of Object.keys(feed.suppliers || {})) {
    const rows = (feed.suppliers[sup] && feed.suppliers[sup].rows) || [];
    for (const [label, co, price] of rows) {
      const nl = nzAr(label) + ' ' + nzAr(co);
      if (!nq.every((w) => nl.includes(w))) continue;
      out.push([label, co, Math.ceil(price * 2.5 / 5) * 5]);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
