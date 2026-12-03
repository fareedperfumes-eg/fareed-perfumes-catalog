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

// diff new rows vs previous snapshot {key: price}; key = label + '|' + co
export function diffRows(rows, prevSnap) {
  const next = {};
  const ch = { 'new': 0, up: 0, down: 0, gone: 0, examples: [] };
  for (const [label, co, price] of rows) {
    const k = label + '|' + co;
    next[k] = price;
    const old = prevSnap ? prevSnap[k] : undefined;
    if (old === undefined) {
      ch['new']++;
    } else if (old !== price) {
      if (price > old) ch.up++; else ch.down++;
      if (ch.examples.length < 12) ch.examples.push(label + ': ' + old + ' ← ' + price);
    }
  }
  if (prevSnap) {
    for (const k of Object.keys(prevSnap)) {
      if (!(k in next)) ch.gone++;
    }
  }
  return { changes: ch, snapshot: next };
}

export function arabicDate(d) {
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return d.getUTCDate() + ' ' + months[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
}

// ---- worker-side sync (cron) ----
// Only a full 12-house scrape replaces the live feed; partial scrapes keep the
// last good feed and just record the failure in meta (downtime-tolerant).
export async function syncFeed(kv, fetchFn, delayMs = 2000) {
  const { rows, houses, errors } = await scrapeHalim(fetchFn, delayMs);
  const now = new Date();
  const prevMetaRaw = await kv.get('feed:suppliers:meta');
  const prevMeta = prevMetaRaw ? JSON.parse(prevMetaRaw) : null;

  if (errors.length) {
    const meta = {
      ok: true, v: 2,
      ts: prevMeta ? prevMeta.ts : 0,
      ar: prevMeta ? prevMeta.ar : '',
      n: prevMeta ? prevMeta.n : 0,
      changes: prevMeta ? prevMeta.changes : { new: 0, up: 0, down: 0, gone: 0, examples: [] },
      last_error: { at: now.toISOString(), errors },
    };
    await kv.put('feed:suppliers:meta', JSON.stringify(meta));
    return { ok: false, errors };
  }

  const prevSnapRaw = await kv.get('feed:snapshot');
  const prevSnap = prevSnapRaw ? JSON.parse(prevSnapRaw) : null;
  const { changes, snapshot } = diffRows(rows, prevSnap);

  const feed = {
    v: 2, ts: now.getTime(), ar: arabicDate(now),
    suppliers: { 'حليم جروب': { rows, houses } },
    changes,
  };
  const meta = {
    ok: true, v: 2, ts: feed.ts, ar: feed.ar, n: rows.length,
    changes, first: !prevMeta,
  };
  await kv.put('feed:suppliers', JSON.stringify(feed));
  await kv.put('feed:suppliers:meta', JSON.stringify(meta));
  await kv.put('feed:snapshot', JSON.stringify(snapshot));

  const histRaw = await kv.get('feed:history');
  const hist = histRaw ? JSON.parse(histRaw) : [];
  hist.unshift({ ts: feed.ts, ar: feed.ar, n: rows.length, new: changes['new'], up: changes.up, down: changes.down, gone: changes.gone, examples: changes.examples.slice(0, 5) });
  await kv.put('feed:history', JSON.stringify(hist.slice(0, 30)));
  return { ok: true, n: rows.length, changes };
}
