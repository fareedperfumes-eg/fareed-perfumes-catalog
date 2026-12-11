/* ---- from index.html line 2083 ---- */
/* FAREED LUX v3.0 motion layer. Additive: reads the DOM, never changes data, prices, cart, storage or messages. */
(function(){
'use strict';
try{
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
var d=document,root=d.documentElement;
function $(s,c){return (c||d).querySelector(s)}
function $$(s,c){return [].slice.call((c||d).querySelectorAll(s))}

/* 1. scroll reveals: staggered fade-up */
var revSel='.hsec h2,.hsec .hsub,.trust>div,.owiz>.ostep,.ohero,#cat,.abt .shh,.abt .abp,.abw,.sctabs,#ctaf .hbtns';
function revealInit(){
  if(RM||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('lx-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
  var groups=new Map();
  $$(revSel).forEach(function(el){
    if(el.classList.contains('lx-r')||el.closest('[hidden]'))return;
    var p=el.parentNode;var n=(groups.get(p)||0);groups.set(p,n+1);
    el.style.setProperty('--lx-d',Math.min(n,6)*60+'ms');
    el.classList.add('lx-r');io.observe(el);
  });
  /* safety: never leave content hidden */
  setTimeout(function(){$$('.lx-r:not(.lx-in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight*1.2)el.classList.add('lx-in')})},2500);
}

/* 2. gentle parallax on showcase images (rAF, transform only) */
function parallaxInit(){
  if(RM)return;
  var els=$$('.ohero img,.abw img');if(!els.length)return;
  var tick=false;
  function upd(){tick=false;els.forEach(function(im){var b=im.parentNode.getBoundingClientRect();if(b.bottom<-50||b.top>innerHeight+50)return;var c=(b.top+b.height/2-innerHeight/2)/innerHeight;im.style.setProperty('--lx-py',(c*-18).toFixed(1)+'px')})}
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
  upd();
}

/* 3. price change: fade-slide tick (CSS animation only, text is never rewritten) */
function priceInit(){
  if(!('MutationObserver' in window))return;
  var last=new WeakMap();
  function tick(el){if(RM)return;el.classList.remove('lx-tick');void el.offsetWidth;el.classList.add('lx-tick')}
  var mo=new MutationObserver(function(ms){
    var seen=new Set();
    ms.forEach(function(m){
      var t=m.target.nodeType===3?m.target.parentNode:m.target;if(!t||!t.closest)return;
      var el=t.closest('.pr b,#uwpr b,#uwpr,.opr b,.ctr b,.tot2 b,#ct,.pfrom b');if(!el||seen.has(el))return;
      seen.add(el);var v=el.textContent;if(last.get(el)!==v){last.set(el,v);tick(el)}
    });
  });
  mo.observe(d.body,{childList:true,characterData:true,subtree:true});
}

/* 4. favourite heart pulse */
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.fv');if(!b||RM)return;b.classList.remove('lx-pulse');void b.offsetWidth;b.classList.add('lx-pulse')},true);

/* 5. floating chrome: lift AI / sound / scroll buttons above the cart bar */
function chromeInit(){
  var cb=$('#cb');if(!cb||!('MutationObserver' in window))return;
  function sync(){var s=getComputedStyle(cb);var on=s.display!=='none';root.style.setProperty('--lx-cbh',on?(cb.offsetHeight+10)+'px':'0px');d.body.classList.toggle('lx-cb',on)}
  new MutationObserver(sync).observe(cb,{attributes:true,attributeFilter:['style','class']});
  new MutationObserver(function(){sync()}).observe(cb,{childList:true,subtree:true,characterData:true});
  addEventListener('resize',sync);sync();
}

function go(){revealInit();parallaxInit();priceInit();chromeInit()}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go();
}catch(err){try{console.warn('lux',err&&err.message)}catch(e){}}
})();

/* FAREED LUX v3.0 additions (decorative only) */
(function(){
'use strict';
try{
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
var d=document;
function $(s,c){return (c||d).querySelector(s)}
function $$(s,c){return [].slice.call((c||d).querySelectorAll(s))}
function ready(f){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',f);else f()}
ready(function(){
/* status bar (text supplied by the owner) */
var tb=$('#topb');
var s=$('#lxst');if(tb&&!s){s=d.createElement('div');s.id='lxst';s.setAttribute('role','status');tb.parentNode.insertBefore(s,tb)}if(s){var hr=+(new Date().toLocaleString('en-US',{timeZone:'Africa/Cairo',hour:'2-digit',hourCycle:'h23'}));var op=(hr>=10&&hr<23);s.className=op?'':'closed';s.innerHTML='<i aria-hidden="true"></i><span><b>'+(op?'مفتوح الآن':'مغلق الآن')+'</b> · التوصيل لكل المحافظات</span>'}try{window.FPTR&&FPTR(s)}catch(e){}

/* stats: real numbers only (catalogue size from the data array, concentration, sizes offered) */
var trust=$('.trust');
if(trust&&!$('#lxstats')&&!$('#f3st')){
  var n=(window.D&&window.D.length)||0;
  if(n>0){
    var st=d.createElement('div');st.id='lxstats';st.className=(window.GV&&GV.length)?'l4':'';
    st.innerHTML='<div><b data-n="'+n+'">0</b><small>عطر في الكتالوج</small></div><div><b data-n="30" data-suf="%">0</b><small>تركيز العطر</small></div><div><b data-n="3">0</b><small>أحجام: 30 · 55 · 110 مل</small></div>'+((window.GV&&GV.length)?'<div><b data-n="'+GV.length+'">0</b><small>محافظة نوصّل لها</small></div>':'');
    trust.parentNode.insertBefore(st,trust.nextSibling);
    var run=function(){$$('#lxstats b').forEach(function(b){var to=+b.getAttribute('data-n'),suf=b.getAttribute('data-suf')||'';if(RM){b.textContent=to+suf;return}var t0=performance.now(),dur=1400;(function f(t){var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,4);b.textContent=Math.round(to*e)+suf;if(p<1)requestAnimationFrame(f)})(t0)})};
    if('IntersectionObserver' in window&&!RM){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();run()}},{threshold:.3});io.observe(st)}else{$$('#lxstats b').forEach(function(b){b.textContent=b.getAttribute('data-n')+(b.getAttribute('data-suf')||'')})}
  }
}

/* nav active state */
if('IntersectionObserver' in window){
  var ids=['home','cat','fam','oils','abt','contact'],links=$$('.nlinks a,#ndraw .panel a');
  var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var id=e.target.id;links.forEach(function(a){a.classList.toggle('lx-on',a.getAttribute('href')==='#'+id)})}})},{rootMargin:'-45% 0px -50% 0px'});
  ids.forEach(function(i){var el=d.getElementById(i);if(el)io2.observe(el)});
}

/* fly-to-cart: only when the cart count really went up */
function count(){var c=$('#cn');return c?parseInt(c.textContent,10)||0:0}
d.addEventListener('click',function(e){
  if(RM)return;var b=e.target.closest&&e.target.closest('.card .add,#uwadd,.btn.add');if(!b||b.disabled)return;
  var before=count(),r=b.getBoundingClientRect();
  setTimeout(function(){
    if(count()<=before)return;
    var tgt=$('#cb:not([style*="none"])')||$('#ncart');if(!tgt||!tgt.getBoundingClientRect)return;
    var t=tgt.getBoundingClientRect();if(!t.width&&!t.height){tgt=$('#ncart');t=tgt.getBoundingClientRect()}
    var f=d.createElement('div');f.className='lx-fly';d.body.appendChild(f);
    var x0=r.left+r.width/2-8,y0=r.top+r.height/2-8,x1=t.left+t.width/2-8,y1=t.top+t.height/2-8;
    if(f.animate){var a=f.animate([{transform:'translate('+x0+'px,'+y0+'px) scale(1)',opacity:1},{transform:'translate('+((x0+x1)/2)+'px,'+(Math.min(y0,y1)-60)+'px) scale(1.2)',opacity:1,offset:.5},{transform:'translate('+x1+'px,'+y1+'px) scale(.3)',opacity:.1}],{duration:750,easing:'cubic-bezier(.22,1,.36,1)'});a.onfinish=function(){f.remove()}}else f.remove();
  },140);
},true);

/* desktop only: trailing ring + magnetic primary buttons */
if(!RM&&matchMedia('(hover:hover) and (pointer:fine)').matches&&innerWidth>=900){
  var ring=d.createElement('div');ring.className='lx-cur';d.body.appendChild(ring);
  var mx=0,my=0,cx=0,cy=0,raf=0;
  function loop(){cx+=(mx-cx)*.2;cy+=(my-cy)*.2;ring.style.transform='translate('+cx+'px,'+cy+'px)';raf=(Math.abs(mx-cx)+Math.abs(my-cy)>.4)?requestAnimationFrame(loop):0}
  addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;ring.classList.add('on');if(!raf)raf=requestAnimationFrame(loop);
    var m=e.target.closest&&e.target.closest('.hbtn,.btn,.mr,.uchip,button,a');ring.classList.toggle('big',!!m)},{passive:true});
  d.addEventListener('mouseleave',function(){ring.classList.remove('on')});
  $$('.hbtn.hp,.hbtn.hs').forEach(function(b){
    b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px'},{passive:true});
    b.addEventListener('mouseleave',function(){b.style.translate=''});
  });
}
});
}catch(err){try{console.warn('lux2',err&&err.message)}catch(e){}}
})();
