// Admin panel UI for fareed-store-api, served at /admin. Arabic RTL, single page.
export function adminHtmlV2() {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>لوحة تحكم فريد</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap');
:root{
  --ink:#252525; --ink2:#777777; --bg:#f8f7f3; --card:#ffffff; --line:#e9e7e1;
  --gold:#c6a52b; --gold2:#d8bf72; --gold-ink:#8a6a14;
  --ok:#21966b; --warn:#e5a52b; --bad:#d84b4b; --info:#3985c8; --purple:#7c5cbf;
  --shadow:0 1px 2px rgba(20,20,20,.04), 0 8px 24px rgba(20,20,20,.06);
  --shadow-lg:0 18px 48px rgba(20,20,20,.16);
  --r:16px; --r-sm:10px; --sb:264px;
}
[data-theme=dark]{
  --ink:#f2efe9; --ink2:#a6a199; --bg:#171717; --card:#242424; --line:#333230;
  --gold:#d8bf72; --gold2:#c6a52b; --gold-ink:#e6cf8a;
  --shadow:0 1px 2px rgba(0,0,0,.4), 0 10px 28px rgba(0,0,0,.35);
  --shadow-lg:0 22px 60px rgba(0,0,0,.6);
}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{background:var(--bg);color:var(--ink);font-family:Cairo,'Segoe UI',Tahoma,sans-serif;font-size:15px;line-height:1.55;-webkit-font-smoothing:antialiased}
a{color:var(--gold-ink);text-decoration:none}
h1,h2,h3,h4{margin:0;font-weight:800;letter-spacing:-.2px}
small{color:var(--ink2);font-size:12.5px;line-height:1.5}
::selection{background:var(--gold2);color:#171717}

/* ---------- login ---------- */
#login{max-width:420px;margin:9vh auto;padding:26px}
#login h3{font-size:22px;margin-bottom:6px}
#login p{margin:12px 0}

/* ---------- shell ---------- */
#app{min-height:100vh}
.shell{display:flex;min-height:100vh}
.side{width:var(--sb);flex:0 0 var(--sb);background:var(--card);border-left:1px solid var(--line);display:flex;flex-direction:column;position:sticky;top:0;height:100vh;padding:18px 14px;gap:6px;z-index:40;overflow:hidden}
#nav{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-inline-end:2px}
body.drawer-open{overflow:hidden}
.brand{display:flex;align-items:center;gap:10px;padding:6px 8px 16px}
.brand .mark{width:38px;height:38px;border-radius:12px;background:linear-gradient(150deg,var(--gold2),var(--gold));display:grid;place-items:center;color:#171717;font-weight:800;font-size:17px;box-shadow:0 6px 16px rgba(198,165,43,.35)}
.brand b{font-size:16px;display:block;line-height:1.2}
.brand small{font-size:11px}
.sgroup{font-size:11px;color:var(--ink2);font-weight:700;letter-spacing:.4px;margin:12px 10px 6px;text-transform:uppercase}
.sitem{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;color:var(--ink);cursor:pointer;border:1px solid transparent;font-size:14px;font-weight:600;transition:background .16s,border-color .16s,transform .12s}
.sitem:hover{background:color-mix(in srgb,var(--gold) 10%,transparent)}
.sitem:active{transform:scale(.985)}
.sitem.on{background:linear-gradient(150deg,color-mix(in srgb,var(--gold) 22%,transparent),color-mix(in srgb,var(--gold) 8%,transparent));border-color:color-mix(in srgb,var(--gold) 45%,transparent);color:var(--ink)}
.sitem .ic{width:22px;text-align:center;font-size:15px;opacity:.9}
.side .foot{margin-top:auto;border-top:1px solid var(--line);padding-top:12px;display:flex;gap:8px;flex-wrap:wrap}

.main{flex:1;min-width:0;display:flex;flex-direction:column}
.topbar{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:12px;padding:12px 20px;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.topbar h2{font-size:18px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.iconbtn{width:42px;height:42px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);display:grid;place-items:center;cursor:pointer;font-size:17px;transition:transform .12s,box-shadow .2s}
.iconbtn:active{transform:scale(.94)}
.wrap{padding:22px;max-width:1440px;width:100%;margin:0 auto}
@media(min-width:1600px){.wrap{max-width:1560px}}

/* mobile drawer */
.burger{display:none}
.scrim{position:fixed;inset:0;background:rgba(10,10,10,.5);backdrop-filter:blur(2px);opacity:0;pointer-events:none;transition:opacity .22s;z-index:35}
body.drawer-open .scrim{opacity:1;pointer-events:auto}
@media(max-width:1023px){
  .side{position:fixed;top:0;bottom:0;right:0;height:100vh;height:100dvh;transform:translateX(102%);transition:transform .26s cubic-bezier(.2,.8,.2,1);box-shadow:var(--shadow-lg);width:min(86vw,320px);flex-basis:auto;overflow:hidden}
  body.drawer-open .side{transform:none}
  .burger{display:grid}
  .wrap{padding:14px}
  .topbar{padding:10px 14px}
}

/* ---------- cards & grid ---------- */
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:18px;margin-bottom:16px;box-shadow:var(--shadow);transition:box-shadow .22s,transform .22s,border-color .22s}
.card:hover{box-shadow:var(--shadow-lg)}
.card h3{font-size:16px;margin-bottom:4px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:16px}
.metric{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:2px;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px;box-shadow:var(--shadow);transition:transform .22s,box-shadow .22s,border-color .22s}
.metric:hover{transform:translateY(-2px);box-shadow:var(--shadow-lg);border-color:color-mix(in srgb,var(--gold) 45%,var(--line))}
.metric .lbl{font-size:12.5px;color:var(--ink2);font-weight:600;display:flex;align-items:center;gap:7px}
.metric b{display:block;font-size:30px;font-weight:800;line-height:1.15;margin-top:6px;letter-spacing:-.6px;font-variant-numeric:tabular-nums}
.metric .ic{position:static;align-self:flex-start;margin-bottom:2px;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font-size:16px;background:color-mix(in srgb,var(--gold) 14%,transparent);color:var(--gold-ink)}
.metric.accent{background:linear-gradient(155deg,color-mix(in srgb,var(--gold) 18%,var(--card)),var(--card))}
.stat{text-align:center;padding:16px}
.stat b{display:block;font-size:26px;color:var(--gold-ink);font-weight:800}

/* ---------- buttons ---------- */
.btn{background:linear-gradient(160deg,var(--gold2),var(--gold));color:#171717;border:0;padding:10px 18px;border-radius:12px;cursor:pointer;font-size:14px;font-weight:700;font-family:inherit;transition:transform .12s,box-shadow .2s,filter .2s;box-shadow:0 6px 16px rgba(198,165,43,.28);min-height:42px}
.btn:hover{filter:brightness(1.05)}
.btn:active{transform:scale(.97)}
.btn.sec{background:var(--card);color:var(--ink);border:1px solid var(--line);box-shadow:none}
.btn.danger{background:linear-gradient(160deg,#e26060,#c33b3b);color:#fff;box-shadow:0 6px 16px rgba(200,60,60,.25)}
.btn:disabled{opacity:.55;cursor:not-allowed}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.row>*{flex:1;min-width:130px}

/* ---------- forms ---------- */
input,select,textarea{padding:11px 12px;border:1px solid var(--line);border-radius:12px;font-size:14px;width:100%;background:var(--card);color:var(--ink);font-family:inherit;transition:border-color .18s,box-shadow .18s}
input:focus,select:focus,textarea:focus{outline:0;border-color:var(--gold);box-shadow:0 0 0 4px color-mix(in srgb,var(--gold) 18%,transparent)}
textarea{min-height:84px;resize:vertical}
label{font-size:13px;color:var(--ink2);font-weight:600}

/* ---------- tables ---------- */
.table-wrap{overflow-x:auto;border-radius:var(--r-sm);border:1px solid var(--line)}
table{width:100%;border-collapse:collapse;font-size:14px;min-width:640px}
th,td{padding:12px;border-bottom:1px solid var(--line);text-align:right;vertical-align:middle}
th{color:var(--ink2);font-weight:700;font-size:12.5px;position:sticky;top:0;background:var(--card);z-index:1}
tbody tr{transition:background .15s}
tbody tr:hover{background:color-mix(in srgb,var(--gold) 6%,transparent)}
tr:last-child td{border-bottom:0}

/* ---------- tags ---------- */
.tag{display:inline-block;padding:3px 11px;border-radius:999px;font-size:12px;font-weight:700;background:color-mix(in srgb,var(--ink2) 14%,transparent);color:var(--ink)}
.tag.new{background:color-mix(in srgb,var(--info) 18%,transparent);color:var(--info)}
.tag.confirmed,.tag.preparing{background:color-mix(in srgb,var(--warn) 20%,transparent);color:#8a6410}
.tag.shipped{background:color-mix(in srgb,var(--purple) 18%,transparent);color:var(--purple)}
.tag.delivered,.tag.approved{background:color-mix(in srgb,var(--ok) 18%,transparent);color:var(--ok)}
.tag.cancelled,.tag.rejected{background:color-mix(in srgb,var(--bad) 16%,transparent);color:var(--bad)}
.tag.pending{background:color-mix(in srgb,var(--warn) 16%,transparent);color:#8a6410}

/* ---------- messages / toasts ---------- */
.msg{padding:11px 14px;border-radius:12px;margin:12px 0;display:none;font-size:14px}
.msg.ok{display:block;background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok)}
.msg.err{display:block;background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
#toasts{position:fixed;inset-inline-start:16px;bottom:16px;z-index:90;display:flex;flex-direction:column;gap:8px;max-width:min(92vw,360px)}
.toast{background:var(--card);border:1px solid var(--line);border-inline-start:4px solid var(--gold);border-radius:12px;padding:12px 14px;box-shadow:var(--shadow-lg);font-size:14px;font-weight:600;animation:tin .24s both}
.toast.err{border-inline-start-color:var(--bad)}
@keyframes tin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

/* ---------- charts ---------- */
.chart{display:flex;align-items:flex-end;gap:8px;height:150px;padding-top:8px}
.chart .bar{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px}
.chart .bar i{display:block;width:100%;border-radius:8px 8px 3px 3px;background:linear-gradient(180deg,var(--gold2),var(--gold));transform-origin:bottom;animation:grow .7s cubic-bezier(.2,.8,.2,1) both;box-shadow:0 0 14px color-mix(in srgb,var(--gold) 30%,transparent)}
.chart .bar .v{font-size:11.5px;font-weight:800;color:var(--gold-ink);font-variant-numeric:tabular-nums}
.chart .bar .n{font-size:10.5px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}

/* ---------- product cards ---------- */
.pcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.pcard{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:14px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:8px;transition:transform .2s,box-shadow .2s}
.pcard:hover{transform:translateY(-2px);box-shadow:var(--shadow-lg)}
.pcard .ph{height:74px;border-radius:12px;background:linear-gradient(150deg,color-mix(in srgb,var(--gold) 16%,transparent),color-mix(in srgb,var(--gold) 4%,transparent));display:grid;place-items:center;font-size:26px;color:var(--gold-ink)}
.pcard .nm{font-weight:800;font-size:15px}
.pcard .meta{display:flex;flex-wrap:wrap;gap:6px}
.chip{font-size:11.5px;padding:3px 9px;border-radius:999px;background:color-mix(in srgb,var(--ink2) 12%,transparent);color:var(--ink)}
.only-mobile{display:none}
@media(max-width:760px){
  .only-desktop{display:none!important}
  .only-mobile{display:block}
  .pcards.only-mobile{display:grid}
  html,body{overflow-x:hidden}
  .metric b{font-size:22px}
  .metric{padding:12px}
}

/* ---------- motion ---------- */
.view-enter{animation:vin .26s cubic-bezier(.2,.8,.2,1) both}
@keyframes vin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.skel{height:16px;border-radius:8px;background:linear-gradient(90deg,color-mix(in srgb,var(--ink2) 12%,transparent),color-mix(in srgb,var(--ink2) 22%,transparent),color-mix(in srgb,var(--ink2) 12%,transparent));background-size:200% 100%;animation:sh 1.2s infinite linear}
@keyframes sh{from{background-position:200% 0}to{background-position:-200% 0}}
.empty{padding:26px;text-align:center;color:var(--ink2);font-size:14px}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}

/* proportional list bars (real values only) */
.vrow{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:10px;background:color-mix(in srgb,var(--ink2) 8%,transparent);overflow:hidden;margin-bottom:6px}
.vrow i{position:absolute;inset-block:0;inset-inline-start:0;background:color-mix(in srgb,var(--gold) 34%,transparent);animation:growX .65s cubic-bezier(.2,.8,.2,1) both}
.vrow .nm{position:relative;font-size:12.5px;font-weight:600}
.vrow .vn{position:relative;font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink2)}
@keyframes growX{from{width:0}}
@media(prefers-reduced-motion:reduce){.vrow i{animation:none}}

/* tables scroll inside their card on small screens, never the page */
@media(max-width:1023px){
  #view table{display:block;overflow-x:auto;max-width:100%;white-space:nowrap}
  #view table td,#view table th{white-space:nowrap}
}
/* customer + coupon cards */
.ccard{border:1px solid var(--line);border-radius:var(--r-sm);padding:12px;margin-bottom:10px;background:var(--card)}
.ccard .top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.ccard .nm{font-weight:700;font-size:14px}
.ccard .meta{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}

</style>
</head>
<body>
<div id="login" class="card">
  <h3>تسجيل الدخول</h3>
  <p><small>لوحة إدارة متجر فريد</small></p>
  <p><input id="lemail" type="email" placeholder="البريد الإلكتروني" dir="ltr"></p>
  <p><input id="lpass" type="password" placeholder="كلمة السر"></p>
  <p><button class="btn" onclick="login()" style="width:100%">دخول</button></p>
  <div class="msg" id="lmsg"></div>
</div>
<div id="app" style="display:none">
 <div class="shell">
  <aside class="side" id="side">
    <div class="brand"><div class="mark">ف</div><div><b>فريد للعطور</b><small>لوحة التحكم</small></div></div>
    <div id="nav"></div>
    <div class="foot">
      <button class="btn sec" id="themeBtn" onclick="toggleTheme()" style="flex:1">الوضع الليلي</button>
      <button class="btn sec" id="logoutBtn" style="flex:1">خروج</button>
    </div>
  </aside>
  <div class="scrim" id="scrim" onclick="closeDrawer()"></div>
  <div class="main">
    <div class="topbar">
      <button class="iconbtn burger" onclick="openDrawer()" aria-label="القائمة">☰</button>
      <h2 id="ttl">الرئيسية</h2>
      <button class="iconbtn" onclick="toggleTheme()" title="تبديل الوضع" aria-label="تبديل الوضع">◐</button>
    </div>
    <div class="wrap"><main id="view"></main></div>
  </div>
 </div>
</div>
<div id="toasts"></div>
<script>
const $ = s => document.querySelector(s);
let SECTION = 'dash';
const SECTIONS = [['dash','الرئيسية'],['products','المنتجات'],['orders','الطلبات'],['customers','العملاء'],['reviews','التقييمات'],['promotions','العروض','owner'],['coupons','الكوبونات'],['loyalty','الولاء'],['fees','رسوم الشحن'],['content','المحتوى'],['reports','التقارير'],['settings','الإعدادات'],['audit','سجل العمليات','owner'],['users','المستخدمون','owner']];

async function api(path, method, body) {
  const r = await fetch('/api/admin/' + path, {
    method: method || 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status === 401) { showLogin(); throw new Error('unauthorized'); }
  if (r.status === 403) { $('#view').innerHTML = '<div class="card">دي صفحة للمالك بس.</div>'; throw new Error('forbidden'); }
  return r.json();
}

function showLogin() { const lp = $('#lpass'); if (lp) lp.value = ''; $('#login').style.display = 'block'; $('#app').style.display = 'none'; $('#logoutBtn').style.display = 'none'; }
let ROLE = 'staff';
const NAV_GROUPS=[
  ['نظرة عامة',['dash','reports']],
  ['المتجر',['products','orders','customers','reviews']],
  ['التسويق',['promotions','coupons','loyalty','fees']],
  ['المحتوى',['content']],
  ['النظام',['settings','audit','users']]
];
const NAV_ICON={dash:'◧',products:'🧴',orders:'📦',customers:'👥',reviews:'★',promotions:'🎯',coupons:'🎟',loyalty:'♾',fees:'🚚',content:'✎',reports:'📊',settings:'⚙',audit:'🗂',users:'🔑'};
function themeInit(){ const t=localStorage.getItem('fp_admin_theme')||'light'; document.documentElement.setAttribute('data-theme',t); const b=document.getElementById('themeBtn'); if(b)b.textContent=t==='dark'?'الوضع النهاري':'الوضع الليلي'; }
function toggleTheme(){ const cur=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark'; document.documentElement.setAttribute('data-theme',cur); localStorage.setItem('fp_admin_theme',cur); const b=document.getElementById('themeBtn'); if(b)b.textContent=cur==='dark'?'الوضع النهاري':'الوضع الليلي'; }
// the one-time ticket that opened this page should not sit in the address bar
if (location.search.indexOf('t=') > -1) { try { history.replaceState(null, '', '/admin'); } catch (e) {} }
function openDrawer(){ document.body.classList.add('drawer-open'); }
function closeDrawer(){ document.body.classList.remove('drawer-open'); }
function toast(msg,kind){ const w=document.getElementById('toasts'); if(!w)return; const d=document.createElement('div'); d.className='toast'+(kind==='err'?' err':''); d.textContent=msg; w.appendChild(d); setTimeout(()=>{ d.style.opacity='0'; d.style.transform='translateY(6px)'; setTimeout(()=>d.remove(),260); },3200); }
function countUp(){ document.querySelectorAll('[data-count]').forEach(el=>{ const target=+el.getAttribute('data-count')||0; if(!target){el.textContent='0';return;} const suf=el.getAttribute('data-suf')||''; const t0=performance.now(),dur=700; function step(t){ const k=Math.min(1,(t-t0)/dur); const e=1-Math.pow(1-k,3); el.textContent=Math.round(target*e).toLocaleString('en-US')+suf; if(k<1)requestAnimationFrame(step); else el.textContent=target.toLocaleString('en-US')+suf; } requestAnimationFrame(step); }); }
function showApp() {
  const loginEl=document.getElementById('login'), appEl=document.getElementById('app');
  if(loginEl) loginEl.style.display='none';
  if(appEl) appEl.style.display='block';
  themeInit();
  const nav=document.getElementById('nav');
  const allowed=SECTIONS.filter(x=>!x[2]||x[2]===ROLE);
  const title=(SECTIONS.find(x=>x[0]===SECTION)||[,'الرئيسية'])[1];
  const ttl=document.getElementById('ttl'); if(ttl) ttl.textContent=title;
  nav.innerHTML=NAV_GROUPS.map(([g,keys])=>{
    const items=allowed.filter(x=>keys.includes(x[0]));
    if(!items.length) return '';
    return '<div class="sgroup">'+g+'</div>'+items.map(([k,t])=>
      '<div class="sitem'+(k===SECTION?' on':'')+'" onclick="go(\\''+k+'\\')" role="button" tabindex="0"><span class="ic">'+(NAV_ICON[k]||'•')+'</span>'+t+'</div>').join('');
  }).join('');
  const lo=document.getElementById('logoutBtn'); if(lo) lo.onclick=async()=>{ await api('logout','POST',{}); showLogin(); };
}
async function login() {
  const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: $('#lemail').value.trim(), password: $('#lpass').value }) });
  const d = await r.json();
  if (d.ok) { const lp = $('#lpass'); if (lp) { lp.value = ''; lp.setAttribute('autocomplete', 'off'); } ROLE = d.role || 'staff'; if (!SECTIONS.some(x => x[0] === SECTION && (!x[2] || x[2] === ROLE))) SECTION = 'dash'; showApp(); go(SECTION); }
  else { const m = $('#lmsg'); m.className = 'msg err'; m.textContent = d.error === 'locked' ? 'محاولات كثيرة، استنى ربع ساعة' : 'بيانات الدخول غلط'; }
}
$('#logoutBtn').onclick = async () => { await api('logout', 'POST', {}); showLogin(); };
async function addPromo() {
  const m = $('#pmsg');
  const r = await api('promotions', 'POST', { name_ar: $('#pname').value, kind: $('#pkind').value, value: $('#pval').value, min_subtotal_egp: $('#pmin').value, starts_at: $('#pstart').value || null, ends_at: $('#pend').value || null, max_uses: $('#pmax').value || null });
  if (r.ok) go('promotions'); else { m.className = 'msg err'; m.textContent = 'راجع البيانات: الاسم والقيمة مطلوبين'; }
}
async function togglePromo(id, active) { await api('promotions/' + id, 'PATCH', { active }); go('promotions'); }
async function go(s) { SECTION = s; closeDrawer(); showApp(); await RENDER[s](); }

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
const STATUS = { new: 'جديد', confirmed: 'مؤكد', preparing: 'بيتحضر', shipped: 'اتشحن', delivered: 'اتسلم', cancelled: 'ملغي' };
const PM = { full_transfer: 'تحويل كامل', deposit: 'دفعة مقدمة', cod: 'عند الاستلام', paymob: 'فيزا' };

const RENDER = {
  async dash() {
    const v=document.getElementById('view');
    v.innerHTML='<div class="grid">'+[1,2,3,4].map(()=>'<div class="metric"><div class="skel" style="width:60%"></div><div class="skel" style="width:40%;height:26px;margin-top:12px"></div></div>').join('')+'</div>';
    const s = await api('analytics/summary');
    const o=s.orders||{};
    const m=(lbl,val,ic,accent)=>'<div class="metric'+(accent?' accent':'')+'"><div class="ic">'+ic+'</div><div class="lbl">'+lbl+'</div><b data-count="'+(Number(val)||0)+'" data-suf="'+(String(lbl).indexOf('مبيعات')>=0||String(lbl).indexOf('الطلب')>=0?' ج':'')+'">0</b></div>';
    const top=(s.top_ordered||[]).slice(0,8);
    const mx=Math.max.apply(null,top.map(x=>+x.n||0).concat([1]));
    const bars=top.map((x,i)=>'<div class="bar"><span class="v">'+(x.n)+'</span><i style="height:'+Math.max(8,Math.round((+x.n||0)/mx*104))+'px;animation-delay:'+(i*60)+'ms"></i><span class="n">'+esc(x.product_name_ar||'')+'</span></div>').join('');
    const viewed=(s.top_viewed||[]).slice(0,6);
    v.innerHTML='<div class="view-enter">'
      +'<div class="grid">'
      +m('زيارات',s.visits,'👁')
      +m('طلبات',o.orders,'📦')
      +m('مبيعات',o.revenue,'💰')
      +m('متوسط الطلب',o.avg_total,'📈')
      +'</div>'
      +'<div class="card"><h3>الأكثر طلبًا</h3><small>أرقام حقيقية من الطلبات المسجلة</small>'
        +(top.length?'<div class="chart">'+bars+'</div>':'<div class="empty">لسه مفيش طلبات مسجلة.</div>')+'</div>'
      +'<div class="card"><h3>الأكثر مشاهدة</h3>'
        +(viewed.length?'<div style="margin-top:10px">'+viewed.map(r=>{const pct=Math.max(8,Math.round((+r.n||0)/(Math.max.apply(null,viewed.map(x=>+x.n||0))||1)*100));return '<div class="vrow"><i style="width:'+pct+'%"></i><span class="nm">'+esc(r.name_ar)+'</span><span class="vn">'+r.n+'</span></div>';}).join('')+'</div>':'<div class="empty">لسه مفيش مشاهدات.</div>')+'</div>'
      +'<div class="card"><h3>تصفير الإحصائيات</h3><p><small>بيمسح عدادات الزيارات والمشاهدات والسلة والبحث بس. الطلبات والمبيعات والأكثر طلبا (محسوبة من الطلبات نفسها) والمنتجات والأسعار مش بتتأثر خالص.</small></p>'
        +'<button class="btn danger" onclick="resetAnalytics()">تصفير عدادات الإحصائيات</button></div>'
      +'</div>';
    countUp();
  },

  async products() {
    const { products } = await api('products');
    let h = '';
    if (ROLE === 'owner') {
      const sizes = [30, 55, 110];
      h += '<div class="card" id="padj"><h3>تعديل الأسعار بنسبة مئوية</h3>' +
        '<p style="color:var(--ink2);font-size:13px">اختار نسبة جاهزة أو اكتب أي نسبة (زيادة أو نقصان)، واختار القسم أو الكل. الناتج بيتقرّب لأعلى لأقرب 5 جنيه. تشوف المعاينة الأول ولازم تأكّد قبل التطبيق، وتقدر ترجّع آخر تعديل. لو النسبة نقصان بيظهر للعميل كخصم: السعر القديم مشطوب جنب الجديد (في كروت وتفاصيل العطور).</p>' +
        '<p>' + [5, 10, 15, 20].map(n => '<button class="btn" onclick="paSet(' + n + ')">+' + n + '%</button> ').join('') + '</p>' +
        '<p>' + [5, 10, 15, 20].map(n => '<button class="btn" onclick="paSet(-' + n + ')">-' + n + '%</button> ').join('') + '</p>' +
        '<p>النسبة %: <input type="number" id="pa_pct" step="0.01" min="-90" max="300" placeholder="أو اكتب أي نسبة، مثال: 7.5 أو -12" style="max-width:260px"></p>' +
        '<p>القسم: <select id="pa_cat"><option value="all">كل الأقسام</option></select> ' +
        '<button class="btn" onclick="paPreview()">معاينة</button></p>' +
        '<div id="pa_prev"></div><div id="pa_state" style="font-size:13px;color:#555"></div></div>' +
        '<div class="card"><h3>إضافة منتج جديد</h3>' +
        '<p>الاسم: <input id="np_name" placeholder="مثال: ليلة سوداء"></p>' +
        '<p>السلاج (حروف إنجليزية صغيرة وشرطات): <input id="np_slug" placeholder="black-night" dir="ltr"></p>' +
        '<p>الوصف/النفحات: <textarea id="np_notes" placeholder="عود، عنبر، فانيليا"></textarea></p>' +
        '<p><label>النوع: <select id="np_gender"><option value="w">حريمي</option><option value="m">رجالي</option><option value="u">يونيسكس</option></select></label> ' +
        '<label>العائلة: <select id="np_family"><option value="oud">عودي وشرقي</option><option value="rose">زهري وحلو</option><option value="fresh">منعش</option><option value="amber">عنبري دافئ</option><option value="green">أخضر</option></select></label></p>' +
        '<p><label><input type="checkbox" id="np_active" style="width:auto" checked> مفعل على الموقع</label></p>' +
        '<div class="card"><h4>الأسعار (جنيه)</h4>' +
        sizes.map((sz, i) => '<div class="row"><span>' + sz + ' مل</span><input type="number" min="1" id="np_lux' + i + '" placeholder="فاخر"><input type="number" min="1" id="np_reg' + i + '" placeholder="عادي"></div>').join('') + '</div>' +
        '<button class="btn" onclick="addProduct()">إضافة المنتج</button><div class="msg" id="npmsg"></div></div>';
    }
    h += '<div class="pcards only-mobile">' + products.map(p => {
      const pr = (p.prices || []).filter(x => x.size_ml);
      const lowest = pr.length ? Math.min.apply(null, pr.map(x => +x.price_egp || 0)) : 0;
      const inStock = (p.stock || []).reduce((a, x) => a + (+x.on_hand || 0), 0);
      return '<div class="pcard"><div class="ph">🧴</div>'
        + '<div class="nm">' + esc(p.name_ar) + '</div>'
        + '<div class="meta"><span class="chip" dir="ltr">' + esc(p.sku || '—') + '</span>'
        + '<span class="chip">' + (p.active ? 'شغال' : 'موقوف') + '</span>'
        + '<span class="chip">' + (inStock ? ('متاح ' + inStock) : 'فاضية') + '</span></div>'
        + '<div class="meta">' + (pr.length ? ('<span class="chip">من ' + lowest + ' ج</span><span class="chip">' + pr.length + ' سعر</span>') : '<span class="chip">مفيش أسعار</span>') + '</div>'
        + '<button class="btn sec" onclick="editProduct(\\'' + p.id + '\\')" style="width:100%">تعديل</button></div>';
    }).join('') + '</div>';
    h += '<div class="card only-desktop"><h3>المنتجات (' + products.length + ')</h3><div class="table-wrap"><table><tr><th>الكود</th><th>الاسم</th><th>الأسعار</th><th>الكمية</th><th>الحالة</th><th></th></tr>';
    for (const p of products) {
      const prices = (p.prices || []).filter(x => x.size_ml).map(x => x.size_ml + 'مل ' + x.tier + ': ' + x.price_egp).join('، ');
      const stockTxt = (p.stock || []).map(x => x.size_ml + 'مل ' + x.tier + ': ' + x.on_hand).join('، ');
      h += '<tr><td><b dir="ltr">' + esc(p.sku || '—') + '</b></td><td>' + esc(p.name_ar) + '<br><small>' + esc(p.slug) + '</small></td><td><small>' + esc(prices) + '</small></td>' +
        '<td><small>' + (stockTxt ? esc(stockTxt) : '<span style="color:#999">فاضية</span>') + '</small></td>' +
        '<td>' + (p.active ? 'شغال' : 'موقوف') + '</td>' +
        '<td><button class="btn sec" onclick="editProduct(\\'' + p.id + '\\')">تعديل</button></td></tr>';
    }
    $('#view').innerHTML = h + '</table></div></div>';
    window._products = products;
    if (ROLE === 'owner' && window.paState) window.paState();
  },

  async orders() {
    const { orders } = await api('orders');
    if (!orders.length) { $('#view').innerHTML = '<div class="card">مفيش طلبات لسه.</div>'; return; }
    let hm = '<div class="only-mobile">' + orders.map(o => {
      const items = (o.items || []).filter(i => i.name).map(i => i.name + ' ' + i.size_ml + 'مل×' + i.qty).join('، ');
      return '<div class="pcard"><div class="meta"><span class="chip" dir="ltr">' + esc(o.order_no) + '</span>'
        + '<span class="tag ' + o.status + '">' + (STATUS[o.status] || o.status) + '</span>'
        + '<span class="chip">' + o.total_egp + ' ج</span></div>'
        + '<div class="nm">' + esc(o.customer_name) + '</div>'
        + '<div class="meta"><span class="chip" dir="ltr">' + esc(o.customer_phone) + '</span></div>'
        + '<small>' + esc(items) + '</small>'
        + '<div class="row" style="gap:6px"><a class="btn sec" style="flex:1;text-align:center;min-height:40px;display:grid;place-items:center" target="_blank" rel="noopener" href="' + waOrder(o, 'confirm') + '">واتساب</a>'
        + '<select onchange="setOrderStatus(\\'' + o.id + '\\', this.value)" style="flex:1">' + Object.keys(STATUS).map(st => '<option ' + (st === o.status ? 'selected' : '') + '>' + st + '</option>').join('') + '</select></div></div>';
    }).join('') + '</div>';
    let h = hm + '<div class="card only-desktop"><h3>الطلبات</h3><div class="table-wrap"><table><tr><th>رقم</th><th>العميل</th><th>الطلب</th><th>الدفع</th><th>الحالة</th><th></th></tr>';
    for (const o of orders) {
      const items = (o.items || []).filter(i => i.name).map(i => i.name + ' ' + i.size_ml + 'مل×' + i.qty).join('، ');
      h += '<tr><td>' + esc(o.order_no) + '<br><small>' + new Date(o.created_at).toLocaleDateString('ar-EG') + (o.channel === 'whatsapp' ? ' · واتساب' : '') + '</small></td>' +
        '<td>' + esc(o.customer_name) + '<br><small>' + esc(o.customer_phone) + '</small></td>' +
        '<td><small>' + esc(items) + '</small><br><b>' + o.total_egp + ' ج</b></td>' +
        '<td>' + (PM[o.payment_method] || o.payment_method || '-') + '<br><small>' + esc(o.payment_status) + '</small></td>' +
        '<td><span class="tag ' + o.status + '">' + (STATUS[o.status] || o.status) + '</span><br>' +
        '<small><a target="_blank" rel="noopener" href="' + waOrder(o, 'confirm') + '">تأكيد واتساب</a> · <a target="_blank" rel="noopener" href="' + waOrder(o, 'review') + '">طلب تقييم</a></small></td>' +
        '<td><select onchange="setOrderStatus(\\'' + o.id + '\\', this.value)">' +
        Object.keys(STATUS).map(s => '<option ' + (s === o.status ? 'selected' : '') + '>' + s + '</option>').join('') + '</select></td></tr>';
    }
    $('#view').innerHTML = h + '</table></div></div>';
  },

  async reviews() {
    const { reviews } = await api('reviews');
    let h = '<div class="card"><h3>التقييمات</h3>';
    if (!reviews.length) h += '<div class="empty">مفيش تقييمات لسه.</div>';
    for (const r of reviews) {
      h += '<div class="card"><b>' + esc(r.product) + '</b> — ' + '★'.repeat(r.rating) +
        ' <span class="tag ' + r.status + '">' + ({ pending: 'في الانتظار', approved: 'موافَق عليه', rejected: 'مرفوض' }[r.status] || r.status) + '</span><p>' + esc(r.body) + '</p>' +
        (r.status === 'pending' ? '<button class="btn" onclick="modReview(\\'' + r.id + '\\',\\'approved\\')">موافقة</button> ' +
          '<button class="btn sec" onclick="modReview(\\'' + r.id + '\\',\\'rejected\\')">رفض</button>' : '') + '</div>';
    }
    $('#view').innerHTML = h + '</div>';
  },

  async promotions() {
    const { promotions } = await api('promotions');
    let h = '<div class="card"><h3>عرض جديد</h3><p><small>أي عرض بيتسجل متوقف. مفيش حاجة بتظهر للعملاء إلا لما تفعّله بنفسك.</small></p><div class="row"><input id="pname" placeholder="اسم العرض"><select id="pkind"><option value="percent">نسبة %</option><option value="fixed">مبلغ ثابت</option></select><input id="pval" type="number" placeholder="القيمة"><input id="pmin" type="number" placeholder="أقل قيمة طلب (اختياري)"></div><div class="row"><label>يبدأ<input id="pstart" type="date"></label><label>ينتهي<input id="pend" type="date"></label><input id="pmax" type="number" placeholder="أقصى عدد استخدامات (اختياري)"><button class="btn" onclick="addPromo()">إضافة</button></div><div class="msg" id="pmsg"></div></div>';
    h += '<div class="card"><h3>العروض (' + promotions.length + ')</h3>';
    if (!promotions.length) h += '<div class="empty">مفيش عروض لسه.</div>';
    else {
      h += '<table><tr><th>الاسم</th><th>النوع</th><th>القيمة</th><th>الفترة</th><th>الاستخدام</th><th>الحالة</th><th></th></tr>';
      for (const p of promotions) {
        const d = x => x ? new Date(x).toLocaleDateString('ar-EG') : '—';
        h += '<tr><td>' + esc(p.name_ar) + '</td><td>' + (p.kind === 'percent' ? 'نسبة' : 'ثابت') + '</td><td>' + p.value + '</td><td><small>' + d(p.starts_at) + ' → ' + d(p.ends_at) + '</small></td><td>' + p.used_count + (p.max_uses ? '/' + p.max_uses : '') + '</td><td>' + (p.active ? 'شغال' : 'موقوف') + '</td><td><button class="btn sec" onclick="togglePromo(\\'' + p.id + '\\',' + !p.active + ')">' + (p.active ? 'إيقاف' : 'تفعيل') + '</button></td></tr>';
      }
      h += '</table>';
    }
    $('#view').innerHTML = h + '</div>';
  },

  async coupons() {
    const { coupons } = await api('coupons');
    let h = '<div class="card"><h3>كوبون جديد</h3><div class="row"><input id="ccode" placeholder="الكود"><select id="ckind"><option value="percent">نسبة %</option><option value="fixed">مبلغ ثابت</option></select><input id="cval" type="number" placeholder="القيمة"><input id="cmin" type="number" placeholder="أقل قيمة طلب (اختياري)"><button class="btn" onclick="addCoupon()">إضافة</button></div></div>';
    h += '<div class="card only-mobile"><h3>الكوبونات (' + coupons.length + ')</h3>' + (coupons.length ? coupons.map(c => '<div class="ccard"><div class="top"><span class="nm" dir="ltr">' + esc(c.code) + '</span><span class="chip">' + (c.kind === 'percent' ? c.value + '%' : c.value + ' ج') + '</span></div>'
      + '<div class="meta"><span class="chip">' + c.used_count + (c.max_uses ? '/' + c.max_uses : '') + ' استخدام</span><span class="chip">' + (c.active ? 'شغال' : 'موقوف') + '</span></div>'
      + '<button class="btn sec" onclick="toggleCoupon(\\'' + c.id + '\\',' + !c.active + ')" style="width:100%">' + (c.active ? 'إيقاف' : 'تفعيل') + '</button></div>').join('') : '<div class="empty">مفيش كوبونات لسه.</div>') + '</div>';
    h += '<div class="card only-desktop"><table><tr><th>الكود</th><th>النوع</th><th>القيمة</th><th>الاستخدام</th><th>الحالة</th><th></th></tr>';
    for (const c of coupons) {
      h += '<tr><td><b>' + esc(c.code) + '</b></td><td>' + (c.kind === 'percent' ? 'نسبة' : 'ثابت') + '</td><td>' + c.value + '</td>' +
        '<td>' + c.used_count + (c.max_uses ? '/' + c.max_uses : '') + '</td><td>' + (c.active ? 'شغال' : 'موقوف') + '</td>' +
        '<td><button class="btn sec" onclick="toggleCoupon(\\'' + c.id + '\\',' + !c.active + ')">' + (c.active ? 'إيقاف' : 'تفعيل') + '</button></td></tr>';
    }
    $('#view').innerHTML = h + '</table></div>';
  },

  async fees() {
    const { fees } = await api('shipping-fees');
    const { settings } = await api('settings');
    const sh = settings.shipping || {};
    const shipLine = (sh.carrier_ar || sh.origin_ar) ? '<p><small>شركة الشحن: ' + esc(sh.carrier_ar || '—') + (sh.origin_ar ? ' — من ' + esc(sh.origin_ar) : '') + ' (من الإعدادات)</small></p>' : '';
    let h = '<div class="card"><h3>رسوم الشحن لكل محافظة</h3>' + shipLine + '<p><small>المحافظة اللي مش موجودة هنا، رسومها بتتأكد على واتساب.</small></p><div id="feerows">';
    if (!fees.length) h += '<div class="empty">مفيش محافظات متسجلة لسه. رسوم الشحن بتتأكد على واتساب لحد ما تضيفها هنا.</div>';
    for (const f of fees) h += feeRow(f.governorate_ar, f.fee_egp, f.active);
    h += '</div><button class="btn sec" onclick="addFeeRow()">+ محافظة</button> <button class="btn" onclick="saveFees()">حفظ</button><div class="msg" id="fmsg"></div></div>';
    $('#view').innerHTML = h;
  },

  async loyalty() {
    const { rules } = await api('loyalty-rules');
    let h = '<div class="card"><h3>قواعد الولاء (خصم العميل المتكرر)</h3><p><small>العميل بيتعرف عليه برقم تليفونه. القاعدة بتتطبق تلقائي لما عدد طلباته المُسلَّمة يوصل للحد. الخصم بيتحسب على قيمة المنتجات بعد الكوبون.</small></p>';
    if (!rules.length) h += '<div class="empty">مفيش قواعد لسه.</div>';
    else {
    h += '<div class="table-wrap"><table><tr><th>الحد (طلبات مسلَّمة)</th><th>الخصم</th><th>ملاحظة</th><th>مفعّل</th><th></th></tr>';
    for (const r of rules) {
      h += '<tr><td>' + r.min_orders + '+</td><td>' + (r.kind === 'percent' ? r.value + '%' : r.value + ' ج') + '</td><td><small>' + esc(r.note || '') + '</small></td>' +
        '<td><button class="btn sec" onclick="toggleRule(\\'' + r.id + '\\',' + !r.active + ')">' + (r.active ? 'إيقاف' : 'تفعيل') + '</button></td>' +
        '<td><button class="btn sec" onclick="delRule(\\'' + r.id + '\\')">حذف</button></td></tr>';
    }
    h += '</table></div>';
    }
    h += '<div class="card"><h3>قاعدة جديدة</h3>' +
      '<p>بعد <input id="lr_min" type="number" min="1" style="width:70px"> طلبات مسلَّمة</p>' +
      '<p>الخصم: <input id="lr_val" type="number" min="1" style="width:90px"> <select id="lr_kind"><option value="percent">%</option><option value="fixed">جنيه</option></select></p>' +
      '<p>ملاحظة: <input id="lr_note" placeholder="مثال: خصم العميل الخامس"></p>' +
      '<button class="btn" onclick="addRule()">إضافة</button><div class="msg" id="lmsg"></div></div>';
    $('#view').innerHTML = h;
  },

  async settings() {
    const { settings } = await api('settings');
    window._settings = settings;
    const p = settings.payment || {}; const f = settings.flags || {}; const sh = settings.shipping || {};
    $('#view').innerHTML =
      '<div class="card"><h3>بيانات الدفع (التحويل اليدوي)</h3>' +
      '<p>رقم فودافون كاش: <input id="pay_mobile" dir="ltr" value="' + esc(p.mobile_wallet || '') + '"></p>' +
      '<p>رقم انستاباي (موبايل): <input id="pay_insta" dir="ltr" value="' + esc(p.instapay_mobile || '') + '"></p>' +
      '<p>رقم الحساب البنكي: <input id="pay_bank" dir="ltr" value="' + esc(p.bank_account || '') + '"></p>' +
      '<p>اسم صاحب الحساب: <input id="pay_name" value="' + esc(p.account_name || '') + '"></p></div>' +
      '<div class="card"><h3>الشحن</h3>' +
      '<p>شركة الشحن: <input id="ship_carrier" value="' + esc(sh.carrier_ar || '') + '" placeholder="البريد المصري — الشحن السريع"></p>' +
      '<p>مدينة الشحن (المنشأ): <input id="ship_origin" value="' + esc(sh.origin_ar || '') + '" placeholder="الزقازيق"></p></div>' +
      '<div class="card"><h3>مفاتيح التشغيل</h3>' +
      '<label><input type="checkbox" id="flag_orders" style="width:auto" ' + (f.orders_enabled ? 'checked' : '') + '> تفعيل الطلب من الموقع (بدل واتساب)</label><br><br>' +
      '<label><input type="checkbox" id="flag_paymob" style="width:auto" ' + (f.paymob_enabled ? 'checked' : '') + '> تفعيل فيزا أونلاين (بي موب — محتاج حساب تاجر)</label><br><br>' +
      '<label><input type="checkbox" id="flag_reviews" style="width:auto" ' + (f.reviews_enabled !== false ? 'checked' : '') + '> تفعيل تقييمات العملاء</label></div>' +
      '<button class="btn" onclick="saveSettings()">حفظ</button><div class="msg" id="smsg"></div>';
  },

  async customers() {
    const { customers } = await api('customers');
    let h = '<div class="card"><h3>العملاء (' + customers.length + ')</h3>';
    if (customers.length) {
      h += '<div class="only-mobile">' + customers.map(c => '<div class="ccard"><div class="top"><span class="nm">' + esc(c.name || '—') + '</span><span class="chip" dir="ltr">' + esc(c.phone) + '</span></div>'
        + '<div class="meta"><span class="chip">' + c.orders + ' طلب</span><span class="chip">' + c.delivered + ' مسلَّم</span><span class="chip">' + c.spent_egp + ' ج</span>'
        + (c.governorate ? '<span class="chip">' + esc(c.governorate) + '</span>' : '') + '</div>'
        + '<button class="btn sec" onclick="custDetail(\\'' + c.id + '\\')" style="width:100%">طلباته</button></div>').join('') + '</div>';
    }
    if (!customers.length) h += '<div class="empty">مفيش عملاء لسه.</div>';
    else {
      h += '<div class="only-desktop"><table><tr><th>الاسم</th><th>التليفون</th><th>المحافظة</th><th>الطلبات</th><th>المُسلَّمة</th><th>إجمالي المشتريات</th><th>آخر طلب</th><th></th></tr>';
      for (const c of customers) {
        h += '<tr><td>' + esc(c.name || '—') + '</td><td dir="ltr">' + esc(c.phone) + '</td><td>' + esc(c.governorate || '—') + '</td>' +
          '<td>' + c.orders + '</td><td>' + c.delivered + '</td><td>' + c.spent_egp + ' ج</td>' +
          '<td><small>' + (c.last_order_at ? new Date(c.last_order_at).toLocaleDateString('ar-EG') : '—') + '</small></td>' +
          '<td><button class="btn sec" onclick="custDetail(\\'' + c.id + '\\')">طلباته</button></td></tr>';
      }
      h += '</table></div>';
    }
    $('#view').innerHTML = h + '</div>';
  },

  async content() {
    const { settings } = await api('settings');
    window._settings = settings;
    const hc = settings.home_content || {};
    const bn = hc.banner || {};
    $('#view').innerHTML =
      '<div class="card"><h3>شريط الإعلانات (فوق الموقع)</h3>' +
      '<p>النص: <input id="hc_ann" value="' + esc(hc.announcement_ar || '') + '" placeholder="شحن مجاني للطلبات فوق ٤ قطع · التوصيل ٢-٥ أيام"></p>' +
      '<p><small>لو فضل فاضي، الموقع بيظهر النص الأساسي المكتوب في الكود.</small></p></div>' +
      '<div class="card"><h3>بانر ترويجي (اختياري)</h3>' +
      '<p><label><input type="checkbox" id="hc_bact" style="width:auto" ' + (bn.active ? 'checked' : '') + '> تفعيل البانر على الموقع</label></p>' +
      '<p>نص البانر: <input id="hc_btxt" value="' + esc(bn.text_ar || '') + '" placeholder="خصم العود — لفترة محدودة"></p>' +
      '<p>لينك عند الضغط (اختياري): <input id="hc_bhref" dir="ltr" value="' + esc(bn.href || '') + '" placeholder="#oils"></p>' +
      '<p>صورة البانر — رابط (اختياري): <input id="hc_bimg" dir="ltr" value="' + esc(bn.image || '') + '" placeholder="https://..."></p></div>' +
      '<button class="btn" onclick="saveContent()">حفظ</button><div class="msg" id="cmsg"></div>';
  },

  async reports() {
    const today = new Date().toISOString().slice(0, 10);
    const from = window._repFrom || '', to = window._repTo || '';
    const qs = (from ? '&from=' + from : '') + (to ? '&to=' + to : '');
    const d = await api('reports/sales' + (qs ? '?' + qs.slice(1) : ''));
    let h = '<div class="card"><h3>تقارير المبيعات</h3><div class="row">' +
      '<label>من: <input type="date" id="rep_from" value="' + esc(from) + '"></label>' +
      '<label>إلى: <input type="date" id="rep_to" value="' + esc(to) + '" max="' + today + '"></label>' +
      '<button class="btn" onclick="repRun()">عرض</button></div>' +
      '<p><small>تصدير CSV: ' +
      '<a href="/api/admin/reports/export?kind=sales_by_date' + qs + '">مبيعات باليوم</a> · ' +
      '<a href="/api/admin/reports/export?kind=sales_by_product' + qs + '">مبيعات بالمنتج</a> · ' +
      '<a href="/api/admin/reports/export?kind=orders' + qs + '">كل الطلبات</a></small></p></div>';
    h += '<div class="card"><h3>الطلبات حسب الحالة</h3>' +
      (d.by_status.length ? d.by_status.map(r => '<span class="tag ' + esc(r.status) + '" style="margin-left:6px">' + (STATUS[r.status] || esc(r.status)) + ': ' + r.n + '</span>').join('') : 'مفيش طلبات في الفترة دي') + '</div>';
    h += '<div class="card"><h3>المبيعات باليوم</h3>';
    if (!d.by_date.length) h += 'مفيش مبيعات في الفترة دي.';
    else {
      h += '<table><tr><th>اليوم</th><th>الطلبات</th><th>الإيراد</th></tr>';
      for (const r of d.by_date) h += '<tr><td>' + esc(r.day) + '</td><td>' + r.orders + '</td><td>' + r.revenue_egp + ' ج</td></tr>';
      h += '</table>';
    }
    h += '</div><div class="card"><h3>المبيعات بالمنتج</h3>';
    if (!d.by_product.length) h += 'مفيش مبيعات في الفترة دي.';
    else {
      h += '<table><tr><th>المنتج</th><th>الكمية</th><th>الإيراد</th></tr>';
      for (const r of d.by_product) h += '<tr><td>' + esc(r.name) + '</td><td>' + r.qty + '</td><td>' + r.revenue_egp + ' ج</td></tr>';
      h += '</table>';
    }
    $('#view').innerHTML = h + '</div>';
  },

  async audit() {
    const { entries } = await api('audit-log');
    let h = '<div class="card"><h3>سجل العمليات (آخر 300)</h3>';
    if (!entries.length) h += 'مفيش عمليات لسه.';
    else {
      h += '<div class="table-wrap"><table><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>التفاصيل</th></tr>';
      for (const e of entries) {
        h += '<tr><td><small>' + new Date(e.created_at).toLocaleString('ar-EG') + '</small></td>' +
          '<td>' + esc(e.email || '—') + '</td><td><b>' + esc(e.action) + '</b></td>' +
          '<td><small>' + esc(JSON.stringify(e.detail || {})) + (e.ip ? ' · ' + esc(e.ip) : '') + '</small></td></tr>';
      }
      h += '</table></div>';
    }
    $('#view').innerHTML = h + '</div>';
  },

  async users() {
    const { users } = await api('users');
    let h = '<div class="card"><h3>مستخدمي اللوحة</h3><table><tr><th>البريد</th><th>الدور</th><th>أضيف</th><th></th></tr>';
    for (const u of users) {
      h += '<tr><td dir="ltr">' + esc(u.email) + '</td>' +
        '<td><select onchange="setRole(\\'' + u.id + '\\', this.value)">' +
        '<option value="owner"' + (u.role === 'owner' ? ' selected' : '') + '>مالك</option>' +
        '<option value="staff"' + (u.role === 'staff' ? ' selected' : '') + '>موظف</option></select></td>' +
        '<td><small>' + new Date(u.created_at).toLocaleDateString('ar-EG') + '</small></td>' +
        '<td><button class="btn sec" onclick="resetPass(\\'' + u.id + '\\')">تغيير كلمة السر</button></td></tr>';
    }
    h += '</table></div>' +
      '<div class="card"><h3>إضافة مستخدم</h3>' +
      '<p>البريد: <input id="nu_email" type="email" dir="ltr"></p>' +
      '<p>كلمة السر (١٠ حروف على الأقل): <input id="nu_pass" type="password" dir="ltr"></p>' +
      '<p>الدور: <select id="nu_role"><option value="staff">موظف</option><option value="owner">مالك</option></select></p>' +
      '<p><small>الموظف يقدر يدير المنتجات والطلبات والكوبونات والتقارير. المالك بس اللي يقدر يغيّر الإعدادات ورسوم الشحن والمستخدمين ويشوف سجل العمليات ويصفّر الإحصائيات.</small></p>' +
      '<button class="btn" onclick="addUser()">إضافة</button><div class="msg" id="umsg"></div></div>';
    $('#view').innerHTML = h;
  },
};

function waOrder(o, kind) {
  const ph = String(o.customer_phone || '').replace(/[^0-9]/g, '').replace(/^0/, '20');
  const txt = kind === 'confirm'
    ? 'أهلاً ' + (o.customer_name || '') + '، طلبك من فريد للعطور رقم ' + o.order_no + ' اتأكد. الإجمالي: ' + o.total_egp + ' ج.م. هنوصلك بحالة الشحنة أول بأول.'
    : 'أهلاً ' + (o.customer_name || '') + '، نورتنا في فريد للعطور. لو العطر عجبك، ياريت تقيّمه على الموقع من صفحة العطر، رأيك بيفرق معانا. طلبك: ' + o.order_no;
  return 'https://wa.me/' + ph + '?text=' + encodeURIComponent(txt);
}

function feeRow(g, fee, active) {
  return '<div class="row feerow"><input class="fg" value="' + esc(g || '') + '" placeholder="المحافظة"><input class="ff" type="number" value="' + (fee || '') + '" placeholder="الرسوم"><label><input class="fa" type="checkbox" style="width:auto" ' + (active !== false ? 'checked' : '') + '> مفعل</label></div>';
}
window.addFeeRow = () => $('#feerows').insertAdjacentHTML('beforeend', feeRow('', '', true));
window.saveFees = async () => {
  const fees = [...document.querySelectorAll('.feerow')].map(r => ({
    governorate_ar: r.querySelector('.fg').value.trim(),
    fee_egp: Number(r.querySelector('.ff').value) || 0,
    active: r.querySelector('.fa').checked,
  })).filter(f => f.governorate_ar);
  await api('shipping-fees', 'PUT', { fees });
  const m = $('#fmsg'); m.className = 'msg ok'; m.textContent = 'اتحفظت';
};
window.saveSettings = async () => {
  const cur = window._settings || {};
  const payment = Object.assign({}, cur.payment || {}, {
    mobile_wallet: $('#pay_mobile').value.trim(),
    instapay_mobile: $('#pay_insta').value.trim(),
    bank_account: $('#pay_bank').value.trim(),
    account_name: $('#pay_name').value.trim(),
  });
  const flags = Object.assign({}, cur.flags || {}, {
    orders_enabled: $('#flag_orders').checked,
    paymob_enabled: $('#flag_paymob').checked,
    reviews_enabled: $('#flag_reviews').checked,
  });
  const shipping = Object.assign({}, cur.shipping || {}, {
    carrier_ar: $('#ship_carrier').value.trim(),
    origin_ar: $('#ship_origin').value.trim(),
  });
  await api('settings', 'PUT', { payment, flags, shipping });
  const m = $('#smsg'); m.className = 'msg ok'; m.textContent = 'اتحفظت';
};
window.addRule = async () => {
  const r = await api('loyalty-rules', 'POST', { min_orders: Number($('#lr_min').value), kind: $('#lr_kind').value, value: Number($('#lr_val').value), note: $('#lr_note').value.trim() });
  const m = $('#lmsg');
  if (r && r.ok) { m.className = 'msg ok'; m.textContent = 'اتضافت'; RENDER.loyalty(); }
  else { m.className = 'msg'; m.textContent = 'راجع الأرقام'; }
};
window.toggleRule = async (id, active) => { await api('loyalty-rules/' + id, 'PATCH', { active }); RENDER.loyalty(); };
window.delRule = async (id) => { if (!confirm('تمسح القاعدة دي؟')) return; await api('loyalty-rules/' + id, 'DELETE'); RENDER.loyalty(); };
window.resetAnalytics = async () => {
  if (!confirm('هيتمسح كل عدادات الإحصائيات (زيارات، مشاهدات، سلة، بحث). مفيش تراجع. متأكد؟')) return;
  if (!confirm('تأكيد أخير: المسح نهائي. المنتجات والأسعار والطلبات مش هتتأثر. اضغط موافق للمسح.')) return;
  const r = await api('analytics/reset', 'POST');
  alert('اتمسحت ' + (r.deleted != null ? r.deleted : '') + ' حدث إحصائي.');
  RENDER.dash();
};

window.paSet = (n) => { $('#pa_pct').value = n; };
window.paState = async () => {
  const el = $('#pa_state'); if (!el) return;
  const r = await api('products/price-adjust');
  const sel = $('#pa_cat');
  if (sel && r.groups && sel.options.length < 2) sel.innerHTML = r.groups.map(g => '<option value="' + esc(g.key) + '">' + esc(g.label) + '</option>').join('');
  const lab = {}; (r.groups || []).forEach(g => { lab[g.key] = g.label; });
  const steps = (r.steps || []).map(x => (x.p > 0 ? '+' : '') + (x.p / 100) + '% (' + (lab[x.c] || x.c) + ')').join(' ثم ');
  el.innerHTML = (steps ? 'التعديلات المطبّقة على الأسعار الأساسية بالترتيب: <b>' + esc(steps) + '</b>' : 'مفيش تعديل مطبّق حاليا. الأسعار هي الأسعار الأساسية.') +
    (r.can_undo ? ' <button class="btn danger" onclick="paUndo()">رجّع آخر تعديل</button>' : '');
};
window.paPreview = async () => {
  const pct = Number($('#pa_pct').value);
  const cat = $('#pa_cat').value || 'all';
  const box = $('#pa_prev');
  if (!pct) { box.innerHTML = '<div class="msg">اكتب نسبة غير صفر.</div>'; return; }
  const r = await api('products/price-adjust', 'POST', { pct, cat });
  if (r.error) { box.innerHTML = '<div class="msg">النسبة غير مقبولة (من -90 إلى 300، وحد أقصى خانتين عشريتين).</div>'; return; }
  window._paPrev = { pct, cat, label: r.cat_label, prices: r.prices, products: r.products };
  box.innerHTML = '<div class="card"><b>معاينة: ' + (r.pct > 0 ? '+' : '') + r.pct + '% على ' + esc(r.cat_label) + '</b><br>' +
    (r.prices ? 'هيتغيّر <b>' + r.prices + '</b> سعر في <b>' + r.products + '</b> منتج (زجاجات العطور). ' : '') +
    ((r.formula_groups || []).length ? 'وكمان أسعار: <b>' + esc(r.formula_groups.join('، ')) + '</b> (محسوبة في الموقع). ' : '') +
    'لسه مفيش حاجة اتغيّرت. السعر بعد التعديل في الجدول من الأسعار الحالية.' +
    '<table><tr><th>القسم</th><th>الصنف</th><th>قبل</th><th>بعد</th></tr>' +
    (r.sample || []).map(x => '<tr><td>' + esc(x.group) + '</td><td>' + esc(x.name) + '</td><td>' + x.old + '</td><td>' + x.new + '</td></tr>').join('') +
    '</table><p><button class="btn" onclick="paApply()">أؤكد التطبيق على: ' + esc(r.cat_label) + '</button></p></div>';
};
window.paApply = async () => {
  const pv = window._paPrev; if (!pv) return;
  if (!confirm('هتطبّق ' + pv.pct + '% على: ' + pv.label + '. السلة ورسالة الواتساب هيستخدموا الأسعار الجديدة. متأكد؟')) return;
  const r = await api('products/price-adjust', 'POST', { pct: pv.pct, cat: pv.cat, confirm: true, expect_prices: pv.prices, expect_products: pv.products });
  if (r.error) { alert(r.error === 'preview_changed' ? 'الأسعار اتغيّرت من وقت المعاينة. اعمل معاينة جديدة.' : 'ماتطبّقش: ' + r.error); return; }
  alert('اتطبّق.');
  window._paPrev = null;
  RENDER.products();
};
window.paUndo = async () => {
  if (!confirm('هترجّع آخر تعديل على الأسعار لحالته قبل التطبيق. متأكد؟')) return;
  const r = await api('products/price-adjust/undo', 'POST', { confirm: true });
  if (r.error) { alert('ماينفعش التراجع: ' + r.error); return; }
  alert('اتراجع آخر تعديل.');
  RENDER.products();
};

window.addCoupon = async () => {
  await api('coupons', 'POST', { code: $('#ccode').value, kind: $('#ckind').value, value: Number($('#cval').value), min_subtotal_egp: Number($('#cmin').value) || 0 });
  RENDER.coupons();
};
window.toggleCoupon = async (id, active) => { await api('coupons/' + id, 'PATCH', { active }); RENDER.coupons(); };
window.modReview = async (id, status) => { await api('reviews/' + id, 'PATCH', { status }); RENDER.reviews(); };
window.setOrderStatus = async (id, status) => {
  const label = (typeof STATUS !== 'undefined' && STATUS[status]) || status;
  if (!confirm('تحويل الطلب لحالة «' + label + '»؟ العميل ممكن يشوف التغيير على طول.')) { RENDER.orders(); return; }
  await api('orders/' + id, 'PATCH', { status });
};
window.editProduct = async (id) => {
  const p = window._products.find(x => x.id === id);
  if (!p) return;
  const prices = (p.prices || []).filter(x => x.size_ml);
  const stockRows = p.stock || [];
  const stockOf = (sz, tier) => { const r = stockRows.find(x => x.size_ml === sz && x.tier === tier); return r ? r.on_hand : ''; };
  const sizes2 = [30, 55, 110];
  $('#view').innerHTML = '<div class="card"><h3>تعديل: ' + esc(p.name_ar) + '</h3>' +
    '<p>الكود (SKU): <input id="ep_sku" dir="ltr" value="' + esc(p.sku || '') + '" placeholder="FP-001"></p>' +
    '<p>الاسم: <input id="ep_name" value="' + esc(p.name_ar) + '"></p>' +
    '<p>الوصف/النوتات: <textarea id="ep_notes">' + esc(p.notes_ar || '') + '</textarea></p>' +
    '<p><label><input type="checkbox" id="ep_active" style="width:auto" ' + (p.active ? 'checked' : '') + '> مفعل على الموقع</label></p>' +
    '<h3>الأسعار</h3>' + prices.map((x, i) =>
      '<div class="row"><span>' + x.size_ml + ' مل (' + x.tier + ')</span><input type="number" id="ep_p' + i + '" value="' + x.price_egp + '"></div>').join('') +
    '<h3>الكمية</h3><p style="color:var(--ink2);font-size:13px">سيب الخانة فاضية لو مش عايز تسجّل كمية. المتجر مش بيعرض مخزون غير للأرقام اللي بتكتبها هنا بنفسك.</p>' +
    sizes2.map(sz => '<div class="row"><span>' + sz + ' مل</span>' +
      '<input type="number" min="0" id="ep_s_lux' + sz + '" placeholder="فاخر" value="' + stockOf(sz, 'lux') + '">' +
      '<input type="number" min="0" id="ep_s_reg' + sz + '" placeholder="عادي" value="' + stockOf(sz, 'reg') + '"></div>').join('') +
    '<br><button class="btn" onclick="saveProduct(\\'' + id + '\\')">حفظ</button> <button class="btn sec" onclick="go(\\'products\\')">رجوع</button><div class="msg" id="epmsg"></div></div>';
  window._editSizes = sizes2;
  window._editPrices = prices;
};
window.addProduct = async () => {
  const m = $('#npmsg');
  const sizes = [30, 55, 110];
  const prices = [];
  for (let i = 0; i < sizes.length; i++) {
    const lux = Number($('#np_lux' + i).value), reg = Number($('#np_reg' + i).value);
    if (!lux || !reg || lux <= 0 || reg <= 0) { m.className = 'msg err'; m.textContent = 'اكتب الأسعار الستة كلها (أرقام أكبر من صفر)'; return; }
    prices.push({ size_ml: sizes[i], tier: 'lux', price_egp: lux }, { size_ml: sizes[i], tier: 'reg', price_egp: reg });
  }
  const body = { name_ar: $('#np_name').value.trim(), slug: $('#np_slug').value.trim(), notes_ar: $('#np_notes').value.trim() || null,
    gender: $('#np_gender').value, family: $('#np_family').value, active: $('#np_active').checked, prices };
  if (!body.name_ar || !body.slug) { m.className = 'msg err'; m.textContent = 'الاسم والسلاج مطلوبين'; return; }
  const r = await api('products', 'POST', body);
  if (r.ok) { m.className = 'msg ok'; m.textContent = 'اتضاف'; go('products'); }
  else { m.className = 'msg err'; m.textContent = r.error === 'slug_taken' ? 'السلاج ده مستخدم قبل كده' : r.error === 'owner only' ? 'للمالك بس' : 'راجع البيانات: ' + (r.error || ''); }
};
window.saveProduct = async (id) => {
  const prices = window._editPrices.map((x, i) => ({ size_ml: x.size_ml, tier: x.tier, price_egp: Number($('#ep_p' + i).value) || x.price_egp }));
  const stock = [];
  for (const sz of (window._editSizes || [30, 55, 110])) {
    for (const tier of ['lux', 'reg']) {
      const el = $('#ep_s_' + tier + sz);
      if (!el) continue;
      const v = el.value.trim();
      if (v !== '') stock.push({ size_ml: sz, tier, on_hand: Number(v) });
    }
  }
  const r = await api('products/' + id, 'PATCH', { sku: $('#ep_sku').value.trim() || undefined, name_ar: $('#ep_name').value, notes_ar: $('#ep_notes').value, active: $('#ep_active').checked, prices, stock });
  const m = $('#epmsg');
  if (r && r.ok === false) { m.className = 'msg err'; m.textContent = r.error === 'sku_taken' ? 'الكود ده مستخدم لمنتج تاني' : r.error === 'bad_sku' ? 'الكود لازم يكون زي FP-001' : 'متحفظش: ' + (r.error || ''); return; }
  m.className = 'msg ok'; m.textContent = 'اتحفظ';
};
window.custDetail = async (id) => {
  const d = await api('customers/' + id);
  const c = d.customer;
  let h = '<div class="card"><h3>' + esc(c.name || c.phone) + '</h3>' +
    '<p><small dir="ltr">' + esc(c.phone) + '</small> — ' + esc([c.governorate, c.city, c.address].filter(Boolean).join('، ') || 'بدون عنوان') + '</p></div>' +
    '<div class="card"><h3>طلباته (' + d.orders.length + ')</h3>';
  if (!d.orders.length) h += 'مفيش طلبات.';
  else {
    h += '<table><tr><th>رقم</th><th>التاريخ</th><th>الطلب</th><th>الحالة</th><th>الإجمالي</th></tr>';
    for (const o of d.orders) {
      h += '<tr><td>' + esc(o.order_no) + '</td><td><small>' + new Date(o.created_at).toLocaleDateString('ar-EG') + '</small></td>' +
        '<td><small>' + esc(o.items || '—') + '</small></td>' +
        '<td><span class="tag ' + o.status + '">' + (STATUS[o.status] || o.status) + '</span></td><td>' + o.total_egp + ' ج</td></tr>';
    }
    h += '</table>';
  }
  h += '</div><button class="btn sec" onclick="go(\\'customers\\')">رجوع للعملاء</button>';
  $('#view').innerHTML = h;
};
window.saveContent = async () => {
  const cur = (window._settings || {}).home_content || {};
  const home_content = Object.assign({}, cur, {
    announcement_ar: $('#hc_ann').value.trim(),
    banner: { active: $('#hc_bact').checked, text_ar: $('#hc_btxt').value.trim(), href: $('#hc_bhref').value.trim(), image: $('#hc_bimg').value.trim() },
  });
  await api('settings', 'PUT', { home_content });
  const m = $('#cmsg'); m.className = 'msg ok'; m.textContent = 'اتحفظ — التغيير باين على الموقع خلال دقيقة';
};
window.repRun = () => { window._repFrom = $('#rep_from').value; window._repTo = $('#rep_to').value; RENDER.reports(); };
window.setRole = async (id, role) => {
  const r = await api('users/' + id, 'PATCH', { role }).catch(() => null);
  if (!r) return;
  if (r.error) alert(r.error === 'cannot_change_own_role' ? 'مينفعش تغيّر دورك بنفسك' : 'حصل خطأ');
  RENDER.users();
};
window.resetPass = async (id) => {
  const p = prompt('كلمة السر الجديدة (١٠ حروف على الأقل):');
  if (!p) return;
  const r = await api('users/' + id, 'PATCH', { password: p });
  alert(r && r.ok ? 'اتغيّرت — المستخدم هيحتاج يسجل دخول من جديد' : 'كلمة السر قصيرة أو حصل خطأ');
};
window.addUser = async () => {
  const r = await api('users', 'POST', { email: $('#nu_email').value.trim(), password: $('#nu_pass').value, role: $('#nu_role').value });
  const m = $('#umsg');
  if (r && r.ok) { m.className = 'msg ok'; m.textContent = 'اتضاف'; RENDER.users(); }
  else { m.className = 'msg err'; m.textContent = r && r.error === 'email_taken' ? 'البريد ده موجود' : (r && r.error === 'weak_password' ? 'كلمة السر قصيرة' : 'راجع البيانات'); }
};

const NL = String.fromCharCode(10);
async function rawGet(p) { try { const r = await fetch('/api/admin/' + p); return r.ok ? await r.json() : null; } catch (e) { return null; } }
/* unified search across orders, customers and products */
(function () {
  const hd = document.querySelector('header'); if (!hd) return;
  const w = document.createElement('div'); w.style.cssText = 'position:relative;flex:1;max-width:340px;margin:0 14px';
  w.innerHTML = '<input id="gs" type="search" placeholder="بحث في الطلبات والعملاء والمنتجات" style="background:#2a2a2a;color:#fff;border-color:#444"><div id="gsr" style="display:none;position:absolute;top:42px;inset-inline:0;background:#fff;color:#1a1a1a;border:1px solid var(--line);border-radius:10px;max-height:60vh;overflow:auto;z-index:50;box-shadow:0 8px 24px rgba(0,0,0,.2)"></div>';
  hd.insertBefore(w, $('#logoutBtn'));
  const AR = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ة': 'ه', 'ى': 'ي' };
  const nz = s => String(s == null ? '' : s).toLowerCase().split('').map(c => AR[c] || c).join('');
  let cache = null, at = 0, tm;
  async function load() { if (cache && Date.now() - at < 60000) return cache; const [o, c, p] = await Promise.all([rawGet('orders'), rawGet('customers'), rawGet('products')]); cache = { o: (o && o.orders) || [], c: (c && c.customers) || [], p: (p && p.products) || [] }; at = Date.now(); return cache; }
  async function run() {
    const q = nz($('#gs').value.trim()), box = $('#gsr');
    if (q.length < 2) { box.style.display = 'none'; return; }
    const d = await load();
    const orders = d.o.filter(o => nz([o.order_no, o.customer_name, o.customer_phone].join(' ')).indexOf(q) >= 0).slice(0, 6);
    const cust = d.c.filter(c => nz([c.name, c.phone, c.governorate].join(' ')).indexOf(q) >= 0).slice(0, 6);
    const prods = d.p.filter(p => nz([p.name_ar, p.name_en, p.slug, p.sku, p.inspired_by].join(' ')).indexOf(q) >= 0).slice(0, 6);
    const sec = (t, k, arr, f) => arr.length ? '<div style="padding:6px 12px;background:#f7f5f0;font-size:12px;color:var(--ink2)">' + t + '</div>' + arr.map(x => '<div data-go="' + k + '" style="padding:9px 12px;cursor:pointer;border-bottom:1px solid var(--line);font-size:14px">' + f(x) + '</div>').join('') : '';
    const h = sec('الطلبات', 'orders', orders, o => esc(o.order_no) + ' · ' + esc(o.customer_name) + ' · ' + o.total_egp + ' ج') + sec('العملاء', 'customers', cust, c => esc(c.name) + ' · ' + esc(c.phone)) + sec('المنتجات', 'products', prods, p => esc(p.name_ar) + ' · ' + esc(p.sku || '') + ' · ' + esc(p.slug));
    box.innerHTML = h || '<div style="padding:12px;font-size:14px">مفيش نتائج</div>'; box.style.display = 'block';
    [].forEach.call(box.querySelectorAll('[data-go]'), e => { e.onclick = () => { box.style.display = 'none'; go(e.getAttribute('data-go')); }; });
  }
  $('#gs').oninput = () => { clearTimeout(tm); tm = setTimeout(run, 250); };
  document.addEventListener('click', e => { if (!w.contains(e.target)) $('#gsr').style.display = 'none'; });
})();

(async () => { try { const me = await api('me'); ROLE = me.role || 'staff'; showApp(); go('dash'); } catch (e) { showLogin(); } })();
</script>
</body>
</html>`;
}
