/* ---- from index.html line 2692 ---- */
(function(){try{
var d=document,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
if(typeof D==='undefined'||!D.length)return;
function EN(){try{return localStorage.getItem('fp_lang')==='en'||new URLSearchParams(location.search).get('lang')==='en'||(typeof isEn==='function'&&isEn())}catch(e){return false}}
function esc2(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function num(v){try{return typeof lo==='function'?lo(v):(+String(v).split('–')[0]||0)}catch(e){return 0}}

/* ---- 1) a clear toast whenever something lands in the cart ---- */
var tEl=null,tT=null;
function hideT(){if(tEl)tEl.classList.remove('on')}
function toastAdd(i,s){
  var it=D[i];if(!it)return;
  if(!tEl){tEl=d.createElement('div');tEl.className='uxT';tEl.setAttribute('role','status');tEl.setAttribute('aria-live','polite');d.body.appendChild(tEl)}
  var sz=(typeof SZL!=='undefined'&&SZL[s])||s||'';
  tEl.innerHTML='<div class="tx"><b>'+esc2(EN()&&typeof enN==='function'?enN(it.n):it.n)+'</b><small>'+(EN()?'Added to your cart':'أُضيف إلى سلتك')+(sz?' · '+sz+' '+(EN()?'ml':'مل'):'')+'</small></div><button type="button" class="ck">'+(EN()?'View cart':'عرض السلة')+'</button>';
  $('.ck',tEl).onclick=function(){hideT();try{openCk()}catch(e){}};
  var mdE=document.getElementById('md');d.body.classList.toggle('uxmo',!!(mdE&&/open/.test(mdE.className)));tEl.classList.add('on');clearTimeout(tT);tT=setTimeout(hideT,3800);
}
if(typeof addC==='function'){
  var _addC=addC;
  window.addC=function(i,s,t,q,h){
    var b=0;try{b=C.reduce(function(a,l){return a+l.q},0)}catch(e){}
    var r=_addC.apply(this,arguments);
    var a=0;try{a=C.reduce(function(x,l){return x+l.q},0)}catch(e){}
    if(a>b)try{toastAdd(i,s)}catch(e){}
    return r;
  };
}
if(typeof openCk==='function'){
  var _openCk=openCk;
  window.openCk=function(){hideT();return _openCk.apply(this,arguments)};
}

/* ---- 2) every size button shows its own price ---- */
var curI=-1;
function sizeLabels(){
  if(curI<0)return;var it=D[curI];if(!it||!it.p)return;
  var tb=$('#omt button.on'),ot=tb?+tb.getAttribute('data-v'):0;
  $$('#oms button').forEach(function(b){
    var v=b.getAttribute('data-v');if(!it.p[v])return;
    var raw=it.p[v][ot],p=num(raw);
    var lab=(typeof SZL!=='undefined'&&SZL[v]||v)+' '+(EN()?'ml':'مل');
    b.innerHTML=lab+(p?'<i>'+(EN()?'from ':'من ')+p+(EN()?' EGP':' ج')+'</i>':'');
  });
}

/* ---- 3) notes that are not documented yet get a quiet, honest badge ---- */
function docBadge(){
  var mdb=$('#mdb');if(!mdb)return;
  $$('p',mdb).forEach(function(p){
    if(p.getAttribute('data-uxd'))return;
    var b=p.querySelector('b');if(!b)return;
    if(b.textContent.replace(/\s/g,'').indexOf('النفحات')<0)return;
    if(p.textContent.indexOf('قيد التوثيق')<0)return;
    p.setAttribute('data-uxd','1');p.style.display='none';return;p.className='uxdocp';
    p.innerHTML='<b>'+(EN()?'Notes':'النفحات')+':</b> <span class="uxd">'+(EN()?'Being documented':'قيد التوثيق')+'</span>';
  });
}
function cardDoc(root){
  $$('.nt span',root||d).forEach(function(s){
    if(s.className.indexOf('uxdc')>=0)return;
    var t=s.textContent.trim();
    if(t!=='قيد التوثيق'&&t!=='Notes pending documentation')return;
    s.className+=' uxdc';
    s.title=EN()?'Notes for this perfume are not documented yet':'نفحات هذا العطر لم تُوثَّق بعد';
  });
}

/* ---- 4) when a search finds nothing, offer the closest perfumes we actually have ---- */
function nearest(q,k){
  var t=(typeof nz==='function'?nz(q):String(q).toLowerCase()).split(/\s+/).filter(function(w){return w.length>1});
  if(!t.length)return[];
  var out=[];
  for(var i=0;i<D.length;i++){
    var it=D[i];if(!it.hw)continue;var best=9;
    for(var w in it.hw){for(var j=0;j<t.length;j++){var dd=typeof _lev==='function'?_lev(w,t[j],3):9;if(dd<best)best=dd}}
    if(best<=2)out.push({i:i,d:best,n:it.n.length});
  }
  out.sort(function(a,b){return a.d-b.d||a.n-b.n});
  return out.slice(0,k).map(function(x){return x.i});
}
function jumpTo(i,Q){
  Q.value='';if(typeof SR!=='undefined')SR.className='sr';
  var sg=document.getElementById('sg');if(sg)sg.className='sg';
  render();openM(i);
}
if(typeof sug==='function'){
  var _sug=sug;
  window.sug=function(){
    _sug.apply(this,arguments);
    try{
      var Q=document.getElementById('q'),sg=document.getElementById('sg');
      if(!Q||!sg||!Q.value.trim())return;
      var nf=sg.querySelector('.nf');if(!nf||nf.getAttribute('data-ux'))return;
      var near=nearest(Q.value.trim(),3);if(!near.length)return;
      nf.setAttribute('data-ux','1');
      var box=d.createElement('div');box.className='uxnf';
      box.innerHTML='<div class="uxnfh">'+(EN()?'Closest perfumes we have':'أقرب العطور المتاحة عندنا')+'</div><div class="uxnfl">'+near.map(function(i){var it=D[i];return '<button type="button" data-uxi="'+i+'"><img loading="lazy" decoding="async" src="'+it.im+'" alt=""><span>'+esc2(EN()&&typeof enN==='function'?enN(it.n):it.n)+'</span></button>'}).join('')+'</div>';
      nf.appendChild(box);
      $$('[data-uxi]',box).forEach(function(b){b.onclick=function(){jumpTo(+b.getAttribute('data-uxi'),Q)}});
    }catch(e){}
  };
}
function emptyNear(){
  var L=document.getElementById('list');if(!L)return;
  var e=L.querySelector('.empty');if(!e||e.getAttribute('data-ux'))return;
  var Q=document.getElementById('q');if(!Q||!Q.value.trim())return;
  e.setAttribute('data-ux','1');
  var near=nearest(Q.value.trim(),4);if(!near.length)return;
  var box=d.createElement('div');box.className='uxnfe';
  box.innerHTML=near.map(function(i){return '<button type="button" data-uxi="'+i+'">'+esc2(EN()&&typeof enN==='function'?enN(D[i].n):D[i].n)+'</button>'}).join('');
  e.appendChild(box);
  $$('[data-uxi]',box).forEach(function(b){b.onclick=function(){jumpTo(+b.getAttribute('data-uxi'),Q)}});
}

/* ---- 5) recently viewed, above the grid ---- */
var rv=null;
function drawRV(){
  var r=(typeof RV!=='undefined'?RV:[]).filter(function(i){return D[i]}).slice(0,10);
  if(!rv){
    var cat=document.getElementById('cat');if(!cat||!cat.parentNode)return;
    rv=d.createElement('section');rv.id='uxrv';rv.className='hsec';
    rv.innerHTML='<h2>'+(EN()?'Recently viewed':'آخر ما شاهدته')+'</h2><div class="uxrvl"></div>';
    cat.parentNode.insertBefore(rv,cat);
  }
  if(r.length<2){rv.hidden=true;return}
  rv.hidden=false;
  var l=rv.querySelector('.uxrvl');
  l.innerHTML=r.map(function(i){var it=D[i],p=num(it.p['30'][0]);return '<button type="button" class="uxrc" data-uxrv="'+i+'"><img loading="lazy" decoding="async" src="'+it.im+'" alt=""><span>'+esc2(EN()&&typeof enN==='function'?enN(it.n):it.n)+'</span><small>'+(p?(EN()?'from ':'من ')+p+(EN()?' EGP':' ج.م'):(EN()?'Price soon':'اسأل عن السعر'))+'</small></button>'}).join('');
  $$('[data-uxrv]',l).forEach(function(b){b.onclick=function(){openM(+b.getAttribute('data-uxrv'))}});
}

/* ---- 6) the sticky mobile bar adds to the cart, with the live price ---- */
function ctaPrice(){
  var ob=document.getElementById('omb');if(ob&&ob.textContent.trim()){var m=ob.textContent.replace(/\s+/g,' ').trim().match(/(\d+)(?!.*\d)/);if(m)return m[1]+' ج.م'}
  if(curI<0)return'';var it=D[curI];if(!it||!it.p)return'';
  var sb=$('#oms button.on'),tb=$('#omt button.on');if(!sb)return'';
  var s=sb.getAttribute('data-v'),ot=tb?+tb.getAttribute('data-v'):0;
  var v=num(it.p[s]?it.p[s][ot]:0);if(!v)return'';
  var sh=$('#omsh button.on'),h=0;
  if(sh&&+sh.getAttribute('data-h')>0&&typeof SHP!=='undefined'&&SHP[s])h=SHP[s];
  return (v+h)+' ج.م';
}
function fixCTA(){
  var cta=$('#mdb .p2cta');if(!cta||cta.getAttribute('data-ux'))return;
  if(!document.getElementById('omadd'))return;
  cta.setAttribute('data-ux','1');
  cta.innerHTML='<div><small>'+(EN()?'Price':'السعر')+'</small><b>'+ctaPrice()+'</b></div><button type="button" class="uxadd">'+(EN()?'Add to cart':'أضف إلى السلة')+'</button>';
  $('.uxadd',cta).onclick=function(){var b=document.getElementById('omadd');if(b)b.click()};
  try{var sp=document.querySelector('#md .sp');var upd=function(){var x0=document.getElementById('omx0'),fmtOn=x0&&x0.style.display==='none';var hit=false;['omo','omadd'].forEach(function(id){var b=document.getElementById(id);if(!b)return;var r=b.getBoundingClientRect(),c=cta.getBoundingClientRect();if(r.bottom>0&&r.top<c.top-4&&r.height>0)hit=true});cta.classList.toggle('uxhide',!!fmtOn||hit)};if(sp)sp.addEventListener('scroll',upd,{passive:true});var fm=document.getElementById('omf');if(fm)fm.addEventListener('click',function(){setTimeout(upd,30)});['omt','oms','omsh'].forEach(function(id){var e=document.getElementById(id);if(e)e.addEventListener('click',function(){setTimeout(upd,30)})});setTimeout(upd,200);setTimeout(upd,800)}catch(e){}
}
function refreshBar(){try{var b=$('#mdb .p2cta b');if(b&&b.parentNode.parentNode.getAttribute('data-ux'))b.textContent=ctaPrice()}catch(e){}}

/* ---- hooks ---- */
d.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest)return;
  if(t.closest('#oms button')||t.closest('#omt button')||t.closest('#omsh button'))setTimeout(function(){sizeLabels();refreshBar()},0);
},true);
if(typeof openM==='function'){
  var _openM=openM;
  window.openM=function(i){
    curI=i;
    var r=_openM.apply(this,arguments);
    try{sizeLabels();docBadge();fixCTA();drawRV();cardDoc()}catch(e){}
    return r;
  };
}
if(typeof render==='function'){
  var _render=render;
  window.render=function(){
    var v=_render.apply(this,arguments);
    try{cardDoc();emptyNear()}catch(e){}
    return v;
  };
}

/* ---- reviews: heading only when there are approved reviews; form behind a quiet link; CTA bar stays last ---- */
function revTidy(){
  var mdb=$('#mdb');if(!mdb)return;var w=$('#rvw',mdb);
  if(w){
    var box=$('#rvs',w),has=!!(box&&box.children.length&&!box.querySelector('.rve'));
    w.classList.toggle('uxe',!has);
    if(!w.getAttribute('data-uxr')){
      w.setAttribute('data-uxr','1');w.classList.add('uxc');
      var l=d.createElement('button');l.type='button';l.className='uxrl';l.textContent=EN()?'Write your review':'اكتب تقييمك';
      l.onclick=function(){w.classList.remove('uxc');l.style.display='none';var t=$('#rvst button',w);if(t)try{t.focus()}catch(e){}};
      w.insertBefore(l,$('.rvf',w));
    }
  }
  var cta=$('.p2cta',mdb);if(cta&&mdb.lastElementChild!==cta)mdb.appendChild(cta);
}
if(window.MutationObserver){var mdbE=$('#mdb');if(mdbE)new MutationObserver(function(){try{revTidy()}catch(e){}}).observe(mdbE,{childList:true,subtree:true})}
setTimeout(function(){try{cardDoc();drawRV()}catch(e){}},0);
}catch(err){}})();
