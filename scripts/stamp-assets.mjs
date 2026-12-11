// Stamps every local static-asset URL in the HTML with a content hash, so a
// changed file gets a new URL and no browser keeps serving the old one.
//   node scripts/stamp-assets.mjs
// Runs in CI after checkout and before the Pages upload; v.json is left alone
// because it is the thing that reports the version.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

// Asset files whose content decides their URL.
const ASSET_DIRS = ['assets'];
const ASSET_FILES = ['stock-sizes.js', 'catalog.json', 'calc/payload.bin', 'calc/wrap.bin', 'calc/manifest.json'];
const SKIP_DIRS = new Set(['.git', 'node_modules', 'preview-worker', 'worker', 'tmp', '__pycache__', 'scripts', 'tests', 'docs', 'supabase', 'journal']);

const hash = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 10);

const stamped = new Map(); // repo-relative path -> version string
(function collect(dir) {
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e), st = fs.statSync(p);
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(e)) continue;
      collect(p);
    } else if (/\.[a-z0-9]+$/i.test(e) && !/\.(html|md|txt|json)$/i.test(e) || /^(catalog\.json|calc\/manifest\.json)$/.test(path.relative(root, p).split(path.sep).join('/'))) {
      const rel = path.relative(root, p).split(path.sep).join('/');
      if (rel.startsWith('assets/') || ASSET_FILES.includes(rel)) stamped.set(rel, hash(p));
    }
  }
})(root);

// Every asset file, even ones no HTML references yet.
for (const f of ASSET_FILES) {
  const p = path.join(root, f);
  if (fs.existsSync(p)) stamped.set(f, hash(p));
}

const htmlFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e), st = fs.statSync(p);
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(e)) continue;
      walk(p);
    } else if (e.endsWith('.html')) htmlFiles.push(p);
  }
})(root);

// "assets/site.css" | "../assets/js/x.js?v=3" | "payload.bin" | "catalog.json"
const URL_RE = /(["'])((?:\.{1,2}\/)*)((?:assets\/[^"'?#]+)|stock-sizes\.js|catalog\.json|(?:calc\/)?(?:payload|wrap)\.bin|(?:calc\/)?manifest\.json)(\?[^"']*)?\1/g;

let refs = 0, files = 0;
for (const file of htmlFiles) {
  const dir = path.dirname(file);
  const before = fs.readFileSync(file, 'utf8');
  const after = before.replace(URL_RE, (m, q, prefix, rel, query) => {
    const target = path.resolve(dir, prefix + rel);
    const key = path.relative(root, target).split(path.sep).join('/');
    const v = stamped.get(key);
    if (!v) return m;
    refs++;
    return q + prefix + rel + '?v=' + v + q;
  });
  if (after !== before) { fs.writeFileSync(file, after); files++; }
}

// The calculator fetches its two files by bare name from inside a script string.
const calc = path.join(root, 'calc/index.html');
if (fs.existsSync(calc)) {
  let t = fs.readFileSync(calc, 'utf8');
  for (const name of ['payload.bin', 'wrap.bin']) {
    const v = stamped.get('calc/' + name);
    if (!v) continue;
    const re = new RegExp("fx\\('" + name + "(\\?v=[^']*)?'\\)", 'g');
    t = t.replace(re, "fx('" + name + '?v=' + v + "')");
  }
  fs.writeFileSync(calc, t);
}

console.log('stamped', refs, 'asset URLs in', files, 'HTML files;', stamped.size, 'assets hashed');
for (const [k, v] of [...stamped].filter(([k]) => /site\.css|version\.js|catalog\.json|payload\.bin/.test(k))) {
  console.log('  ', k, '->', v);
}
