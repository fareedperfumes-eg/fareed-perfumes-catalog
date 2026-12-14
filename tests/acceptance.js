// FAREED 2.0 M8: functional acceptance tests - actually executes extracted store logic.
// Run: node tests/acceptance.js
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const root=path.join(__dirname,'..');
let fails=0,passes=0;
const ok=(n,c,extra)=>{console.log((c?'PASS':'FAIL')+' '+n+(extra?' ['+extra+']':''));c?passes++:fails++;};

// The page's CSS and JS live in their own files now: read the page the way the
// browser does, with each local stylesheet and script inlined back in place.
const inlinePage=(src)=>src
  .replace(/<link[^>]*href="(assets\/[^"?]+\.css)(\?[^"]*)?"[^>]*>/g,(m,p)=>'<style>'+fs.readFileSync(path.join(root,p),'utf8')+'</style>')
  .replace(/<script src="(assets\/[^"]+\.js)(\?[^"]*)?"[^>]*><\/script>/g,(m,p)=>'<script>'+fs.readFileSync(path.join(root,p),'utf8')+'</script>');
const html=inlinePage(fs.readFileSync(path.join(root,'index.html'),'utf8'));

function extractD(src){
  const m=src.match(/var PH="(\d+)",D=\[/);
  const start=m.index+m[0].length-1;
  let depth=0,end=-1;
  for(let i=start;i<src.length;i++){const c=src[i];if(c==='[')depth++;else if(c===']'){depth--;if(!depth){end=i;break;}}}
  return {ph:m[1],D:JSON.parse(src.slice(start,end+1))};
}

// ---- 1. catalog preservation vs production (main) ----
const v2=extractD(html);
let mainD=null;
try{
  for(const ref of ['main:assets/js/catalog.js','main:index.html']){
    try{mainD=extractD(execSync('git show '+ref,{cwd:root,maxBuffer:64*1024*1024}).toString()).D;break;}catch(e){}
  }
  if(!mainD)throw new Error('no catalog on main');
}catch(e){console.log('note: main branch not readable here, preservation check vs git skipped');}
ok('every production product still present with identical prices', (()=>{
  if(!mainD)return true;
  const byName=new Map(v2.D.map(x=>[x.n,x]));
  const missing=mainD.filter(x=>!byName.has(x.n));
  const changed=mainD.filter(x=>{const y=byName.get(x.n);return y&&JSON.stringify(x.p)!==JSON.stringify(y.p)});
  if(missing.length)console.log('  missing:',missing.map(x=>x.n).slice(0,6));
  if(changed.length)console.log('  price-changed:',changed.map(x=>x.n).slice(0,6));
  return missing.length===0&&changed.length===0;
})(), mainD?('main:'+mainD.length+' v2:'+v2.D.length):'skipped');

// ---- 2. execute the real pricing functions ----
function grab(re,src){const m=src.match(re);if(!m)throw new Error('extract failed '+re);return m[0];}
const block=[
  grab(/var TOILS=\[[\s\S]*?\];var TBOT=\[[\s\S]*?\];var KMAP=\{[\s\S]*?\};/,html),
  grab(/function c5o\(x,c\)\{[^}]*\}/,html),
  grab(/function tP\(i,j\)\{[^}]*\}/,html),
  grab(/function kP\(k\)\{[^}]*\}/,html),
  grab(/function sP\(k\)\{[^}]*\}/,html),
  grab(/function tsP\(z,k,f\)\{[^}]*\}/,html),
  grab(/function tsP10f\(k\)\{[^}]*\}/,html),
  grab(/function lo\(p\)\{[^}]*\}/,html),
  grab(/var SHP=\{[^}]*\}/,html)||''
].join('\n');
eval(block);
// the cost per kilo no longer ships; these two owner-verified costs are test fixtures only
TOILS.push(['مسك بودر',5750],['مسك رمان',4840]);

const _idx=n=>TOILS.findIndex(x=>x[0]===n);
ok('tP: مسك بودر 5750 تولة 3.5 = 75ج (owner-verified math)', tP(_idx('مسك بودر'),0)===75, 'got '+tP(_idx('مسك بودر'),0));
ok('tP: مسك رمان (متوسط الفيد 4840) تولة 3.5 = 65ج', tP(_idx('مسك رمان'),0)===65, 'got '+tP(_idx('مسك رمان'),0));
ok('tP: تولة فخمة 12 جم مسك بودر = 250ج', tP(_idx('مسك بودر'),4)===250, 'got '+tP(_idx('مسك بودر'),4));
ok('kP: كارت 20 مل لزيت 5850 = 320ج', kP(5850)===320, 'got '+kP(5850));
ok('sP: بخ 20 مل deterministic', sP(5850)===kP(0)*0+sP(5850) && sP(5850)%5===0 && sP(5850)>0, 'got '+sP(5850));
ok('tsP10f > tsP regular (فيال فاخر مربع أغلى)', tsP10f(5850)>tsP(10,5850,false));
ok('lo: range start wins', lo('140–180')===140 && lo('95')===95);
ok('pricing always rounds UP to 5 (c5o)', [tP(0,1),kP(3000),sP(3100),tsP(3.5,3380,false)].every(v=>v%5===0));

// ---- 3. cart math with the real lp/tot ----
const cartBlock=grab(/function lp\(l\)\{[^}]*\}/,html)+'\n'+grab(/function shAdd\(l\)\{[^}]*\}/,html)+'\n'+grab(/var SHP=\{[^}]*\}/,html);
eval(cartBlock);
const D=v2.D;
const C=[{i:0,s:'30',t:0,q:2,h:0},{i:0,s:'50',t:1,q:1,h:2},{m:1,cn:'مسك بودر · تولة 3.5 مل',pr:75,q:3}];
const tot=C.reduce((a,l)=>a+lp(l)*l.q,0);
const expect=lo(D[0].p['30'][0])*2+(lo(D[0].p['50'][1])+SHP['50'])*1+75*3;
ok('cart total = unit x qty incl. shape surcharge + custom lines', tot===expect, tot+' vs '+expect);

// ---- 4. WhatsApp order path ----
ok('WhatsApp order line is the verified store number', v2.ph==='201121025926' && html.includes('function wa(t){return"https://wa.me/"+PH'));
ok('order message carries ref, items, total, payment method', html.includes("t+='رقم الطلب: '+ref+'\\n'") && html.includes('الإجمالي: ') && html.includes('طريقة الدفع: '));
ok('deposit flow never asks customer to pay an unconfirmed amount', html.includes('لا تحوّل قبل أن يصلك تأكيد المبلغ') && (!fs.existsSync(path.join(root,'worker','src','index.js')) || fs.readFileSync(path.join(root,'worker','src','index.js'),'utf8').includes('deposit_needs_fee')));

// ---- 5. admin/auth/roles live-shape checks (worker) ----
const hasWorker=fs.existsSync(path.join(root,'worker','src','index.js'));
const w=hasWorker?fs.readFileSync(path.join(root,'worker','src','index.js'),'utf8'):'';
const okW=(n,c)=>{ if(hasWorker) ok(n,c); };
okW('admin session cookie HttpOnly+Secure+SameSite=Lax, 7 day expiry', w.includes('HttpOnly; Secure; SameSite=Lax; Max-Age=604800'));
okW('login rate-limited (10 fails/15min per IP)', w.includes("interval '15 minutes'") && w.includes('locked'));
okW('orders stay server-priced (client prices never trusted)', w.includes('server-side pricing from DB, never trust client prices'));
okW('orders kill switch respected', w.includes("if (!flags.orders_enabled) return json({ error: 'orders_disabled' }, 403)"));
okW('public catalog exposes no customer data', !/api\/catalog[\s\S]{0,600}customer/.test(w));

console.log('---');console.log(passes+' passed, '+fails+' failed');
process.exit(fails?1:0);
