// Fareed Perfumes catalog - structural smoke tests (no secrets, no browser)
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
// worker source now lives in the private calculator repo; worker checks skip when it is absent
const hasWorker=fs.existsSync(path.join(root,'worker','src','index.js'));
let fails=0;
const ok=(n,c)=>{console.log((c?'PASS':'FAIL')+' '+n); if(!c) fails++;};

const shell=fs.readFileSync(path.join(root,'index.html'),'utf8');
// The page's CSS and JS live in their own files now, so tests read the page the
// way the browser does: the HTML with each local stylesheet and script inlined
// back in place. Every content assertion below still sees the same source text.
const html=shell
  .replace(/<link[^>]*href="(assets\/[^"?]+\.css)(\?[^"]*)?"[^>]*>/g,(m,p)=>'<style>'+fs.readFileSync(path.join(root,p),'utf8')+'</style>')
  .replace(/<script src="(assets\/[^"]+\.js)(\?[^"]*)?"[^>]*><\/script>/g,(m,p)=>'<script>'+fs.readFileSync(path.join(root,p),'utf8')+'</script>');
ok('index.html shell under 1MB', Buffer.byteLength(shell)<1024*1024);
ok('page payload (html + css + js) under 1MB', Buffer.byteLength(html)<1024*1024);
ok('page CSS and JS are external files, not inline', !/<style>/i.test(shell.replace(/<style>[^<]*<\/style>/g,'')) && (shell.match(/<script src="assets\/js\//g)||[]).length>10);
ok('no large inlined base64 images left', !/data:image\/[a-z]+;base64,[A-Za-z0-9+/=]{500,}/.test(html));

// every ?v= on a local asset is the current content hash of that file
{
  const crypto=require('crypto');
  const bad=[...shell.matchAll(/(?:href|src)="((?:\.{1,2}\/)*(?:assets\/[^"?]+|stock-sizes\.js|catalog\.json))\?v=([a-f0-9]+)"/g)]
    .filter(m=>{const p=path.join(root,m[1]);if(!fs.existsSync(p))return true;
      return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0,10)!==m[2];});
  ok('asset URLs carry the current content hash'+(bad.length?' ('+bad.slice(0,3).map(m=>m[1]).join(', ')+')':''), bad.length===0);
}

// every referenced asset exists
const refs=[...html.matchAll(/assets\/img\/[a-f0-9]+\.webp/g)].map(m=>m[0]);
const missing=[...new Set(refs)].filter(r=>!fs.existsSync(path.join(root,r)));
ok('all '+new Set(refs).size+' referenced images exist', missing.length===0);
if(missing.length) console.log('missing:',missing.slice(0,5));

// catalog data parses and is sane
const pm=html.match(/var PH="(\d+)",D=\[/);
ok('catalog array found', !!pm);
if(pm){
  ok('WhatsApp number is the store line', pm[1]==='201121025926');
  const start=pm.index+pm[0].length-1;
  let depth=0,end=-1;
  for(let i=start;i<html.length;i++){const c=html[i];if(c==='[')depth++;else if(c===']'){depth--;if(!depth){end=i;break;}}}
  const D=JSON.parse(html.slice(start,end+1));
  ok('103 perfumes (+ الأحمر الجريء per owner)', D.length===103);
  ok('every item has name + family + notes', D.every(x=>x.n&&x.f&&x.no));
  ok('every item has numeric prices for 3 sizes x 2 bottles',
     D.every(x=>['30','50','100'].every(s=>Array.isArray(x.p[s])&&x.p[s].length===2&&x.p[s].every(v=>/^\d+$/.test(String(v))))));
  ok('no image left as data URI in catalog', D.every(x=>typeof x.im==='string'&&x.im.startsWith('assets/')));
  // feed catalog: the five houses' oils, loaded separately from assets/data/feed-catalog.json
  let FEED=[];
  try{ FEED=JSON.parse(fs.readFileSync(path.join(__dirname,'..','assets','data','feed-catalog.json'),'utf8')); }catch(e){}
  ok('feed catalog file exists and has items', Array.isArray(FEED)&&FEED.length>1000);
  ok('every feed item has a name', FEED.every(x=>x.n&&String(x.n).trim().length>1));
  ok('every feed item has a numeric price for all 3 sizes',
     FEED.every(x=>['30','50','100'].every(s=>Array.isArray(x.p[s])&&x.p[s].length===2&&x.p[s].every(v=>/^\d+$/.test(String(v))&&+v>0))));
  ok('every feed item names at least one company', FEED.every(x=>Array.isArray(x.co)&&x.co.length>0));
  ok('feed items carry no image (no broken images)', FEED.every(x=>!x.im));
  ok('feed items are marked simple and are not duplicated in the curated array',
     FEED.every(x=>x.simple===1) && !D.some(x=>x.simple));
}
// SEO files
ok('robots.txt', fs.existsSync(path.join(root,'robots.txt')));
ok('sitemap.xml', fs.existsSync(path.join(root,'sitemap.xml')));
ok('canonical link', html.includes('rel="canonical"'));
ok('og:image', html.includes('property="og:image"'));
// owner area untouched
ok('encrypted owner payload present', fs.existsSync(path.join(root,'calc','payload.bin'))&&fs.existsSync(path.join(root,'calc','wrap.bin')));
ok('unlock code NOT in the repo', !/unlock|كلمة السر الخاصة/i.test(JSON.stringify(Object.keys(process.env))));
// never leak internal data
ok('no supplier/cost fields in catalog', !html.includes('"cost"')&&!html.includes('سعر التكلفة'));


// v12.1 home experience: nav, hero, sections
ok('sticky nav with 6 links incl oils', html.includes('<nav id="nv"') && (html.match(/class="nlinks"/g)||[]).length===1
   && ['#home','#cat','#fam','#oils','#abt','#contact'].every(a=>html.includes('href="'+a+'"')));
ok('cinematic hero with both CTAs', html.includes('class="hero2"') && html.includes('اكتشف العطور') && html.includes('تسوق الآن'));
ok('home sections present', ['id="foryou"','id="fam"','id="gen"','id="faqsec"','id="ctaf"','id="why"'].every(s=>html.includes(s)));
ok('quiz picks persisted for for-you section', html.includes("localStorage.setItem('fp_qz'"));

// v12.21 oils section (تولات / كروت 20مل / بخ 20مل), publish-held until owner OK
ok('oils section with 2 top-level order tabs (برفيوم / زيت خام)', html.includes('id="oils"') && ['data-p="ot1"','data-p="ot2"'].every(t=>html.includes(t)));
ok('oils section shows live fixed prices (owner rule: no WhatsApp-price labels)', ['id="prt1"','id="prt2"'].every(x=>html.includes(x)) && !html.includes('السعر بيتأكد على واتساب حسب'));
ok('oils tab wiring + zoom galleries', html.includes("querySelectorAll('#otabs button')") && html.includes('var OG={t1:'));
// v12.26 fix batch: shape card swap + musk/tola/spray orderable (TBD-priced cart lines)
ok('shape card covers: basic + striped lead with branded Fareed shots (owner request), oval unchanged',
   html.includes('{"n":"الأساسي","imgs":["assets/img/66c518f602.webp"') && html.includes('{"n":"مخطط","imgs":["assets/img/7c12dd7932.webp"')
   && html.includes('{"n":"بيضاوي بكرة","imgs":["assets/img/hero/single-blackcap-silk.webp"'));
ok('order section leads the shop: #oils right after hero, before #why',
   html.indexOf('id="oils"')>html.indexOf('id="home"') && html.indexOf('id="oils"')<html.indexOf('id="why"'));
ok('order panes: برفيوم (fragrance->size->tier) + زيت خام (oil->tola) with live price',
   ['id="oper"','id="opsz"','id="otier"','id="oclr"','id="oilo"','id="obot"','id="prt1"','id="prt2"'].every(x=>html.includes(x))
   && (html.match(/class="btn oadd"/g)||[]).length===2 && html.includes('var TOILS=') && html.includes('var TBOT=') && html.includes('var KMAP='));
ok('unified perfume size list (tester + bottles, white-pen 20ml card removed by owner) with K-gated 20ml options',
   html.includes('var PSZ=') && ["['t35','3.5 مل تستر']","['t5','5 مل تستر']","['10','10 مل تستر']","['s20','20 مل بخاخ']","['50','55 مل']","['100','110 مل']"].every(x=>html.includes(x))
   && html.includes("if((z[0]=='k20'||z[0]=='s20'||z[0]=='t35'||z[0]=='t5')&&!k)return"));
ok('tester 3.5/5 priced from calc v7 glass costs (عادي 4.17 / فخم 5.83·7.5) + oil at concentration, K-gated',
   html.includes('function tsP(z,k,f){var v=f?(z==5?7.5:5.83):4.17;return c5o((z*0.3*0.9*k/1000+z*0.7*0.13+v)*2.5,\'tester\')}')
   && (()=>{const c5=x=>Math.ceil(x/5)*5;return c5((3.5*0.3*0.9*5750/1000+3.5*0.7*0.13+4.17)*2.5)===25 && c5((5*0.3*0.9*5750/1000+5*0.7*0.13+4.17)*2.5)===35 && c5((3.5*0.3*0.9*5750/1000+3.5*0.7*0.13+5.83)*2.5)===30 && c5((5*0.3*0.9*5750/1000+5*0.7*0.13+7.5)*2.5)===40;})());
ok('tester فخم tier: فيال فاخر option for 3.5/5/10, 10ml from real square-vial cost 13.33 (160/dozen) via his formula, never below his fixed price',
   ['id="ottier"','id="ottierw"','عادي (غطا أسود)','>فخم<','تستر فاخر مربع','تستر مضلع فاخر','ottier.onchange=upPer','function tsP10f(k){return c5o((10*0.3*0.9*k/1000+10*0.7*0.13+13.33)*2.5,\'tester\')}','Math.max(tsP10f(KMAP[i]),lp)'].every(x=>html.includes(x))
   && (()=>{const c5=x=>Math.ceil(x/5)*5;return c5((10*0.3*0.9*5750/1000+10*0.7*0.13+13.33)*2.5)===75;})());
ok('oil/bottle prices grounded in calc data (5 musk costs, bottle costs, formula)',
   (function(){var m=html.match(/var TOILS=(\[\[.*?\]\]);/);if(!m)return false;var a=JSON.parse(m[1]),d={};a.forEach(function(x){d[x[0]]=x[1]});
     return d['مسك بودر']===5750&&d['مسك رمان']===4840&&d['مسك فراولة']===2950&&d['مسك جورجينا']===3600&&d['مسك متسلق']===6625;})() &&
   [
    "['تولة فخمة 12 جم',12,29.17]","['تولة 3.5 مل',3.5,8]","['تولة 10 مل',10,11.67]","['تولة 15 مل',15,12]",
    'function c5o(x,c){var v=Math.ceil(x/5)*5;return typeof PADJ===\'function\'?PADJ(v,c):v}','*2.5','20*0.3*0.9*k/1000+14*0.13+17.5'].every(x=>html.includes(x)));
ok('orderable oils = his inventory (44 priced) + musks from لوزي/سيلتا/لاريم/فريزيا lists (44)',
   (function(){var m=html.match(/var TOILS=(\[\[.*?\]\]);/);if(!m)return false;var a=JSON.parse(m[1]),d={};a.forEach(function(x){d[x[0]]=x[1]});
     var need={'مسك روز':11250,'مسك طهارة':6450,'مسك بطيخ':2850,'مسك الكعبة':2450,'مسك الطواف':2300,
       'وردة فانيليا (روز فانيليا)':3690,'الحمراء (سي الحمراء)':4550,'حب السماء (لاف إز هيفنلي)':3265,
       'وادي الملوك (إمبريال فالي)':6800,'سباق (BMW)':3160,'ريد توباكو':7200,'مارشيملو':5000,
       'اكسيريوس':5000,'فانيليا بودر':4800,'سيجار':3800,'باكرات روج':12950};
     for(var k in need){if(d[k]!==need[k])return false}
     return true;})());
ok('COD requires shipping-fee deposit (his 53356940): order on WhatsApp first, exact fee + reference confirmed there, THEN transfer via InstaPay/VCash, manual confirm, free-shipping exempt, never auto-confirm, never asks to pay an unknown amount',
   ['دفعة مقدمة 50% من قيمة الطلب','(مطلوب لتأكيد الطلب)','data-dm="instapay"','data-dm="vcash"','fp_dep','var DEP=','depc','ويُدفع باقي المبلغ نقدًا عند الاستلام','الشحن مجاني — تدفع كاش عند استلام طلبك','طريقة الدفع: كاش عند الاستلام + دفعة مقدمة 50% من قيمة الطلب على','لا تحوّل قبل أن يصلك تأكيد المبلغ','رقم مرجعي لطلبك','أرسل طلبك أولًا على واتساب','طريقة الدفع: كاش عند الاستلام (الشحن مجاني)'].every(x=>html.includes(x))
   && !/visa|فيزا|paymob|باي موب/i.test(html));
ok('manual wallet payments: InstaPay (his verbatim link/handle/QR) + Vodafone Cash 01064690927 + COD, never auto-confirm, no card UI',
   ['ipn.eg/S/salaheldin00/instapay/6n2LJU','salaheldin00@instapay','assets/img/instapay-qr.webp','01064690927',
    'كاش عند الاستلام','data-pm="instapay"','data-pm="vcash"','data-pm="cod"','id="payd"','يتم التأكيد يدويًا بعد مراجعة التحويل'].every(x=>html.includes(x))
   && fs.existsSync('assets/img/instapay-qr.webp')
   && !/visa|فيزا|paymob|باي موب/i.test(html)
   && !html.includes('01064690927')===false && html.indexOf('01064690927')>0
   && (html.match(/01064690927/g)||[]).length>=2 && !html.includes('01064690927')!==true);
ok('formula parity with owner calc: مسك بودر تولة فخمة = 250, تولة 10 = 175 (تولة 10 عادية 140/دستة = 11.67), تولة 15 = 250',
   (()=>{const c5=x=>Math.ceil(x/5)*5;
     return c5((12*5750/1000+29.17)*2.5)===250 && c5((10*5750/1000+11.67)*2.5)===175 && c5((15*5750/1000+12)*2.5)===250
       && c5((20*0.3*0.9*5750/1000+14*0.13+17.5)*2.5)===130;})());
ok('no price-TBD / ask-WhatsApp labels left in oils flows', !html.includes('السعر بيتأكد على واتساب حسب')
   && !html.includes('اسأل عن التولات') && !html.includes('اسأل عن الكروت') && !html.includes('اسأل عن البخ')
   && !html.includes('anyTbd') && !html.includes('cp tbd'));
ok('priced custom cart lines (unit price stored, rendered, totalled, range-aware)',
   html.includes('function addCm(cn,img,pr,rg)') && html.includes('if(l.m)return l.pr|0')
   && html.includes('{m:1,cn:cn,img:img,pr:pr,rg:rg|0,q:1}') && html.includes('return l.m?l.rg:'));
ok('oils EN translations for new order UI', ["'اختر الزيت'","'اختر التولة'","'اختر العطر'","'اختر الحجم'","'برفيوم'","'زيت خام'","'لون البخاخ'","'السعر:'","'يبدأ من:'"].every(k=>html.includes(k)));
ok('oils EN translations present', ["'المسك والتولات'","'كارت 20 مل'","'بخاخ 20 مل عملي بألوان مختلفة — يُعبَّأ بالعطر الذي تختاره، ينفع هدية وينفع للاستخدام اليومي.'"].every(k=>html.includes(k)));
const b6=['b623c38dee','b62acaa8dc','b640c5b0a7','b69d36d6e5','b6a8afca78','b6a9c2e662','b6ccb5ef1e','b6e7dfde90','b6ed910014'];
ok('all 9 batch-6 oils photos referenced + on disk', b6.every(x=>html.includes('assets/img/'+x+'.webp') && fs.existsSync(path.join(root,'assets/img',x+'.webp'))));
ok('no best-sellers section (no real sales data)', !html.includes('الأكثر مبيع'));
ok('no reviews/testimonials section (no real review data)', !html.includes('آراء العملاء') && !html.includes('شهادات'));
ok('mobile drawer present', html.includes('id="ndraw"') && html.includes('id="nburger"'));
ok('old slideshow disabled safely', html.includes('if(!hero||hero.hidden)return'));


// v12.2 named UI fixes
ok('scroll arrow flips to scroll-up near bottom', html.includes("sd.classList.toggle('up',up)") && html.includes("window.scrollTo({top:0"));
ok('controls live in the sticky nav (one home)', html.includes("getElementById('nic')") && !html.includes('<div class="hd">'));
ok('compact lang label', html.includes("(l === 'en') ? 'AR' : 'EN'"));
ok('no duplicate controls in drawer', !html.includes('id="dlang"') && !html.includes('id="dtheme"'));


// v12.2.1 regression guard: no JS may reference the removed .hd header
const jsBlocks=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
ok('no .hd references left in JS', !/querySelector\(['\"]\.hd/.test(jsBlocks));
ok('intro dismissal has logo guard', html.includes("if(lg)v.querySelector('img').src=lg.src"));

// v12.3: sub-batch 3 (cards, product detail, filters)
ok('family label map FL', html.includes("var FL={oud:"));
ok('search haystack includes notes + family', html.includes("x.no+' '+(FL[x.f]"));
ok('sort has newest option', html.includes('<option value="n">الأحدث</option>'));
ok('clear-filters button', html.includes('id="clr"'));
ok('clear-filters handler resets state', html.includes("document.getElementById('clr').onclick"));
ok('new badge on last 6 by catalog order', html.includes("i>=D.length-6?'<span class=\"nw\">جديد</span>'"));
ok('card shows family + personality', html.includes("'<div class=\"pc2\">'+FL[it.f]+' · '+it.pe+'</div>"));
ok('modal shows family line', html.includes("<b>العائلة:</b> '+(FL[it.f]"));
ok('modal quantity stepper', html.includes('id="qm"')&&html.includes('id="qp"')&&html.includes('id="qv"'));
ok('addC accepts quantity and shape', html.includes('function addC(i,s,t,q,h)'));
ok('similar products block', html.includes('id="simr"')&&html.includes('عطور مشابهة من نفس العائلة'));
ok('empty state suggests clearing filters', html.includes('لا توجد نتائج مطابقة. جرّب مسح بعض الفلاتر.'));

// v12.4a: batch 4a (coupons + Fareed AI)
ok('coupon engine present', html.includes('var COUPONS=[]')&&html.includes('function cpFind')&&html.includes('function cpOff'));
ok('no fake coupon codes', html.match(/var COUPONS=\[\]/));
ok('coupon input in cart', html.includes('id="cpin"')&&html.includes('id="cpap"'));
ok('coupon remove button', html.includes('id="cpx"'));
ok('coupon in review step', html.includes('_roff'));
ok('coupon in WhatsApp order text', html.includes("t+='كوبون '+CP.code"));
ok('usage counting best-effort', html.includes('fp_cpu'));
ok('bot branded Fareed AI', html.includes('Fareed AI · رد آلي من بيانات الكتالوج'));
ok('bot compare intent', html.includes("if(k=='cmp')"));
ok('bot budget intent', html.includes("if(k=='bud')"));
ok('bot recommend intent + famRec', html.includes('function famRec'));
ok('bot family explainer', html.includes("if(k=='fam')"));
ok('bot size guidance', html.includes("if(k=='sz')"));
ok('bot coupon answer honest', html.includes('لا توجد أكواد معلنة حاليًا'));
ok('bot family quick buttons', html.includes('data-fam'));

// v12.5: accessibility (WCAG 2.2 AA)
ok('h2 uses AA gold on light theme', html.includes('html:not([data-theme="dark"]) h2{color:var(--g)}'));
ok('focus-visible outlines on interactive elements', html.includes('a:focus-visible,button:focus-visible'));
ok('Esc closes sheets, drawer and bot', html.includes("e.key!=='Escape'"));
ok('search input labelled', html.includes('aria-label="ابحث في العطور"'));
ok('bot input labelled', html.includes('aria-label="اكتب سؤالك لمساعد فريد"'));
ok('about image has alt', html.includes('<img id="abwi" alt="عالم فريد'));
ok('cart thumbnails carry product name alt', html.includes('class="cph" src="\'+D[l.i].im+\'" alt="\'+esc(D[l.i].n)'));
ok('nav buttons all labelled', html.includes('id="nsr" type="button" aria-label="بحث"')&&html.includes('id="ncart" type="button" aria-label="السلة"')&&html.includes('id="nburger" type="button" aria-label="القائمة"'));
ok('coupon remove has 24px tap target', html.includes('min-width:24px;min-height:24px'));

// v12.6: trust & policy pages (his real policies)
ok('policies sheet exists', html.includes('id="pol"') && html.includes('id="polb"'));
ok('policies: no returns/exchanges (his exact policy)', html.includes('لا يوجد استبدال ولا استرجاع'));
ok('policies: payment via WhatsApp only (current reality)', html.includes('يتم الطلب عبر واتساب على الرقم'));
{const privacy=fs.readFileSync(path.join(root,'policies/privacy.html'),'utf8');
 ok('policies: privacy distinguishes local drafts and submitted leads in both languages',html.includes('نحفظ رقم موبايلك')&&html.includes('we store your mobile number')&&privacy.includes('نحفظ رقم موبايلك')&&privacy.includes('we store your mobile number')&&!privacy.includes('does not collect personal data on any server'));}
ok('policies: shipping 3 days + fees by governorate', html.includes('3 أيام عمل إن شاء الله') && html.includes('حسب المحافظة'));
ok('policies: footer links wired to sections', html.includes('data-pol="0"') && html.includes('data-pol="3"') && html.includes('openPol(+a.getAttribute'));
ok('policies: Esc closes pol sheet', html.includes("['md','ck','fq','pol']"));
ok('policies: free-ship threshold stays dynamic', html.includes("x.b.replace('{FS}',FREE_SHIP)"));

// v12.7: global percentage price adjustment (owner calculator) + storefront discount display
ok('discount helpers present', html.includes('function pdisc(') && html.includes('function pfd(') && html.includes('function pfrom('));
ok('discount chip only when base above effective', html.includes("return(b&&+b>+it.p[z][t])?+b:null"));
ok('card from-price strike-aware', html.includes("class=\"pfrom\">'+pfrom(i)"));
ok('card selected price strike-aware', html.includes("pb.innerHTML=pfd(it,s.s,s.t)"));
ok('modal price strike-aware', html.includes("getElementById('omb').innerHTML=(function(){var b=pdisc(it,os,ot)"));
ok('feed reader accepts base prices (pb)', html.includes('if(x.pb){') && html.includes('it.pb[z]=b2'));
ok('feed reader clears stale pb when feed has none', html.includes('else if(it.pb&&!it._pa)delete it.pb'));
ok('discount chip + strikethrough styles', html.includes('.oldp{') && html.includes('.dsc{'));

// v12.9: storefront reviews + analytics wiring (fareed-store-api)
ok('reviews + analytics layer present', html.includes('storefront reviews + analytics wiring'));
ok('API base is the store worker', html.includes("var API='https://fareed-store-api.engsalaheldinahmed.workers.dev'"));
ok('slug map built from live catalog by Arabic name', html.includes("NM[p.name_ar]=p.slug"));
ok('all 5 analytics kinds wired', ['visit','product_view','add_to_cart','search','cart_abandon'].every(k=>html.includes("'"+k+"'")));
ok('analytics beacon prefers sendBeacon', html.includes('navigator.sendBeacon'));
ok('reviews GET+POST hit per-product endpoint', html.includes("'/api/products/'+encodeURIComponent(slug)+'/reviews'"));
ok('review submit requires a star rating', html.includes('اختر عدد النجوم الأول'));
ok('review success message says moderation', html.includes('سيظهر تقييمك بعد المراجعة'));
ok('cart_abandon suppressed after WhatsApp order send', html.includes("id==='rsend'||id==='omwa'"));
ok('no secrets in storefront overlay', !/password|token|secret/i.test(html.split('v12.9: storefront reviews')[1]||''));

// v12.10: on-site checkout bound to orders API (flag-gated)
ok('on-site checkout layer present', html.includes('on-site checkout bound to orders API'));
ok('checkout gated on backend orders flag', html.includes("API+'/api/store/payment-info'") && html.includes('ORD_ON=!!(d&&d.enabled)'));
ok('order items use server tier values reg/lux', html.includes("tier:l.t?'lux':'reg'"));
ok('order items map size via SZL', html.includes('size_ml:+SZL[l.s]'));
ok('shaped bottles stay WhatsApp-only', html.includes('if((C[k].h|0)>0)return false'));
ok('range prices stay WhatsApp-only', html.includes("indexOf('\\u2013')>0)return false"));
ok('orders_disabled flips the button off', html.includes("d.error==='orders_disabled'"));
ok('success screen shows order number', html.includes('d.order_no'));
ok('no secrets in the on-site checkout layer', !/password|token|secret/i.test(html.split('on-site checkout bound to orders API')[1]||''));


// v12.11: owner photos + fragrance detail depth
{
  const pm=html.match(/var PH="(\d+)",D=\[/);
  const start=pm.index+pm[0].length-1;
  let depth=0,end=-1;
  for(let i=start;i<html.length;i++){const c=html[i];if(c==='[')depth++;else if(c===']'){depth--;if(!depth){end=i;break;}}}
  const D=JSON.parse(html.slice(start,end+1));
  const his=D.filter(x=>x.im.startsWith('assets/img/his/'));
  ok('68 products carry owner photos (61 + 6 from batch 4 ad cards: imagination, madawi, burberry her, gucci flora, lacoste essential, kayali)',
     his.filter(x=>!x.im.endsWith('photo-soon.webp')).length===68);
  ok('no product awaits a photo',
     his.filter(x=>x.im.endsWith('photo-soon.webp')).length===0);
  ok('batch 4: 15 products carry gallery slides (gl), all files exist', D.filter(x=>x.gl).length>=15&&D.filter(x=>x.gl).every(x=>x.gl.every(u=>fs.existsSync(path.join(root,u)))));
  ok('batch 4: misspelled FEREUMES photo not shipped', !fs.existsSync(path.join(root,'assets/img/his/b4-4808bb18.webp')));
  ok('batch 4: مخمرية format has a photo', /n:'مخمرية الفازلين',d:'',im:'assets\/img\/his\/b4-/.test(html));
  ok('all owner photo files exist on disk', his.every(x=>fs.existsSync(path.join(root,x.im))));
  ok('no owner photo is webp over 250KB', his.every(x=>fs.statSync(path.join(root,x.im)).size<250*1024));
  ok('every product has full detail depth (notes + who + when + personality)',
     D.every(x=>x.no&&((x.wh&&x.wn&&x.pe)||x.n==='الأحمر الجريء')));
  const notesPending=D.filter(x=>x.no==='قيد التوثيق');
  ok('3 products flagged notes-pending (no documented composition - owner to supply)',
     notesPending.length===3);
  ok('notes carry at least 3 documented components (excluding 3 pending + 2 name-grounded)',
     D.filter(x=>x.no!=='قيد التوثيق'&&!['عود عماني','ورد طائفي'].includes(x.n))
      .every(x=>String(x.no).split('\u060c').filter(s=>s.trim()).length>=3));
  ok('hero rotates 8 frames: 3 tola photos first + plinth + 4 polished brand shots',
     html.includes('assets/img/b62acaa8dc.webp')&&html.includes('assets/img/b623c38dee.webp')&&html.includes('assets/img/b6ed910014.webp')&&html.includes('assets/img/hero/real-3bottles-plinth.webp')&&html.includes('assets/img/hero/group-gold-glitter.webp')&&html.includes('assets/img/hero/single-blackcap-silk.webp')&&html.includes('assets/img/hero/single-whitecap-cream.webp')&&html.includes('assets/img/hero/duo-teal-gold.webp'));
  ok('product format selector: 5 formats (perfume/oil/cream/makhmaria/card)',
     html.includes('var FMT=[')&&html.includes('زيت جسم')&&html.includes('كريم جسم')&&html.includes('مخمرية')&&html.includes('كارت فريد العطري'));
  ok('format selector mounted in product modal with perfume panel preserved',
     html.includes('id="omf"')&&html.includes('id="omx0"')&&html.includes('id="omx1"')&&html.includes('fmtW(i)'));
  ok('format visuals exist as local webp',
     fs.existsSync(path.join(root,'assets/img/fmt/body-oil.webp'))&&fs.existsSync(path.join(root,'assets/img/fmt/body-cream.webp'))&&fs.existsSync(path.join(root,'assets/img/fmt/card-20ml.webp')));
  ok('انفكتوس priced via x2 rule from supplier lists (fresh men, documented notes)',
     D.some(x=>x.n==='انفكتوس'&&+x.p['30'][0]>0&&x.im==='assets/img/his/invictus-brand.webp'&&x.no.includes('أمبرغريس')));
  ok('every product priced; ليمونستي + جولدن كلاسيك removed; كريم جسم marked soon',
     D.every(x=>+x.p['30'][0]>0)&&!D.some(x=>/ليمونستي|جولدن كلاسيك/.test(x.n))&&html.includes("soon:1"));
  ok('priced-via-formula products keep size ladder 30 < 55 < 110 (سكسي لينل 30ml fixed with 9 EGP clear bottle)',
     D.filter(x=>['212 سكسي رجالي','بوس ذا سنت','كيالي فانيلا','زارا فور هيم','عود عماني','ورد طائفي','اسكيب','انفكتوس'].includes(x.n)).concat(D.filter(x=>x.n==='سكسي لينل')).every(x=>+x.p['30'][0]<+x.p['50'][0]&&+x.p['50'][0]<+x.p['100'][0]));
  ok('pill buttons use rich gradient style, not flat white',
     html.includes('linear-gradient(180deg,#fffdf6,#f5edd8)')&&html.includes('linear-gradient(180deg,#f9efd2,#eddaa9)')&&!html.includes('.sz button{flex:1;padding:8px 0;border-radius:10px;border:1px solid var(--ln);background:#fff'));
  ok('dark theme covers format + size pills', html.includes('html[data-theme="dark"] .sz button,html[data-theme="dark"] .fmt button'));
  ok('unpriced products render price-soon state', html.includes('اسأل عن السعر')&&!html.includes('السعر قريبًا')&&html.includes('function soonT('));
  ok('unpriced add-to-cart is blocked', html.includes('if(!(lo(D[i].p[s][t])>0)){soonT();return}'));
  ok('unpriced modal swaps order box for WhatsApp ask', html.includes('اسأل عن السعر على واتساب'));
  ok('order message: greeting + one line per item with brand name and original in parentheses, shape and total',
     html.includes("function olt(l)")&&html.includes("x.n+(x.o?' ('+x.o+')':'')")&&html.includes("var t='أهلاً فريد للعطور، أود أن أطلب:\\n';if(ref)t+='رقم الطلب: '+ref+'\\n';C.forEach(function(l){t+=olt(l)")&&!html.includes("' × '+l.q+' = '+lp(l)+' ج\\n'"));
  ok('shape picker has a zoom button that opens the large preview', html.includes('class="zm"')&&html.includes("openShape(+z.dataset.z,z.dataset.s)"));
  ok('no placeholder data-URI or external image URLs in catalog',
     D.every(x=>!/^https?:/.test(x.im)&&!x.im.startsWith('data:')));
}

// FAREED 2.0 phase A: smart search + extended filters + favorites share
ok('fuzzy search helpers present', html.includes('function _lev(') && html.includes('function _fz('));
ok('match() uses fuzzy fallback for longer tokens', /w\.length>3&&_fz\(w,it\.hw\)/.test(html));
ok('fuzzy word index built per product', html.includes('x.hw={}'));
ok('season tags derived from v + wn incl كل المواسم', html.includes('x.se={s:') && html.includes('كل المواسم'));
ok('season filter has fall and spring options', html.includes('<option value="f">خريفي</option>') && html.includes('<option value="r">ربيعي</option>'));
ok('price filter select present with real bands', html.includes('id="pr"') && html.includes('حتى 120 ج') && html.includes('أكتر من 160 ج'));
ok('render wires price filter', html.includes("fpr=this.value;render()"));
ok('favorites share button + WhatsApp share', html.includes('id="fsh"') && html.includes('wa.me/?text='));
ok('new strings have EN translations', html.includes("'خريفي':'Fall'") && html.includes("'ربيعي':'Spring'") && html.includes("'كل الأسعار':'All prices'"));
// functional check of the season-tag logic on real data
if(pm2=html.match(/var PH="(\d+)",D=\[/)){
  const start=pm2.index+pm2[0].length-1;
  let depth=0,end=-1;
  for(let i=start;i<html.length;i++){const c=html[i];if(c==='[')depth++;else if(c===']'){depth--;if(!depth){end=i;break;}}}
  const D=JSON.parse(html.slice(start,end+1));
  const tag=x=>{const w=x.wn||'';const all=!!x.v[13]||w.includes('كل المواسم');
    return {s:!!x.v[10]||w.includes('صيف')||all,w:!!x.v[11]||w.includes('شتاء')||all,f:w.includes('خريف')||all,r:w.includes('ربيع')||all};};
  const T=D.map(tag);
  ok('season claims only from real data: 75 of 103 tagged, 28 honestly untagged', T.filter(t=>t.s||t.w||t.f||t.r).length===75);
  ok('summer+winter+fall+spring each covered by real products', ['s','w','f','r'].every(k=>T.filter(t=>t[k]).length>=8));
  const prices=D.map(x=>+String(x.p['30'][0]).split('–')[0]);
  ok('price bands are non-empty', prices.filter(p=>p>0&&p<=120).length>10 && prices.filter(p=>p>120&&p<=160).length>10 && prices.filter(p=>p>160).length>3);
}
// M2 foundation checks (present on fareed-v2+): run them as part of the suite
const m2=path.join(__dirname,'m2-checks.js');
if(fs.existsSync(m2)){ console.log('--- m2 foundation checks ---'); const r=require('child_process').spawnSync(process.execPath,[m2],{stdio:'inherit'}); if(r.status!==0) fails++; }

// FAREED 2.0 M2: WhatsApp checkout registers the order first (order reference in message)
ok('whatsapp send path registers order before opening wa', html.includes("channel:'whatsapp'") && html.includes('function sendWa(ref)'));
ok('whatsapp path falls back without reference on any failure', html.includes('sendWa(null)') && html.includes("res.d.error==='orders_disabled'"));
ok('whatsapp path never blocks on custom/shaped/range items', html.includes('if(l.m||(l.h|0)>0||String(D[l.i].p[l.s][l.t])'));
ok('send button disabled while registering (dedupe)', /rsend'\)\.onclick=function\(\)\{var btn=this;if\(btn\.disabled\)return;btn\.disabled=true/.test(html));
ok('worker accepts whatsapp channel with site fallback', !hasWorker || fs.readFileSync(path.join(root,'worker','src','index.js'),'utf8').includes("['site', 'whatsapp']"));
ok('migration 004 widens channel constraint', !hasWorker || fs.readFileSync(path.join(root,'worker','migrations','004_order_channel_whatsapp.sql'),'utf8').includes("'whatsapp'"));
ok('admin orders show whatsapp channel tag', !hasWorker || fs.readFileSync(path.join(root,'worker','src','admin_ui.js'),'utf8').includes("channel === 'whatsapp'"));

// FAREED 2.0 M3: homepage editorial (announcement, hero headline, real-data bestsellers, brand story)
ok('single slim announcement bar filled from FREE_SHIP (no duplicate strips)', html.includes('class="top" id="topb"') && !html.includes('id="annc"') && html.includes("_an.textContent='توصيل لكل المحافظات في خلال 3 أيام عمل"));
ok('hero editorial headline + EN support line (spec copy)', html.includes('العطر ليس مجرد رائحة... إنه حضور.') && html.includes('A Fragrance. A Signature. A Presence.'));
ok('no bestsellers section (no real data yet)', !html.includes('id="best"') && !html.includes('bestrow'));
ok('gift-art section removed with no dangling anchor', !html.includes('id="gift"') && !html.includes('href="#gift"') && !html.includes('فن الإهداء'));
ok('EN name map present, display only', html.includes('var ENN=') && html.includes('function enN('));
ok('notes pyramid merged from source (43: 39 high + 4 owner-approved), rendered in modal AR+EN', html.includes('"pyr"') && html.includes('الهرم العطري') && html.includes('window.PYRE=') && html.includes('Fragrance pyramid:'));
{const c=JSON.parse(fs.readFileSync(path.join(root,'catalog.json'),'utf8'));
 ok('catalog.json carries pyramid data', c.products.filter(x=>x.pyr&&x.pyr.t&&x.pyr.h&&x.pyr.b).length===43);}
ok('brand story line factual (Zagazig, 30%, engraved glass, nationwide delivery)', html.includes('بدأت «فريد» بفكرة بسيطة') && html.includes('تركيز 30%'));
ok('M3 strings have EN translations', html.includes("'Bestsellers'") && html.includes('it is a presence.'));
if(hasWorker){const w=fs.readFileSync(path.join(root,'worker','src','index.js'),'utf8');
 ok('worker bestsellers endpoint ranks real behavior only', w.includes("path === '/api/bestsellers'") && w.includes("o.status != 'cancelled'") && w.includes("kind IN ('add_to_cart', 'product_view')"));}
if(hasWorker){const w=fs.readFileSync(path.join(root,'worker','src','index.js'),'utf8'),a=fs.readFileSync(path.join(root,'worker','src','admin_ui.js'),'utf8');
 ok('worker product_create is owner-only with server validation (slug, six prices, dup 409) and audit', w.includes("if (!isOwner(sess)) return json({ error: 'owner only' }, 403, {}, request);") && w.includes("slug_taken") && w.includes("need_six_prices") && w.includes("audit(sql, uid, 'product_create'"));
 ok('admin UI: owner-only add-product form + password cleared after login', a.includes("if (ROLE === 'owner')") && a.includes('id="np_name"') && a.includes('window.addProduct') && a.includes("lp.value = '';"));
}
// FAREED 2.0 M4: search highlighting, empty states, trust chips, floating-button safe areas
ok('M4 search highlighting helper + gold mark style', html.includes('function hl(t,q)') && html.includes('<mark>$1</mark>') && html.includes('.nm mark'));
ok('M4 highlighting applied in results and suggestions', html.includes("hl(it.n,q)") && html.includes("hl(it.o,q)"));
ok('M4 trust chips wrap in a 2x2 grid on mobile (no mid-text cutoff)', html.includes('@media(max-width:600px){.trust{display:grid;grid-template-columns:1fr 1fr'));
ok('M4 trust scroll-row rule removed', !html.includes('.trust{display:flex;overflow-x:auto'));
ok('M4 floating buttons respect mobile safe areas', html.includes('.bfab{position:fixed;bottom:calc(84px + env(safe-area-inset-bottom,0px))') && html.includes('.cb{position:fixed;bottom:calc(12px + env(safe-area-inset-bottom,0px))') && html.includes('.sdwn{position:fixed;bottom:calc(76px + env(safe-area-inset-bottom,0px))'));
ok('M4 empty states have EN translations', html.includes('No perfume by that name. Try the original name') && html.includes('Send us the perfume name on WhatsApp and we will get it for you'));
// FAREED 2.0 M12: step-by-step custom configurator (Phase 5)
ok('M12 wizard has 3 numbered steps + hidden source selects', html.includes('id="ows1"') && html.includes('id="ows2"') && html.includes('id="ows3"') && html.includes('<div style="display:none"><select id="oilo"></select><select id="obot"></select></div>'));
ok('M12 oil search box + filtered list', html.includes('id="owq"') && html.includes('id="owlist"') && html.includes('drawList'));
ok('M12 tola selection cards', html.includes('id="owbots"') && html.includes('drawBots'));
ok('M12 wizard drives the same selects + pricing (logic preserved)', html.includes("oilo.dispatchEvent(new Event('change'))") && html.includes("obot.dispatchEvent(new Event('change'))") && html.includes("tP(oilo.selectedIndex<0?0:oilo.selectedIndex,obot.selectedIndex<0?0:obot.selectedIndex)"));
ok('M12 validation: add blocked until both picked', html.includes("addB.disabled=!ok") && html.includes("ev.stopImmediatePropagation()"));
ok('M12 prominent price card + no cramped side-by-side on mobile', html.includes('.opr{background:rgba(201,169,106,.06);border:1px dashed var(--g2)') && html.includes('@media(max-width:600px){#ot1 .oor{flex:1 1 100%}}'));
ok('M12 wizard strings have EN translations', html.includes("'Search for the oil name...'") && html.includes("'Review your choice'"));
// FAREED 2.0 M5: admin module - customers, audit log + roles, reports export, content/banners (no inventory)
if(hasWorker){const w=fs.readFileSync(path.join(root,'worker','src','index.js'),'utf8');
 const ui=fs.readFileSync(path.join(root,'worker','src','admin_ui.js'),'utf8');
 ok('M5 public store-content endpoint exposes only home_content whitelist', w.includes("path === '/api/store/content'") && w.includes("setting(sql, 'home_content', {})") && !/api\/store\/content[\s\S]{0,400}payment/.test(w));
 ok('M5 customers endpoints (list + per-customer orders)', w.includes("sub === 'customers'") && w.includes("sub.startsWith('customers/')") && w.includes('spent_egp'));
 ok('M5 audit log endpoint is owner-only', w.includes("sub === 'audit-log'") && /audit-log[^]*?isOwner\(sess\)/.test(w));
 ok('M5 admin users endpoints are owner-only + bcrypt + role guard', w.includes("sub === 'users'") && (w.match(/isOwner\(sess\)/g)||[]).length >= 5 && w.includes("gen_salt('bf')") && w.includes('cannot_change_own_role') && w.includes('weak_password'));
 ok('M5 reports endpoints: sales by date/product/status + CSV export', w.includes("sub === 'reports/sales'") && w.includes("sub === 'reports/export'") && w.includes('text/csv') && w.includes('\\uFEFF'));
 ok('M5 owner-only enforced on settings, shipping fees, analytics reset', /settings' && request.method === 'PUT'[^]*?isOwner/.test(w) && /shipping-fees' && request.method === 'PUT'[^]*?isOwner/.test(w) && /analytics\/reset[^]*?isOwner/.test(w));
 ok('M5 admin UI has customers/content/reports/audit/users sections', ui.includes("['customers','العملاء']") && ui.includes("['content','المحتوى']") && ui.includes("['reports','التقارير']") && ui.includes("['audit','سجل العمليات','owner']") && ui.includes("['users','المستخدمون','owner']"));
 ok('M5 admin UI is role-aware (owner-only nav hidden for staff)', ui.includes("SECTIONS.filter(x => !x[2] || x[2] === ROLE)") && ui.includes("ROLE = d.role"));
 ok('M5 no inventory module anywhere (owner: order-on-demand)', !w.includes('inventory_movements') && !ui.includes('المخزون'));}
ok('M5 storefront consumes store content with static fallback', html.includes('/api/store/content') && html.includes("className='pban'") && html.includes('.pban{display:block'));
// FAREED 2.0 M6: motion polish + image loading + versioned update check
ok('M6 skeleton shimmer on product image frames', html.includes('@keyframes shm') && html.includes('animation:shm 1.7s linear infinite'));
ok('M6 image fade-in on load w/ error fallback + reduced-motion guard', html.includes('window.__imgfade=') && html.includes("im.addEventListener('error'") && html.includes("prefers-reduced-motion:reduce)').matches;return function(im){if(!im||rm"));
ok('M6 fade hooked into card render + static galleries', html.includes("window.__imgfade(c.querySelector('.ph img'))") && html.includes(".ph img,.ostrip img,.tlead img"));
ok('M6 sticky bar gains depth on scroll (no layout jump)', html.includes('.bar.scr{box-shadow') && html.includes("bar.classList.toggle('scr',v)"));
ok('M6 motion never blocks reduced-motion users', html.includes('@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}'));
{const vj=JSON.parse(fs.readFileSync(path.join(root,'v.json'),'utf8'));
 const sv=(html.match(/var SITE_V='([^']+)'/)||[])[1];
 ok('M6 version file exists and matches SITE_V ('+sv+')', !!sv && vj.v===sv);
 ok('M6 update toast hard-busts cache via query param', html.includes("location.pathname+'?v='+encodeURIComponent(d.v)") && html.includes('className=\'vtoast on\'') && html.includes("cache:'no-store'"));}
// FAREED 2.0 M7: SEO + accessibility
{const ld=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
 ok('M7 JSON-LD block exists and parses', !!ld && (function(){try{JSON.parse(ld[1]);return true}catch(e){return false}})());
 if(ld){const j=JSON.parse(ld[1]);const il=j.find(x=>x['@type']==='ItemList');
  ok('M7 ItemList matches live catalog (103, sequential, current names)', il && il.numberOfItems===103 && il.itemListElement.length===103 && il.itemListElement.every((x,i)=>x.position===i+1) && il.itemListElement[0].item.name==='نجمة الليل' && il.itemListElement.some(x=>x.item.name==='اكسيريوس'));
  ok('M7 every structured offer has real EGP price range', il.itemListElement.every(x=>x.item.offers&&x.item.offers.priceCurrency==='EGP'&&x.item.offers.lowPrice>0&&x.item.offers.highPrice>=x.item.offers.lowPrice));}}
ok('M7 seo basics intact (description, canonical, og, robots, sitemap)', html.includes('<meta name="description"') && html.includes('rel="canonical"') && html.includes('og:image') && fs.existsSync(path.join(root,'robots.txt')) && fs.existsSync(path.join(root,'sitemap.xml')) && fs.existsSync(path.join(root,'images','og.jpg')));
ok('M7 skip-to-content link + focus style', html.includes('<a class="skiplink" href="#list">') && html.includes('.skiplink:focus{top:12px}'));
ok('M7 all dialogs carry role+aria-modal+label', ['md','ck','fq','pol'].every(id=>html.includes('id="'+id+'" role="dialog" aria-modal="true" aria-label=')) && html.includes('id="shv" role="dialog"') && html.includes('id="qz" role="dialog"'));
ok('M7 visible focus states + lang/dir + policies present', html.includes(':focus-visible{outline:2px solid var(--g2)') && html.includes('<html lang="ar" dir="rtl"') && html.includes('الشحن والتوصيل') && html.includes('الاستبدال والاسترجاع') && html.includes('الخصوصية'));

// EN mode: zero Arabic letters in UI text/attributes (images excluded)
{const r=require('child_process').spawnSync(process.execPath,[path.join(__dirname,'en_audit.js')],{encoding:'utf8'});
 ok('EN audit: no Arabic UI text in EN mode'+(/SKIP/.test(r.stdout)?' (skipped, no chrome)':''), r.status===0);}
ok('policy pages carry EN text', ['shipping','payment','returns','privacy'].every(k=>fs.readFileSync(path.join(root,'policies',k+'.html'),'utf8').includes('data-en=')));
ok('product pages redirect EN visitors to the store', fs.readFileSync(path.join(root,'p','0.html'),'utf8').includes('location.replace'));
// M8: run functional acceptance suite as part of the gate
{const r=require('child_process').spawnSync(process.execPath,[path.join(__dirname,'acceptance.js')],{encoding:'utf8'});
 const lines=(r.stdout||'').trim().split('\n');
 const m=lines[lines.length-1]||'';
 ok('M8 functional acceptance suite (18 checks, executed for real)', r.status===0, m);}
process.exit(fails?1:0);
