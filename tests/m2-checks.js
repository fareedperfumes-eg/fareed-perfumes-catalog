// tests/m2-checks.js — M2 foundation checks: migrations, generated seed, snapshot, idempotency.
// Run: node tests/m2-checks.js (also invoked from smoke.js when present)
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const root=path.join(__dirname,'..');
let fails=0;
const ok=(n,c)=>{console.log((c?'PASS':'FAIL')+' '+n); if(!c) fails++;};

const core=fs.readFileSync(path.join(root,'supabase/migrations/001_core.sql'),'utf8');
const rls=fs.readFileSync(path.join(root,'supabase/migrations/002_rls.sql'),'utf8');
const seed=fs.readFileSync(path.join(root,'supabase/seed/003_seed_from_catalog.sql'),'utf8');

const TABLES=['products','product_prices','shapes','customers','orders','order_items','coupons','coupon_redemptions','reviews','settings','analytics_events','inventory'];
ok('core migration creates all 12 tables', TABLES.every(t=>new RegExp('create table '+t+' \\s*\\(').test(core)));
ok('RLS enabled on every table', TABLES.every(t=>rls.includes('alter table '+t+' enable row level security')));
ok('anon has catalog read policies', rls.includes('products_public_read')&&rls.includes('prices_public_read')&&rls.includes('shapes_public_read')&&rls.includes('reviews_public_read')&&rls.includes('settings_public_read'));
ok('no anon insert policies anywhere (writes are Edge-Function-only)', !/create policy \w+ on \w+ for insert\s+to anon/i.test(rls) && !rls.includes('for insert\n'));
ok('admin policies use is_admin() and target authenticated', (rls.match(/to authenticated using \(is_admin\(\)\)/g)||[]).length===12);
ok('no service-role key or password literal in migrations', !/service_role_key|password\s*=\s*'/i.test(core+rls+seed));
ok('orders keep whatsapp channel only (Paymob OFF)', core.includes("channel in ('whatsapp')") && !/channel in \([^)]*paymob/i.test(core));
ok('inventory table exists with no seed rows (no fake stock)', core.includes('create table inventory') && !seed.includes('insert into inventory'));
ok('order_no is server-generated F-YYYY-NNNN', core.includes("order_no_seq") && core.includes("'F-'"));

// Seed output shape
const prodInserts=(seed.match(/insert into products \(/g)||[]).length;
const priceInserts=(seed.match(/insert into product_prices \(/g)||[]).length;
ok('seed has 102 product upserts', prodInserts===102);
ok('seed has 612 price upserts (102 x 3 sizes x 2 tiers)', priceInserts===612);
ok('seed has 4 shape upserts with surcharges from SHP', (seed.match(/insert into shapes/g)||[]).length===4 && seed.includes('{"50":10,"100":18}'));
ok('seed uses real gender codes m/w/u (not the m32/w32/u30 bug)', !seed.includes('m32') && /values \('p1', 0, '[^']+', '[^']+', '[mwu]',/.test(seed));
ok('seed uses data size keys 30/50/100 only', !/values \(\(select id from products where slug='p\d+'\), (?!30|50|100)\d+/.test(seed.replace(/, (30|50|100),/g,', X,')));
ok('seed is idempotent (upserts by natural keys)', seed.includes('on conflict (slug) do update') && seed.includes('on conflict (product_id, size_ml, tier) do update'));
ok('seed sets whatsapp_number from code PH', seed.includes("'whatsapp_number', '\"201121025926\"'"));
ok('seed keeps feature flags orders_enabled=false, paymob_enabled=false', seed.includes('"orders_enabled":false') && seed.includes('"paymob_enabled":false'));
ok('seed wrapped in a transaction', seed.includes('begin;') && seed.trim().endsWith('commit;'));
ok('scent vectors are 14-dim arrays', (seed.match(/'\{(\d+,){13}\d+\}'::smallint\[\]/g)||[]).length===102);

// Snapshot
const snap=JSON.parse(fs.readFileSync(path.join(root,'catalog.json'),'utf8'));
ok('catalog.json: 102 products, source=repo', snap.source==='repo' && snap.products.length===102);
ok('catalog.json whatsapp matches code PH', snap.whatsapp==='201121025926');
ok('catalog.json every product has slug + 14-dim v + 3x2 prices', snap.products.every(p=>/^p\d+$/.test(p.slug)&&p.v.length===14&&['30','50','100'].every(s=>Array.isArray(p.p[s])&&p.p[s].length===2)));

// Generator idempotency: re-run and byte-compare
const before=fs.readFileSync(path.join(root,'supabase/seed/003_seed_from_catalog.sql'),'utf8');
execSync('node scripts/seed-from-catalog.mjs',{cwd:root,stdio:'pipe'});
const after=fs.readFileSync(path.join(root,'supabase/seed/003_seed_from_catalog.sql'),'utf8');
ok('seed generator is deterministic (re-run = identical output)', before===after);
const snapBefore=fs.readFileSync(path.join(root,'catalog.json'),'utf8');
execSync('node scripts/snapshot-catalog.mjs --from-repo',{cwd:root,stdio:'pipe'});
const snapAfter=fs.readFileSync(path.join(root,'catalog.json'),'utf8');
ok('snapshot generator is deterministic modulo timestamp', snapBefore.replace(/"generated_at":"[^"]*"/,'')===snapAfter.replace(/"generated_at":"[^"]*"/,''));

process.exit(fails?1:0);
