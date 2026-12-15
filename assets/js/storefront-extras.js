/* ---- from index.html line 1784 ---- */
(function(){
var h=document.getElementById("hbg");if(!h)return;
var imgs=[].slice.call(h.querySelectorAll("img"));if(imgs.length<2)return;
var hd=document.getElementById("home");if(!hd)return;
var k=0,n=imgs.length,c=document.createElement("div"),cn=document.createElement("span");
c.className="hctl hcnt";cn.setAttribute("aria-live","polite");
function mk(tx,lb,d,cl){var b=document.createElement("button");b.type="button";b.className=cl||"hcb";b.textContent=tx;b.setAttribute("aria-label",lb);b.onclick=function(e){e.stopPropagation();go(k+d)};return b}
function go(i){k=((i%n)+n)%n;for(var j=0;j<n;j++)imgs[j].classList.toggle("on",j===k);cn.textContent=(k+1)+" / "+n}
c.appendChild(mk("\u203a","الصورة السابقة",-1));
c.appendChild(cn);
c.appendChild(mk("\u2039","الصورة التالية",1));
hd.appendChild(mk("\u203a","الصورة السابقة",-1,"harr p"));
hd.appendChild(mk("\u2039","الصورة التالية",1,"harr n"));
hd.appendChild(c);
document.addEventListener("keydown",function(e){
  if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
  var t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable))return;
  if(window.scrollY>(hd.offsetHeight||600))return;
  e.preventDefault();go(k+(e.key==="ArrowLeft"?1:-1));
});
var x0=null,y0=null;
hd.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest("button,a,input,select,textarea"))return;x0=e.clientX;y0=e.clientY},{passive:true});
hd.addEventListener("pointerup",function(e){if(x0==null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy))return;go(k+(dx<0?1:-1))});
hd.addEventListener("pointercancel",function(){x0=null});
go(0);
})();
/* ---- from index.html line 1810 ---- */
(function(){
var oilo=document.getElementById('oilo'),obot=document.getElementById('obot');
if(!oilo||!obot)return;
var wl=document.getElementById('owlist'),wq=document.getElementById('owq'),wb=document.getElementById('owbots'),wr=document.getElementById('owrev'),addB=document.querySelector('.oadd[data-k="tola"]');
var pick={oil:-1,bot:-1};
function drawList(f){
  /* same batching as the picker list: 1,156 options were drawn in one pass */
  var gen=(window.__wlGen=(window.__wlGen||0)+1);
  if(window.__wlObs){try{window.__wlObs.disconnect()}catch(e){}window.__wlObs=null}
  wl.innerHTML='';
  var idx=[],en=!!(window.__lang&&window.__lang()==='en'),OP=oilo.options;
  for(var i=0;i<OP.length;i++){
    var t=OP[i].textContent;
    if(f&&t.indexOf(f)<0&&!(en&&String(window.__trOne(t)).toLowerCase().indexOf(f.toLowerCase())>=0))continue;
    idx.push(i);
  }
  var at=0,BATCH=80,sent=null;
  function row(k){
    var op=OP[k],d=document.createElement('div');
    d.className='owi'+(+op.value===pick.oil?' on':'');d.textContent=op.textContent;
    d.onclick=function(){pick.oil=+op.value;oilo.value=op.value;oilo.dispatchEvent(new Event('change'));drawList(wq.value.trim());drawRev();mark()};
    return d;
  }
  function more(){
    if(gen!==window.__wlGen)return;
    var frag=document.createDocumentFragment(),stop=Math.min(at+BATCH,idx.length);
    for(;at<stop;at++)frag.appendChild(row(idx[at]));
    if(sent&&sent.parentNode)sent.parentNode.removeChild(sent);
    wl.appendChild(frag);
    if(at<idx.length){
      sent=document.createElement('div');sent.className='owi';sent.style.cssText='height:1px;padding:0;border:0;opacity:0';sent.textContent='';
      wl.appendChild(sent);
      window.__wlObs=new IntersectionObserver(function(es){if(es[0].isIntersecting){window.__wlObs.disconnect();window.__wlObs=null;more()}},{rootMargin:'600px'});
      window.__wlObs.observe(sent);
    } else if(!idx.length){
      wl.innerHTML='<div class="owi" style="cursor:default;color:var(--mu)">لا يوجد زيت بهذا الاسم</div>';
    }
  }
  more();
}
function drawBots(){wb.innerHTML='';[].forEach.call(obot.options,function(op){var d=document.createElement('div');d.className='owb'+(+op.value===pick.bot?' on':'');d.textContent=op.textContent;d.onclick=function(){pick.bot=+op.value;obot.value=op.value;obot.dispatchEvent(new Event('change'));drawBots();drawRev();mark()};wb.appendChild(d)})}
function drawRev(){wr.textContent=(pick.oil>=0?oilo.options[pick.oil].textContent:'...')+' · '+(pick.bot>=0?obot.options[pick.bot].textContent:'...');syncBtn()}
function mark(){document.getElementById('ows1').classList.toggle('rdy',pick.oil>=0);document.getElementById('ows2').classList.toggle('rdy',pick.bot>=0);document.getElementById('ows3').classList.toggle('rdy',pick.oil>=0&&pick.bot>=0)}
function syncBtn(){if(!addB)return;var ok=pick.oil>=0&&pick.bot>=0;addB.disabled=!ok;addB.classList.toggle('dis',!ok)}
if(addB)addB.addEventListener('click',function(ev){if(pick.oil<0||pick.bot<0){ev.stopImmediatePropagation();ev.preventDefault();var t=document.getElementById(pick.oil<0?'ows1':'ows2');t.classList.add('shake');setTimeout(function(){t.classList.remove('shake')},500)}},true);
if(wq)wq.addEventListener('input',function(){drawList(wq.value.trim())});
drawList('');drawBots();drawRev();
})();
/* ---- from index.html line 1823 ---- */
(function(){
var U=window.UD;if(!U)return;
var q=document.getElementById('uwq'),list=document.getElementById('uwlist'),card=document.getElementById('uwcard'),cimg=document.getElementById('uwimg'),cnm=document.getElementById('uwnm'),ckg=document.getElementById('uwkg'),types=document.getElementById('uwtypes'),sizes=document.getElementById('uwsizes'),sub=document.getElementById('uwsub'),rev=document.getElementById('uwrev'),pr=document.getElementById('uwpr'),addB=document.getElementById('uwadd');
if(!q||!list||!addB)return;
var oilo=document.getElementById('oilo'),obot=document.getElementById('obot'),oper=document.getElementById('oper'),opsz=document.getElementById('opsz'),otier=document.getElementById('otier'),ottier=document.getElementById('ottier'),oclr=document.getElementById('oclr'),prt1=document.getElementById('prt1'),prt2=document.getElementById('prt2');
var waFn=(typeof wa==='function')?wa:function(t){return'https://wa.me/'+(typeof PH!=='undefined'?PH:'201121025926')+'?text='+encodeURIComponent(t)};
/* prices-not-cost: the row carries prices; slot 12 is the catalogue index the old cost-keyed map used to give */
var TL={per:'برفيوم',mokh:'مخمريه للجسم',cream:'كريم للجسم',tola:'زيت خام'};
var LOCALSZ=['t35','t5','10','s20','30','50','100','k20'];
var CLR=['دهبي','فضي','أحمر','موف'];
var pick={oil:-1,type:'',size:'',sub:0,_card:0,_p:0,_t:'',_img:''};
function oilName(){return pick.oil>=0?U.TOILS[pick.oil][0]:''}
function oilRow(){var t=pick.oil>=0&&U.TOILS[pick.oil];return (t&&t[1])||null}
function kgPrice(){return oilRow()?1:0}
function dIdx(){var r=oilRow();if(!r)return undefined;var m=r[12];return m>=0?m:undefined}
function mapped(){var r=oilRow();if(!r)return false;var di=r[12];if(di==null||di<0)return false;var d=(typeof D!=='undefined')?D[di]:null;if(!d)return false;/* the price table's slot 12 is a pricing group, not an identity: several oils point at the same catalogue product, so the bottle price would be another perfume's. Bottles only when the catalogue product carries the same name as the oil the customer picked. */return String(d.n||'').trim()===String(oilName()).trim()}
function shake(id){var t=document.getElementById(id);if(!t)return;t.classList.add('shake');setTimeout(function(){t.classList.remove('shake')},500)}
function isWA(){return pick.type==='mokh'||pick.type==='cream'||kgPrice()<=0}
function ready(){return pick.oil>=0&&(isWA()||((pick.type==='per'||pick.type==='tola')&&pick.size!==''))}
function mark(){document.getElementById('uws1').classList.toggle('rdy',pick.oil>=0);document.getElementById('uws2').classList.toggle('rdy',!!pick.type);document.getElementById('uws3').classList.toggle('rdy',pick.size!==''||isWA());document.getElementById('uws4').classList.toggle('rdy',ready())}
function purchaseReady(){if(pick.oil<0||pick.size===''||isWA())return false;if(pick.type==='tola')return !!U.TBOT[+pick.size]&&U.tP(pick.oil,+pick.size)>0;if(pick.type!=='per')return false;var r=localPer();if(pick._card||!mapped()||!oper||!opsz)return !!r&&Number.isFinite(r.p)&&r.p>0;return !!(prt1&&prt1.textContent.trim())}
function syncBtn(){var ok=purchaseReady();addB.disabled=!ok;addB.classList.toggle('dis',!ok);addB.style.display=isWA()?'none':''}
function drawList(f){
  /* 6,314 oils used to go into the DOM in one pass and froze the page. The filter still
     runs over every oil; only the drawing is batched, 80 rows at a time, and the next
     batch is drawn when the reader scrolls near the end. */
  var gen=(window.__dlGen=(window.__dlGen||0)+1);
  if(window.__dlObs){try{window.__dlObs.disconnect()}catch(e){}window.__dlObs=null}
  list.innerHTML='';
  var idx=[],en=!!(window.__lang&&window.__lang()==='en'),T=U.TOILS;
  for(var i=0;i<T.length;i++){
    var o=T[i],_al=(U.ALIAS&&U.ALIAS[o[0]])||[];
    if(f&&o[0].indexOf(f)<0&&!_al.some(function(a){return a.indexOf(f)>=0})&&!(en&&String(window.__trOne(o[0])).toLowerCase().indexOf(f.toLowerCase())>=0))continue;
    idx.push(i);
  }
  var at=0,BATCH=80,sent=null;
  function row(i){
    var o=T[i],d=document.createElement('div');
    d.className='owi'+(i===pick.oil?' on':'');d.textContent=o[0];
    d.onclick=function(){pick.oil=i;pick._card=0;pick.type='';pick.size='';pick.sub=0;if(oilo){oilo.value=String(i);oilo.dispatchEvent(new Event('change'))}drawList(q.value.trim());drawCard();drawTypes();sizes.innerHTML='';sub.innerHTML='';rev.textContent='...';pr.innerHTML='';syncBtn();mark()};
    return d;
  }
  function more(){
    if(gen!==window.__dlGen)return;
    var frag=document.createDocumentFragment(),stop=Math.min(at+BATCH,idx.length);
    for(;at<stop;at++)frag.appendChild(row(idx[at]));
    if(sent&&sent.parentNode)sent.parentNode.removeChild(sent);
    list.appendChild(frag);
    if(at<idx.length){
      sent=document.createElement('div');sent.className='owi';sent.style.cssText='height:1px;padding:0;border:0;opacity:0';sent.textContent='';
      list.appendChild(sent);
      window.__dlObs=new IntersectionObserver(function(es){if(es[0].isIntersecting){window.__dlObs.disconnect();window.__dlObs=null;more()}},{rootMargin:'600px'});
      window.__dlObs.observe(sent);
    } else if(!idx.length){
      list.innerHTML='<div class="owi" style="cursor:default;color:var(--mu)">لا يوجد زيت بهذا الاسم</div>';
    }
  }
  more();
}
function buildAll(){try{
  var DD=(typeof D!=='undefined')?D:null; if(!DD||!DD.length)return;
  /* the picker lists the LUZI/LUTUS oils by their perfume names (assets/data/uw-oils.json);
     until that list loads, or if it never does, the catalogue products are used. */
  if(!window.__UW_OILS&&!window.__UW_OILSF){window.__UW_OILSF=1;
    fetch('assets/data/uw-oils.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(a){
      window.__UW_OILS=(a&&a.length)?a:[];window.__UWn=-1;buildAll()}).catch(function(){window.__UW_OILS=[];window.__UWn=-1;buildAll()});
    return}
  var SRC=(window.__UW_OILS&&window.__UW_OILS.length)?window.__UW_OILS.map(function(n){return{n:n}}):DD;
  if(window.__UWn===SRC.length)return;
  function norm(x){return String(x||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/\s+/g,' ').trim();}
  var rows=[], confirmed=new Map(), replacements=new Set();
  function canonical(x){return norm(String(x||'').normalize('NFC')).replace(/[ئ]/g,'ي').toLowerCase()}
  DD.forEach(function(it){if(it&&it.verifiedMerge){confirmed.set(it.n,it);[it.n].concat(it.al||[]).forEach(function(n){replacements.add(canonical(n))})}});
  for(var i=0;i<SRC.length;i++){var it=SRC[i]||{};var nm=it.n;if(!nm)continue;nm=String(nm).replace(/\s+[\u064A\u0649](\s+[\u064A\u0649])+\s*$/,'').replace(/\s+/g,' ').trim();var k=norm(nm),PT0=window.__PT||{},row=PT0[nm]||null;
    if(it.verifiedMerge||replacements.has(canonical(nm)))continue;
    if(!row&&PT0[k])row=PT0[k];
    if(it.hidden)continue;
    if(!row&&!it.keep)continue;
    rows.push({nm:nm,row:row,al:(it.al||[])});}
  function loose(x){return norm(x).replace(/\u0627/g,'').replace(/\s+/g,'');}
  function dist(a,b){var m=a.length,n=b.length;if(Math.abs(m-n)>3)return 9;var d=[],i,j;for(i=0;i<=m;i++){d[i]=[i]}for(j=0;j<=n;j++){d[0][j]=j}
    for(i=1;i<=m;i++)for(j=1;j<=n;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1))}return d[m][n];}
  var groups={},order=[];
  rows.forEach(function(r){var k=loose(r.nm);if(!groups[k]){groups[k]=[];order.push(k)}groups[k].push(r)});
  var arr=[],AL={};
  confirmed.forEach(function(it,n){arr.push([n,(window.__PT||{})[n]||null]);AL[n]=(it.al||[]).slice()});
  order.forEach(function(k){
    var g=groups[k];
    if(g.length===1){arr.push([g[0].nm,g[0].row]);return}
    var ok=true,minlen=1e9;
    g.forEach(function(r){var L=norm(r.nm).length;if(L<minlen)minlen=L});
    if(minlen<5)ok=false;
    if(ok){for(var i=0;i<g.length&&ok;i++){for(var j=i+1;j<g.length;j++){if(dist(norm(g[i].nm),norm(g[j].nm))>3){ok=false;break}}}}
    if(!ok){g.forEach(function(r){arr.push([r.nm,r.row])});return}
    var pr=[],cnt={},best=g[0].nm,bestc=-1;
    g.forEach(function(r){cnt[r.nm]=(cnt[r.nm]||0)+1});
    g.forEach(function(r){var c=cnt[r.nm];if(c>bestc||(c===bestc&&r.nm.length<best.length)){best=r.nm;bestc=c}});
    arr.push([best,(window.__PT||{})[best]||null]);
    var al=[];g.forEach(function(r){if(r.nm!==best)al.push(r.nm);(r.al||[]).forEach(function(x){if(x&&x!==best&&al.indexOf(x)<0)al.push(x)})});if(al.length)AL[best]=al;
  });
  arr.sort(function(a,b){return a[0].localeCompare(b[0],'ar');});
  U.TOILS=arr; U.ALIAS=AL; window.__UWn=DD.length; window.__UWALL=arr.length;
  if(pick.oil>=0&&!arr[pick.oil])pick.oil=-1;
  drawList((q.value||'').trim());
}catch(e){}}
window.__uwBuild=buildAll;
function drawCard(){if(pick.oil<0){card.hidden=true;return}card.hidden=false;var di=dIdx();cimg.src=(di!=null&&typeof D!=='undefined'&&D[di]&&D[di].im)?D[di].im:'assets/img/b62acaa8dc.webp';cimg.alt=oilName();cnm.textContent=oilName();ckg.textContent='اختر من الأسفل النوع الذي يعجبك'}
function drawTypes(){[].forEach.call(types.children,function(b){b.classList.toggle('on',pick._card?b.dataset.t==='card':(b.dataset.t===pick.type))})}
function chip(parent,label,on,fn,delay){var b=document.createElement('button');b.type='button';b.className='uchip'+(on?' on':'');b.textContent=label;b.style.animationDelay=(delay||0)+'ms';b.onclick=fn;parent.appendChild(b);return b}
function drawSizes(){sizes.innerHTML='';sub.innerHTML='';var i=0;
if(pick.type==='per'){var m=mapped();if(!m&&!(window.__lang&&window.__lang()==='en')){var nw=document.createElement('div');nw.className='shn';nw.style.flexBasis='100%';nw.style.textAlign='center';nw.style.marginTop='8px';nw.style.fontSize='12px';nw.style.opacity='.8';nw.textContent='الحجم الكبير (٣٠ / ٥٥ / ١١٠ مل) بيتحدد على واتساب'}
U.PSZ.filter(function(s){if(s[0]==='k20')return false;if(s[0]==='30'||s[0]==='50'||s[0]==='100')return m;return m||LOCALSZ.indexOf(s[0])>=0}).forEach(function(s){chip(sizes,s[1],pick.size===s[0],function(){pick.size=s[0];pick.sub=0;if(pick.size==='10'&&!mapped())pick.sub=1;drivePerSelects();drawSizes();buildSub();drawRev();mark()},(i++)*45)});if(!m&&typeof nw!=='undefined')sizes.appendChild(nw)}
else if(pick.type==='tola'){U.TBOT.forEach(function(b,j){chip(sizes,b[0],pick.size===(''+j),function(){pick.size=''+j;if(obot){obot.value=''+j;obot.dispatchEvent(new Event('change'))}drawSizes();buildSub();drawRev();mark()},(i++)*45)})}}
function drivePerSelects(){if(!mapped()||!opsz)return;oper.value=String(dIdx());opsz.value=pick.size;oper.dispatchEvent(new Event('change'));opsz.dispatchEvent(new Event('change'))}
function buildSub(){sub.innerHTML='';if(pick.type!=='per'||pick.size==='')return;
if(pick.size==='t35'||pick.size==='t5'){subRow([['0','تستر عادي (غطا أسود)'],['1','تستر مضلع فاخر']],mapped()?ottier:null)}
else if(pick.size==='10'){if(mapped())subRow([['0','تستر عادي (غطا أسود)'],['1','تستر مضلع فاخر']],ottier);else subRow([['1','تستر مضلع فاخر']],null)}
else if(pick.size==='s20'){subRow([['0','دهبي'],['1','فضي'],['2','أحمر'],['3','موف']],mapped()?oclr:null,mapped())}
else if(pick.size==='30'){subRow([['0','زجاجة شفافة']],otier);var n30=document.createElement('div');n30.className='shn';n30.style.flexBasis='100%';n30.style.textAlign='center';n30.style.marginTop='8px';n30.style.fontSize='12px';n30.style.opacity='.8';n30.textContent='في حجم ٣٠ مل يتوفر الشكل الأساسي فقط حاليًا';sub.appendChild(n30)}else if(pick.size==='50'||pick.size==='100'){subRow([['0','زجاجة شفافة'],['1','فخمة + علبة']],otier)}}
function subRow(opts,sel,isIdx){opts.forEach(function(o,k){chip(sub,o[1],(''+pick.sub)===o[0],function(){pick.sub=+o[0];if(sel){if(isIdx)sel.selectedIndex=+o[0];else sel.value=o[0];sel.dispatchEvent(new Event('change'))}[].forEach.call(sub.children,function(x){x.classList.toggle('on',x.textContent===o[1])});drawRev()},k*45)})}
function localPer(){var kg=oilRow(),z=pick.size,f=pick.sub;if(!kg)return null;
if(z==='t35'||z==='t5'){var ml=z==='t35'?3.5:5;return{p:kg[(ml===3.5?(f?1:0):(f?3:2))],t:'تستر '+ml+' مل ('+(f?'تستر مضلع فاخر':'غطاء أسود')+')',img:'assets/img/b62acaa8dc.webp'}}
if(z==='10'){return{p:kg[4],t:'تستر 10 مل (تستر فاخر مربع)',img:'assets/img/b62acaa8dc.webp'}}
if(z==='k20'){return{p:kg[6],t:'كارت فريد 20 مل',img:'assets/img/b6ed910014.webp'}}
if(z==='s20'){return{p:kg[5],t:'بخ 20 مل · لون '+CLR[f],img:'assets/img/b6a8afca78.webp'}}
if(z==='30'||z==='50'||z==='100'){var di=dIdx();if(di==null||typeof D==='undefined'||!D[di]||!D[di].p||!D[di].p[z])return null;var raw=D[di].p[z][f?1:0],val=(typeof lo==='function')?lo(raw):raw;if(!(Number(val)>0))return null;return{p:val,t:'برفيوم · '+(U.SZL[z]||z)+' مل · '+(f?'زجاجة فخمة + علبة':'زجاجة شفافة'),img:(D[di].im||'assets/img/b62acaa8dc.webp')}}
return null}
function drawRev(){
if(pick.oil<0||!pick.type){rev.textContent='...';pr.innerHTML='';syncBtn();return}
if(isWA()){rev.textContent=oilName()+' · '+TL[pick.type];pr.innerHTML='<div class="uwa">يحدد فريد السعر حسب التركيبة</div><a class="btn uwabtn" target="_blank" rel="noopener" href="'+waFn('أهلاً فريد للعطور، أود أن أطلب '+oilName()+' · '+TL[pick.type])+'">اسأل على واتساب</a>';syncBtn();mark();return}
if(pick._card){var cr=localPer();rev.textContent=oilName()+' · '+cr.t;pr.innerHTML='السعر: <b>'+cr.p+' ج</b>';pick._p=cr.p;pick._t=cr.t;pick._img=cr.img;syncBtn();mark();return}
if(pick.type==='per'){var psz=U.PSZ.filter(function(s){return s[0]===pick.size})[0];
if(mapped()){var di=dIdx();rev.textContent=D[di].n+(D[di].o?' ('+D[di].o+')':'')+' · برفيوم'+(psz?' · '+psz[1]:'');var _pi=(pick.size!==''&&prt1)?prt1.innerHTML:'';if(!_pi.replace(/<[^>]*>/g,'').trim()){var _r=localPer();_pi=_r?('السعر: <b>'+_r.p+' ج</b>'):'';pick._p=_r?_r.p:0;pick._t=_r?_r.t:'';pick._img=_r?_r.img:''}pr.innerHTML=_pi;pr.classList.toggle('empty',!_pi.replace(/<[^>]*>/g,'').trim())}
else{var r=localPer();rev.textContent=oilName()+' · برفيوم'+(r?' · '+r.t:'');pr.innerHTML=r?'السعر: <b>'+r.p+' ج</b>':'';pr.classList.toggle('empty',!r);pick._p=r?r.p:0;pick._t=r?r.t:'';pick._img=r?r.img:''}}
else{var j=+pick.size;rev.textContent=oilName()+' · زيت خام · '+U.TBOT[j][0];pr.innerHTML=prt2?prt2.innerHTML:''}
if(pick.type==='per'&&pick.size!==''&&!purchaseReady()){
  rev.textContent=oilName()+' · '+TL.per+(psz?' · '+psz[1]:'');
  var note=document.createElement('span'); note.className='uw-price-note';
  note.textContent=window.__lang&&window.__lang()==='en'?'This size is not available to order yet.':'الحجم ده مش متاح للطلب دلوقتي.';
  rev.appendChild(note);
}
syncBtn()}
[].forEach.call(types.children,function(b){b.onclick=function(){if(pick.oil<0){shake('uws1');return}pick._card=0;pick.type=b.dataset.t;pick.size='';pick.sub=0;if(pick.type==='card'){pick._card=1;pick.type='per';pick.size='k20'}drawTypes();sizes.innerHTML='';sub.innerHTML='';if(pick._card){chip(sizes,'كارت فريد 20 مل',true,function(){},0)}else if(pick.type==='per'||pick.type==='tola')drawSizes();drawRev();mark()}});
addB.addEventListener('click',function(ev){if(!purchaseReady()){ev.preventDefault();shake(pick.oil<0?'uws1':(!pick.type?'uws2':'uws3'));return}
if(pick._card){U.addCm(oilName()+' · '+pick._t,pick._img,pick._p)}
else if(pick.type==='per'&&(!mapped()||!oper||!opsz)){var r=localPer();U.addCm(oilName()+' · برفيوم · '+r.t,r.img,r.p)}
else if(pick.type==='tola'){U.addCm(oilName()+' · '+U.TBOT[+pick.size][0],'assets/img/b62acaa8dc.webp',(oilRow()||[])[7+(+pick.size)])}
else{var hb=document.querySelector('.oadd[data-k="per"]');if(hb)hb.click()}
var t0=addB.innerHTML;addB.classList.add('done');addB.textContent='✓ تمت الإضافة';setTimeout(function(){addB.classList.remove('done');addB.innerHTML=t0},1200)});
var uwT=0,uwBusy=0;if(window.MutationObserver){new MutationObserver(function(){if(uwBusy)return;clearTimeout(uwT);uwT=setTimeout(function(){if(window.FPTR){uwBusy=1;try{window.FPTR(document.getElementById('uwiz'))}finally{setTimeout(function(){uwBusy=0},0)}}},30)}).observe(document.getElementById('uwiz'),{childList:true,subtree:true})}
if(q)q.addEventListener('input',function(){drawList(q.value.trim())});
buildAll();drawList('');var _ftry=0,_fiv=setInterval(function(){_ftry++;
  if(typeof window.__feedLoad==='function'){clearInterval(_fiv);window.__feedLoad(function(){buildAll();});return;}
  if(_ftry>80)clearInterval(_fiv);
},250);
try{mark();syncBtn();}catch(e){}
setTimeout(buildAll,2600);setTimeout(buildAll,5000);window.addEventListener('load',function(){setTimeout(buildAll,400)});
})();

/* ---- a picked type scrolls its size chips clear of the sticky bars ---- */
(function(){try{
  var types=document.getElementById('uwtypes');
  if(!types)return;
  types.addEventListener('click',function(){
    setTimeout(function(){
      var step=document.getElementById('uws3')||document.getElementById('uwsizes');
      if(!step)return;
      var r=step.getBoundingClientRect();
      var vh=window.innerHeight||document.documentElement.clientHeight;
      if(r.bottom>vh-96||r.top<8){try{step.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){step.scrollIntoView()}}
    },60);
  },true);
}catch(e){}})();

/* ---- keep the fixed cart bar off the picker's chips ---- */
(function(){try{
  var step=document.getElementById('uws3')||document.getElementById('uwsizes');
  var bar=document.getElementById('cb');
  if(!step||!bar||!('IntersectionObserver' in window))return;
  new IntersectionObserver(function(es){es.forEach(function(e){bar.classList.toggle('uwoff',e.isIntersecting)})},{threshold:.12}).observe(step);
}catch(e){}})();

/* ---- keep the floating WhatsApp button off the price row ---- */
(function(){
var t=document.getElementById('uws4'),f=document.getElementById('wfab');
if(!t||!f||!('IntersectionObserver' in window))return;
f.style.transition='opacity .2s ease';
new IntersectionObserver(function(es){es.forEach(function(e){f.style.opacity=e.isIntersecting?'0':'';f.style.pointerEvents=e.isIntersecting?'none':''})},{threshold:0.12}).observe(t);
})();

/* v8.1 ux pass: sticky add-bar hides when the price step is on screen; reveal fallback */
(function(){try{
  var ad=document.getElementById('uwadd'),pr=document.getElementById('uwpr');
  if(ad&&pr&&('IntersectionObserver' in window)){
    new IntersectionObserver(function(es){ad.classList.toggle('uwoff',!!(es[0]&&es[0].isIntersecting));},{threshold:.55}).observe(pr);
  }
  if(!('IntersectionObserver' in window)){document.documentElement.classList.add('noio');}
  setTimeout(function(){document.querySelectorAll('.rv:not(.in)').forEach(function(e){e.classList.add('in');});},3000);
}catch(e){}})();

/* D2: cart bar hides on scroll down, returns on scroll up or when scrolling stops. */
(function(){try{
  var last=window.scrollY||0,timer=null;
  function bar(){return document.querySelector('.cb')}
  window.addEventListener('scroll',function(){
    var b=bar();if(!b)return;
    var y=window.scrollY||document.documentElement.scrollTop||0;
    if(y>last+8)b.classList.add('cbhide');
    else if(y<last-8)b.classList.remove('cbhide');
    last=y;
    clearTimeout(timer);
    timer=setTimeout(function(){b.classList.remove('cbhide')},900);
  },{passive:true});
}catch(e){}})();
