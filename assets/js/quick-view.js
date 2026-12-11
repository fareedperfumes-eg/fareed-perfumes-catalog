/* ---- from index.html line 2277 ---- */
(function(){try{
var d=document,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
if(!window.D||!window.openM)return;
function E(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function WAU(t){return 'https://wa.me/'+(window.PH||'201121025926')+'?text='+encodeURIComponent(t)}
function fromPrice(it){var v=lo(it.p['30'][0]);return v>0?v:0}
/* real notes only. Pyramid only when the data itself labels heart/base. */
function notesBlock(it){
  var s=String(it.no||'').trim();
  if(!s||/قيد التوثيق/.test(s))return '<p class="p2doc">تفاصيل نفحات هذا العطر قيد التوثيق.</p>';
  var parts=s.split('،').map(function(x){return x.trim()}).filter(Boolean);
  if(parts.length===3&&/^قلب\s/.test(parts[1])&&/^قاعدة\s/.test(parts[2]))
    return '<div class="p2pyr"><div><b>القمة</b><span>'+E(parts[0])+'</span></div><div><b>القلب</b><span>'+E(parts[1].replace(/^قلب\s+/,''))+'</span></div><div><b>القاعدة</b><span>'+E(parts[2].replace(/^قاعدة\s+/,''))+'</span></div></div>';
  return '<div class="p2chips">'+parts.map(function(p){return '<span>'+E(p)+'</span>'}).join('')+'</div>';
}
function seasonBlock(it){
  var w=String(it.wn||''),S=[['ربيع',/ربيع/],['صيف',/صيف/],['خريف',/خريف/],['شتاء',/شتاء|شتوي/]],all=/كل الفصول|طول السنة|كل المواسم/.test(w);
  if(!all&&!S.some(function(x){return x[1].test(w)}))return '';
  return '<div class="p2seas" aria-label="المواسم المناسبة">'+S.map(function(x){return '<span class="'+((all||x[1].test(w))?'on':'')+'">'+x[0]+'</span>'}).join('')+'</div>';
}
function pageURL(i){return location.origin+location.pathname.replace(/[^\/]*$/,'')+'p/'+i+'.html'}
function enhance(i){
  var it=D[i],mdb=$('#mdb');if(!it||!mdb||$('.p2x',mdb))return;
  var h3=$('h3',mdb),anchor=h3?h3.nextElementSibling:null;
  var fam=(window.FL&&FL[it.f])?'<div class="p2chips" style="margin-bottom:10px"><span>'+E(FL[it.f])+'</span></div>':'';
  var box=d.createElement('div');box.className='p2x';
  box.innerHTML='<h4>النفحات</h4>'+notesBlock(it)+(seasonBlock(it)?'<h4 style="margin-top:14px">الموسم المناسب</h4>'+seasonBlock(it):'')+'<div class="p2conc">التركيز 30% (عطر مركّز)</div><button type="button" class="p2link">نسخ رابط العطر</button>';
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(box,anchor.nextSibling);else mdb.appendChild(box);
  $('.p2link',box).onclick=function(){var u=pageURL(i),b=this;var done=function(){b.textContent='تم نسخ الرابط';setTimeout(function(){b.textContent='نسخ رابط العطر'},1800)};
    if(navigator.share){navigator.share({title:it.n+' | فريد للعطور',url:u}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(done,function(){prompt('انسخ الرابط',u)})}else{prompt('انسخ الرابط',u)}};
  var fp=fromPrice(it),wa=$('#omwa');
  var cta=d.createElement('div');cta.className='p2cta';
  cta.innerHTML='<div>'+(fp?'<small>السعر يبدأ من</small><b>'+fp+' ج.م</b>':'<small>السعر</small><b>اسأل عن السعر</b>')+'</div><button type="button">'+(fp?'اطلب على واتساب':'اسأل عن السعر')+'</button>';
  $('button',cta).onclick=function(){var b=$('#omwa');if(b)b.click();else window.open(WAU('أهلاً فريد للعطور، أود الاستفسار عن '+it.n),'_blank')};
  mdb.appendChild(cta);
}
var _o=window.openM;
window.openM=function(i){_o(i);try{enhance(i)}catch(e){}};
/* ---- quick view ---- */
var EYE='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var qv=d.createElement('div');qv.className='p2qv';qv.id='p2qv';qv.setAttribute('role','dialog');qv.setAttribute('aria-modal','true');qv.setAttribute('aria-label','نظرة سريعة');
qv.innerHTML='<div class="bk"></div><div class="p2qs"><button class="x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><div id="p2qb"></div></div>';d.body.appendChild(qv);
var lastF=null;
function closeQV(){qv.classList.remove('in');setTimeout(function(){qv.classList.remove('open')},300);if(lastF&&lastF.focus)try{lastF.focus()}catch(e){}}
function openQV(i){var it=D[i];if(!it)return;lastF=d.activeElement;var fp=fromPrice(it);
  var notes=String(it.no||'');var chips=(!notes||/قيد التوثيق/.test(notes))?'':'<div class="p2chips">'+notes.split('،').map(function(p){return '<span>'+E(p.trim())+'</span>'}).join('')+'</div>';
  $('#p2qb').innerHTML='<img src="'+E(it.im)+'" alt="'+E(it.n)+'"><h3>'+E(it.n)+'</h3>'+(it.o?'<div class="of">مستوحى من: '+E(it.o)+'</div>':'')+chips+(it.wh?'<p><b>تناسب:</b> '+E(it.wh)+'</p>':'')+(it.wn?'<p><b>ترتديه:</b> '+E(it.wn)+'</p>':'')+'<div class="pr2">'+(fp?'يبدأ من <b>'+fp+'</b> ج.م':'<b>اسأل عن السعر</b>')+'</div><div class="bt"><button type="button" class="a" id="p2qd">التفاصيل والطلب</button><button type="button" class="w" id="p2qw">واتساب</button></div>';
  $('#p2qd').onclick=function(){closeQV();setTimeout(function(){openM(i)},320)};
  $('#p2qw').onclick=function(){window.open(WAU('أهلاً فريد للعطور، أود الاستفسار عن '+it.n),'_blank')};
  qv.classList.add('open');requestAnimationFrame(function(){requestAnimationFrame(function(){qv.classList.add('in')})});
  setTimeout(function(){var x=$('.x',qv);if(x)x.focus()},60)}
$('.bk',qv).onclick=closeQV;$('.x',qv).onclick=closeQV;
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&qv.classList.contains('open'))closeQV()});
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.qvb');if(b){e.stopPropagation();e.preventDefault();openQV(+b.getAttribute('data-qv'))}},true);
var NIDX={};D.forEach(function(x,i){NIDX[x.n+'|'+x.im]=i});
function addQV(root){$$('.pcard[data-i]',root).forEach(function(c){if($('.qvb',c))return;var b=d.createElement('button');b.type='button';b.className='qvb';b.setAttribute('aria-label','نظرة سريعة');b.setAttribute('data-qv',c.getAttribute('data-i'));b.innerHTML=EYE;c.appendChild(b)});
  $$('#list .card',root).forEach(function(c){var ph=$('.ph',c);if(!ph||$('.qvb',ph))return;var im=$('img',ph),nm=$('.nm',c);if(!im||!nm)return;var k=nm.textContent+'|'+im.getAttribute('src');if(!(k in NIDX))return;var b=d.createElement('button');b.type='button';b.className='qvb';b.setAttribute('aria-label','نظرة سريعة: '+nm.textContent);b.setAttribute('data-qv',NIDX[k]);b.innerHTML=EYE;ph.appendChild(b)})}
addQV(d);
var tgt=$('#list');
if(window.MutationObserver){var mo=new MutationObserver(function(){addQV(d)});mo.observe(d.body,{childList:true,subtree:true})}
/* ---- recent searches ---- */
var K='fp_recent_q',Q=$('#q'),SG=$('#sg');
function getR(){try{return JSON.parse(localStorage.getItem(K)||'[]').filter(function(x){return typeof x==='string'}).slice(0,6)}catch(e){return[]}}
function saveR(v){v=(v||'').trim();if(v.length<2)return;try{var r=getR().filter(function(x){return x!==v});r.unshift(v);localStorage.setItem(K,JSON.stringify(r.slice(0,6)))}catch(e){}}
function showR(){if(!Q||!SG||Q.value.trim())return;var r=getR();if(!r.length)return;
  SG.innerHTML='<div class="p2rc" data-rc="1"><h5><span>عمليات البحث الأخيرة</span><button type="button" id="p2rcx">مسح</button></h5><div class="p2chips">'+r.map(function(x){return '<button type="button" data-q="'+E(x)+'">'+E(x)+'</button>'}).join('')+'</div></div>';SG.className='sg on';
  $('#p2rcx').onclick=function(e){e.stopPropagation();try{localStorage.removeItem(K)}catch(z){}SG.className='sg'};
  $$('[data-q]',SG).forEach(function(b){b.onclick=function(){Q.value=b.getAttribute('data-q');Q.oninput();Q.focus()}})}
if(Q&&SG){
  Q.addEventListener('focus',showR);
  var oi=Q.oninput;Q.oninput=function(){oi.apply(this,arguments);if(!Q.value.trim())showR()};
  Q.addEventListener('keydown',function(e){if(e.key==='Enter')saveR(Q.value)});
  SG.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.it'))saveR(Q.value)},true);
  d.addEventListener('click',function(e){if(SG.querySelector('[data-rc]')&&!(e.target.closest&&e.target.closest('#sr')))SG.className='sg'});
}
}catch(err){}})();
