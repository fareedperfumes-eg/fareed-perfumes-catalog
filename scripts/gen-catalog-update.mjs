#!/usr/bin/env node
/**
 * يبني catalog-update.json من جدول المخزون في اللوحة.
 * التشغيل:  ADMIN_USER=... ADMIN_PASS=... node scripts/gen-catalog-update.mjs
 * قاعدة الأرقام: خانة فاضية = المقاس مش متتبَّع (مايتكتبش خالص). صفر = غير متاح.
 * لو الـAPI وقع أو رجّع صفر منتجات: السكربت يفشل ومايكتبش الملف.
 */
import fs from 'node:fs/promises';

const API = process.env.STORE_API || 'https://fareed-store-api.engsalaheldinahmed.workers.dev';
const USER = process.env.ADMIN_USER;
const PASS = process.env.ADMIN_PASS;
const OUT = new URL('../catalog-update.json', import.meta.url);
const SIZES = [30, 55, 110];

function die(msg) { console.error('FAILED: ' + msg); process.exit(1); }
if (!USER || !PASS) die('set ADMIN_USER and ADMIN_PASS');

const login = await fetch(API + '/api/admin/login', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: USER, password: PASS })
});
if (!login.ok) die('login failed: HTTP ' + login.status);

const raw = login.headers.getSetCookie ? login.headers.getSetCookie() : [login.headers.get('set-cookie') || ''];
const cookie = raw.map(c => String(c).split(';')[0]).filter(Boolean).join('; ');
if (!cookie) die('login returned no session cookie');

const res = await fetch(API + '/api/admin/products', { headers: { cookie } });
if (!res.ok) die('products failed: HTTP ' + res.status);
const body = await res.json();
const list = body.products || body;
if (!Array.isArray(list) || !list.length) die('API returned no products; refusing to write an empty file');

const sizes = {};
for (const p of list) {
  if (!Array.isArray(p.stock) || !p.stock.length) continue;  // مفيش صف = مش متتبَّع
  const m = {};
  for (const s of p.stock) {
    const ml = Number(s.size_ml);
    if (!SIZES.includes(ml)) continue;
    if (s.on_hand === null || s.on_hand === '') continue;    // فاضي = مش متتبَّع
    m[String(ml)] = Number(s.on_hand);
  }
  if (Object.keys(m).length) sizes[p.name_ar] = m;
}

const doc = { generated_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), sizes };
await fs.writeFile(OUT, JSON.stringify(doc, null, 1) + '\n');

const cells = Object.values(sizes).reduce((a, v) => a + Object.keys(v).length, 0);
const zeros = Object.values(sizes).reduce((a, v) => a + Object.values(v).filter(x => x === 0).length, 0);
console.log('wrote ' + OUT.pathname + ': ' + Object.keys(sizes).length + ' products, ' + cells + ' sizes, ' + zeros + ' at zero');
