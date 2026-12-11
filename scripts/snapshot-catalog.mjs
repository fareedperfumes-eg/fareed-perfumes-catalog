#!/usr/bin/env node
// scripts/snapshot-catalog.mjs — build the static catalog.json fallback snapshot.
// Two modes:
//   --from-repo   build from the D array in index.html (no Supabase needed; initial snapshot)
//   (default)     fetch published rows from Supabase PostgREST.
//                 Env: SUPABASE_URL, SUPABASE_ANON_KEY (publishable anon key only, never a service key).
// Output: catalog.json at repo root (committed; the storefront falls back to it if Supabase is down).
import { readFileSync, writeFileSync } from 'fs';
import { pageSource } from './page-source.mjs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fromRepo = process.argv.includes('--from-repo');

function extractD(html) {
  const m = html.match(/var PH="(\d+)",D=\[/);
  if (!m) throw new Error('D array not found');
  const start = m.index + m[0].length - 1;
  let depth = 0, end = -1, inStr = false, esc = false, q = '';
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === q) inStr = false; }
    else if (c === '"' || c === "'") { inStr = true; q = c; }
    else if (c === '[') depth++;
    else if (c === ']') { depth--; if (!depth) { end = i; break; } }
  }
  return { PH: m[1], D: JSON.parse(html.slice(start, end + 1)) };
}

let out;
if (fromRepo) {
  const { PH, D } = extractD(pageSource(root));
  out = {
    source: 'repo',
    generated_at: new Date().toISOString(),
    whatsapp: PH,
    products: D.map((x, i) => ({ slug: 'p' + (i + 1), sort_order: i, ...x }))
  };
} else {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('set SUPABASE_URL and SUPABASE_ANON_KEY (anon/publishable key only)');
  const qs = 'select=slug,sort_order,name_ar,name_en,inspired_by,gender,family,notes_ar,persona_ar,when_ar,personality_ar,search_text,scent_vector,image_path,gallery,product_prices(size_ml,tier,price_egp,range_max_egp)&active=eq.true&order=sort_order.asc';
  const r = await fetch(url.replace(/\/$/, '') + '/rest/v1/products?' + qs, {
    headers: { apikey: key, Authorization: 'Bearer ' + key }
  });
  if (!r.ok) throw new Error('PostgREST ' + r.status + ': ' + (await r.text()).slice(0, 300));
  const rows = await r.json();
  const s = await fetch(url.replace(/\/$/, '') + '/rest/v1/settings?key=eq.whatsapp_number&select=value', {
    headers: { apikey: key, Authorization: 'Bearer ' + key }
  });
  const whatsapp = s.ok ? (await s.json())[0]?.value : null;
  out = {
    source: 'supabase',
    generated_at: new Date().toISOString(),
    whatsapp,
    products: rows.map(p => ({
      slug: p.slug, sort_order: p.sort_order,
      n: p.name_ar, o: p.inspired_by, g: p.gender, f: p.family, no: p.notes_ar,
      wh: p.persona_ar, wn: p.when_ar, pe: p.personality_ar, s: p.search_text,
      v: p.scent_vector, im: p.image_path, gl: p.gallery,
      p: Object.fromEntries([30, 50, 100].map(sz => [String(sz), [0, 1].map(t => {
        const row = (p.product_prices || []).find(r2 => r2.size_ml === sz && r2.tier === (t ? 'lux' : 'reg'));
        if (!row) throw new Error(p.slug + ' missing price ' + sz + '/' + t);
        return row.range_max_egp ? row.price_egp + '–' + row.range_max_egp : String(row.price_egp);
      })]))
    }))
  };
}
if (!out.products.length) throw new Error('snapshot would be empty — refusing to write');
writeFileSync(join(root, 'catalog.json'), JSON.stringify(out), 'utf8');
console.log('catalog.json written:', out.products.length, 'products, source=' + out.source);
