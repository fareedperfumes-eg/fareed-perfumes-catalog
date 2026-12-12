// Price guard: an oil priced under 10% of the median price of the list it came
// from is almost always a parse artifact or a header row, not a real price.
// Those items stay in the data but are hidden from the calculator, and are
// written to assets/data/price-suspects.json so the owner can see them.
//   node scripts/price_guard.mjs
import fs from 'fs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const addPath = 'assets/data/supplier-additions.json';
const add = read(addPath);
const feed = read('assets/data/feed-catalog.json');
const norm = (s) => String(s || '').replace(/[\u064B-\u065F\u0670]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
// median per source group, from the rows we already store
const groups = new Map();
const push = (g, p) => { if (!(p > 0)) return; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(p); };
feed.forEach((x) => push('feed', +x.kg || 0));
add.forEach((x) => push(String(x.src || 'add'), +x.kg || 0));
const med = new Map([...groups].map(([g, v]) => [g, median(v)]));
const suspects = [];
add.forEach((x) => {
  const p = +x.kg || 0;
  const m = med.get(String(x.src || 'add')) || 0;
  const bad = p > 0 && m > 0 && p < m * 0.1;
  if (bad) { x.hidden = 1; suspects.push({ n: x.n, kg: p, src: x.src, listMedian: m, ratio: +(p / m).toFixed(4) }); }
  else delete x.hidden;
});
const header = add.filter((x) => /^اسعار العطور/.test(String(x.n || '')));
fs.writeFileSync(path.join(root, addPath), JSON.stringify(add));
fs.writeFileSync(path.join(root, 'assets/data/price-suspects.json'), JSON.stringify(suspects, null, 1));
console.log('suspects', suspects.length, 'header rows', header.length, 'medians', JSON.stringify([...med].slice(0, 4)));
