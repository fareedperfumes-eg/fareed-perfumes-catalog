// Builds preview-worker/assets: a full copy of the site plus one visible line at
// the top of the page saying it is a preview that reads the real store data.
//   node scripts/build_preview.mjs
// Then: cd preview-worker && npx wrangler deploy
import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'preview-worker', 'assets');
const SKIP = new Set(['.git', 'node_modules', 'preview-worker', 'tmp', '__pycache__', '.wrangler']);

const ver = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(root, 'v.json'), 'utf8')).v || ''; } catch { return ''; }
})();

const BANNER =
  '<div id="prev-banner" style="position:sticky;top:0;z-index:2147483000;background:#8a6a14;color:#fff;' +
  'font:600 13px/1.7 Tahoma,Arial,sans-serif;text-align:center;direction:rtl;padding:10px 14px;' +
  'letter-spacing:.2px">نسخة عرض — بتقرا من بيانات المتجر الحقيقية. أي تعديل أو طلب من هنا مش بيوصل للمتجر الحقيقي' +
  (ver ? ' <span style="opacity:.85;font-weight:400">· الإصدار ' + ver + '</span>' : '') +
  '</div>';

function copy(src, dst) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    if (SKIP.has(path.basename(src))) return 0;
    fs.mkdirSync(dst, { recursive: true });
    let n = 0;
    for (const e of fs.readdirSync(src)) n += copy(path.join(src, e), path.join(dst, e));
    return n;
  }
  if (/\.(log|pyc)$/.test(src) || path.basename(src) === '.DS_Store') return 0;
  fs.copyFileSync(src, dst);
  return 1;
}

fs.rmSync(out, { recursive: true, force: true });
const files = copy(root, out);

// Point the storefront's API calls at the preview's own origin, where the worker
// proxies reads to the real API and refuses writes. /admin keeps its real link.
const HOST = 'https://fareed-store-api.engsalaheldinahmed.workers.dev';
const API = HOST + '/api/';
const NEVER = new RegExp(HOST.replace(/\./g, '\\.') + '(?!\\/admin)', 'g');
let rewired = 0;
(function rewire(d) {
  for (const e of fs.readdirSync(d)) {
    const p = path.join(d, e), st = fs.statSync(p);
    if (st.isDirectory()) { rewire(p); continue; }
    if (!/\.(js|html)$/.test(p)) continue;
    const t = fs.readFileSync(p, 'utf8');
    if (!t.includes(HOST)) continue;
    fs.writeFileSync(p, t.split(API).join('/api/').replace(NEVER, ''));
    rewired++;
  }
})(out);

const idx = path.join(out, 'index.html');
let html = fs.readFileSync(idx, 'utf8');
if (!html.includes('id="prev-banner"')) {
  const i = html.indexOf('<body>');
  if (i < 0) throw new Error('no <body> in index.html');
  html = html.slice(0, i + '<body>'.length) + '\n' + BANNER + html.slice(i + '<body>'.length);
  fs.writeFileSync(idx, html);
}

let bytes = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d)) {
    const p = path.join(d, e), s = fs.statSync(p);
    if (s.isDirectory()) walk(p); else bytes += s.size;
  }
})(out);

console.log('preview built:', files, 'files,', (bytes / 1048576).toFixed(1), 'MiB, version', ver || '(none)');
console.log('api calls rewired to preview origin in', rewired, 'files');
console.log('banner in index.html:', fs.readFileSync(idx, 'utf8').includes('id="prev-banner"'));
