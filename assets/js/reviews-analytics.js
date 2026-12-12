/* ---- from index.html line 1557 ---- */
/* ===== storefront reviews + analytics wiring (fareed-store-api) ===== */
(function(){
var API='https://fareed-store-api.engsalaheldinahmed.workers.dev';
var NM=null;
var nmP=fetch(API+'/api/catalog').then(function(r){return r.json()}).then(function(d){NM={};(d.products||[]).forEach(function(p){NM[p.name_ar]=p.slug})}).catch(function(){});
function slugOf(i){try{return (NM&&D[i])?NM[D[i].n]||null:null}catch(e){return null}}
function track(kind,slug,meta){
  try{
    if(localStorage.getItem('fp_consent')!=='1')return;
    var b=JSON.stringify({kind:kind,product_slug:slug||undefined,meta:meta||undefined});
    fetch(API+'/api/analytics',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:b}).catch(function(){
      try{navigator.sendBeacon&&navigator.sendBeacon(API+'/api/analytics',new Blob([b],{type:'text/plain'}))}catch(e){}
    });
  }catch(e){}
}
function stars(n){var f=Math.round(n),s='';for(var k=1;k<=5;k++)s+=k<=f?'★':'☆';return s}
/* a visit carries where it came from and which channel code brought it,
   so the sources counter can tell facebook from instagram from direct */
function waSrc(){try{return document.referrer?new URL(document.referrer).hostname.replace(/^www\./,'').toLowerCase():''}catch(e){return ''}}
function waCh(){try{var q=new URLSearchParams(location.search);var c=q.get('ch')||q.get('utm_source')||q.get('ref')||q.get('src')||'';c=String(c).toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,24);if(c.length>=2)return c;return waSrc().replace(/[^a-z0-9_-]/g,'').slice(0,24)}catch(e){return ''}}
track('visit',null,{r:document.referrer?1:0,src:waSrc(),ch:waCh()});

/* product_view + reviews block in the product modal */
var _openM9=window.openM;
if(typeof _openM9==='function'){
  window.openM=function(i){
    _openM9(i);
    try{track('product_view',slugOf(i))}catch(e){}
    try{buildRev(i)}catch(e){}
    try{if((document.documentElement.lang==='en'||(typeof LANG!=='undefined'&&LANG==='en'))&&typeof tr==='function')tr(document.getElementById('mdb'))}catch(e){}
  };
}
function buildRev(i){
  var m=document.getElementById('mdb');if(!m)return;
  var old=document.getElementById('rvw');if(old)old.remove();
  var w=document.createElement('div');w.className='rvw';w.id='rvw';
  w.innerHTML='<div class="omh">تقييمات العملاء</div><div class="rvs" id="rvs"></div>'+
    '<div class="rvf"><div class="omh2">اكتب تقييمك</div><div class="rvst" id="rvst">'+
    '<button type="button" data-n="1" aria-label="نجمة 1">★</button>'+
    '<button type="button" data-n="2" aria-label="نجمتين 2">★</button>'+
    '<button type="button" data-n="3" aria-label="3 نجوم">★</button>'+
    '<button type="button" data-n="4" aria-label="4 نجوم">★</button>'+
    '<button type="button" data-n="5" aria-label="5 نجوم">★</button>'+
    '</div><textarea id="rvtx" rows="3" maxlength="2000" placeholder="قول رأيك في العطر…"></textarea>'+
    '<button class="btn" id="rvgo">'+(document.documentElement.lang==='en'?'Send review':'إرسال التقييم')+'</button><div class="rvmsg" id="rvmsg"></div></div>';
  m.appendChild(w);
  var rt=0;
  w.querySelector('#rvst').addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
    rt=+b.dataset.n;
    [].forEach.call(w.querySelectorAll('#rvst button'),function(x,k){x.className=k<rt?'on':''});
  });
  w.querySelector('#rvgo').addEventListener('click',function(){
    var msg=w.querySelector('#rvmsg'),go=w.querySelector('#rvgo');
    if(!rt){msg.textContent='اختر عدد النجوم الأول';msg.className='rvmsg err';return}
    var slug=slugOf(i);
    if(!slug){msg.textContent='حصلت مشكلة، جرّب تاني';msg.className='rvmsg err';return}
    go.disabled=true;
    fetch(API+'/api/products/'+encodeURIComponent(slug)+'/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rating:rt,body:w.querySelector('#rvtx').value.trim()})})
      .then(function(r){
        go.disabled=false;
        if(!r.ok){msg.textContent='حصلت مشكلة، جرّب تاني';msg.className='rvmsg err';return}
        msg.textContent='شكرًا! سيظهر تقييمك بعد المراجعة ✦';msg.className='rvmsg ok';
        w.querySelector('#rvtx').value='';rt=0;
        [].forEach.call(w.querySelectorAll('#rvst button'),function(x){x.className=''});
      })
      .catch(function(){go.disabled=false;msg.textContent='حصلت مشكلة، جرّب تاني';msg.className='rvmsg err'});
  });
  nmP.then(function(){
    var slug=slugOf(i),box=w.querySelector('#rvs');if(!slug||!box)return;
    fetch(API+'/api/products/'+encodeURIComponent(slug)+'/reviews')
      .then(function(r){return r.json()})
      .then(function(d){
        var rs=d.reviews||[];
        if(!rs.length){box.innerHTML='<div class="rve">لا توجد تقييمات بعد، كن أول من يقيّم</div>';return}
        var avg=rs.reduce(function(a,r){return a+(+r.rating||0)},0)/rs.length;
        var h='<div class="rva"><span class="st">'+stars(avg)+'</span> <b>'+avg.toFixed(1)+'</b> <small>('+rs.length+' تقييم)</small></div>';
        h+=rs.slice(0,6).map(function(r){
          var dt='';try{dt=new Date(r.created_at).toLocaleDateString(LANG==='en'?'en-GB':'ar-EG')}catch(e){}
          return '<div class="rvi"><span class="rvt">'+stars(+r.rating||0)+'</span>'+esc(r.body||'')+'<small>'+dt+'</small></div>';
        }).join('');
        box.innerHTML=h;
        try{if(LANG==='en'&&typeof tr==='function')tr(box)}catch(e){}
      })
      .catch(function(){});
  });
}

/* add_to_cart */
var _addC9=window.addC;
if(typeof _addC9==='function'){
  window.addC=function(i,s,t,q){
    try{track('add_to_cart',slugOf(i),{size_ml:s,tier:t?'lux':'clear',qty:q||1})}catch(e){}
    return _addC9(i,s,t,q);
  };
}

/* search (debounced, once per query) */
try{
  var _lastQ='',_qT=null;
  Q_.addEventListener('input',function(){
    clearTimeout(_qT);
    _qT=setTimeout(function(){
      var q=Q_.value.trim();
      if(q.length>=3&&q!==_lastQ){_lastQ=q;track('search',null,{q:q})}
    },900);
  });
}catch(e){}

/* cart_abandon (unless the order was sent to WhatsApp this visit) */
var _ordSent=false,_abSent=false;
document.addEventListener('click',function(e){
  var t=e.target,id=(t&&t.id)||'';
  if(id==='rsend'||id==='omwa')_ordSent=true;
},true);
window.addEventListener('pagehide',function(){
  try{
    if(_abSent||_ordSent||!C||!C.length)return;
    _abSent=true;
    track('cart_abandon',null,{items:C.reduce(function(a,l){return a+(+l.q||1)},0)});
  }catch(e){}
});

/* i18n */
try{
  if(typeof DICT!=='undefined'){
    DICT['تقييمات العملاء']='Customer reviews';
    DICT['اكتب تقييمك']='Write your review';
    DICT['إرسال التقييم']='Send review';
    DICT['اختر عدد النجوم الأول']='Pick a star rating first';
    DICT['شكرًا! سيظهر تقييمك بعد المراجعة ✦']='Thanks! Your review appears after moderation ✦';
    DICT['لا توجد تقييمات بعد، كن أول من يقيّم']='No reviews yet — be the first to review';
    DICT['حصلت مشكلة، جرّب تاني']='Something went wrong, try again';
    DICT['تقييم']='reviews';
  }
}catch(e){}
})();

/* ===== on-site checkout bound to orders API (flag-gated, WhatsApp stays primary) ===== */
(function(){
var API='https://fareed-store-api.engsalaheldinahmed.workers.dev';
var ORD_ON=false, NM2=null;
fetch(API+'/api/store/payment-info').then(function(r){return r.json()}).then(function(d){ORD_ON=!!(d&&d.enabled)}).catch(function(){});
fetch(API+'/api/catalog').then(function(r){return r.json()}).then(function(d){NM2={};(d.products||[]).forEach(function(p){NM2[p.name_ar]=p.slug})}).catch(function(){});

function siteOk(){
  if(!ORD_ON||!NM2||!C.length)return false;
  for(var k=0;k<C.length;k++){
    if((C[k].h|0)>0)return false;                       /* shaped bottles: price confirmed on WhatsApp */
    if(String(D[C[k].i].p[C[k].s][C[k].t]).indexOf('\u2013')>0)return false;  /* range prices confirm manually */
    if(!NM2[D[C[k].i].n])return false;
  }
  return true;
}
function siteAddr(){
  var a=FM.fs+'\u060c '+FM.fbu;
  if(FM.ffl)a+='\u060c \u0627\u0644\u062f\u0648\u0631 '+FM.ffl;
  if(FM.fap)a+='\u060c \u0634\u0642\u0629 '+FM.fap;
  if(FM.fl)a+='\u060c '+FM.fl;
  return a;
}
function siteOrder(){
  var btn=document.getElementById('rsite');if(btn){btn.disabled=true;btn.textContent='\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u0623\u0643\u064a\u062f\u2026'}
  var items=C.map(function(l){return {slug:NM2[D[l.i].n],size_ml:+SZL[l.s],tier:l.t?'lux':'reg',qty:l.q}});
  fetch(API+'/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    items:items,payment_method:'cod',name:FM.fn,phone:wnum(),governorate:FM.fg,city:FM.fc,address:siteAddr(),notes:FM.fo||'',coupon_code:CP?CP.code:undefined
  })}).then(function(r){return r.json().then(function(d){return {st:r.status,d:d}})}).then(function(res){
    var st=res.st,d=res.d;
    if(st===403||d.error==='orders_disabled'){
      ORD_ON=false;if(btn)btn.remove();
      toast2('\u0627\u0644\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u062a\u0642\u0641\u0644 \u0645\u0624\u0642\u062a\u064b\u0627 \u2014 \u0643\u0645\u0651\u0644 \u0639\u0644\u0649 \u0648\u0627\u062a\u0633\u0627\u0628');
      return;
    }
    if(!d.ok){
      if(btn){btn.disabled=false;btn.textContent='\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639'}
      var m=document.getElementById('rsiteerr');
      if(m){m.style.display='block';m.textContent=d.error==='bad_item'?'\u0641\u064a \u0635\u0646\u0641 \u0645\u0634 \u0645\u062a\u0627\u062d \u0644\u0644\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639 \u2014 \u0643\u0645\u0651\u0644 \u0639\u0644\u0649 \u0648\u0627\u062a\u0633\u0627\u0628':'\u062d\u0635\u0644\u062a \u0645\u0634\u0643\u0644\u0629\u060c \u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a \u0623\u0648 \u0643\u0645\u0651\u0644 \u0639\u0644\u0649 \u0648\u0627\u062a\u0633\u0627\u0628'}
      return;
    }
    C=[];sv();CP=null;try{localStorage.removeItem('fp_cp')}catch(e){}
    var B=document.getElementById('ckb');
    var h='<h3><span>\u062a\u0645 \u0627\u0633\u062a\u0644\u0627\u0645 \u0637\u0644\u0628\u0643</span><button id="kx" aria-label="\u0625\u063a\u0644\u0627\u0642">\u2715</button></h3>';
    h+='<div class="rev" style="text-align:center;padding:18px 6px"><div style="font-size:42px;line-height:1">\u2713</div>';
    h+='<div class="rt2" style="margin-top:8px">\u0637\u0644\u0628\u0643 \u0627\u062a\u0633\u062c\u0644 \u0631\u0642\u0645 <bdi class="n"><b>'+esc(d.order_no)+'</b></bdi></div>';
    h+='<div class="rw" style="margin-top:12px"><span>\u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a</span><span>'+d.total_egp+' \u062c.\u0645</span></div>';
    if(d.delivery_egp===null)h+='<div class="rw"><span>\u0627\u0644\u0634\u062d\u0646</span><span>\u0647\u064a\u062a\u0623\u0643\u062f \u0645\u0639 \u0627\u0644\u062a\u0648\u0627\u0635\u0644</span></div>';
    if(d.loyalty_applied&&d.loyalty_egp>0)h+='<div class="rw cpa"><span>\u062e\u0635\u0645 \u0648\u0641\u0627\u0621 \u0627\u062a\u0637\u0628\u0642</span><span>\u2212 '+d.loyalty_egp+' \u062c.\u0645</span></div>';
    h+='<div class="rt2" style="margin-top:10px">\u0647\u0646\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0627\u0643 \u0639\u0644\u0649 <bdi class="n">'+esc(wnum())+'</bdi> \u0644\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u0637\u0644\u0628 \u0642\u0628\u0644 \u0627\u0644\u0634\u062d\u0646. \u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645.</div></div>';
    h+='<div class="acts"><button class="btn" id="rdone">\u062a\u0645\u0627\u0645</button></div>';
    B.innerHTML=h;
    document.getElementById('kx').onclick=closeCk;
    document.getElementById('rdone').onclick=closeCk;
  }).catch(function(){
    var btn2=document.getElementById('rsite');if(btn2){btn2.disabled=false;btn2.textContent='\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639'}
    var m=document.getElementById('rsiteerr');if(m){m.style.display='block';m.textContent='\u062d\u0635\u0644\u062a \u0645\u0634\u0643\u0644\u0629\u060c \u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a \u0623\u0648 \u0643\u0645\u0651\u0644 \u0639\u0644\u0649 \u0648\u0627\u062a\u0633\u0627\u0628'}
  });
}
var _showRev10=window.showRev;
if(typeof _showRev10==='function'){
  window.showRev=function(){
    _showRev10();
    try{
      if(!siteOk())return;
      var acts=document.querySelector('#ckb .acts');if(!acts)return;
      var b=document.createElement('button');b.className='btn';b.id='rsite';b.type='button';
      b.textContent='\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639';
      var e=document.createElement('div');e.className='er';e.id='rsiteerr';e.style.display='none';
      acts.parentNode.insertBefore(e,acts.nextSibling);
      acts.appendChild(b);
      b.onclick=siteOrder;
      var nb=document.querySelector('#ckb .nb');
      if(nb)nb.insertAdjacentHTML('beforebegin','<div class="nb" id="rsitenb">\u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645 \u0644\u0644\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639\u060c \u0648\u0648\u0627\u062a\u0633\u0627\u0628 \u0632\u064a \u0645\u0627 \u0647\u0648 \u0645\u062a\u0627\u062d.</div>');
    }catch(e){}
  };
}
try{
  if(typeof DICT!=='undefined'){
    DICT['\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639']='Place order on the site';
    DICT['\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u0623\u0643\u064a\u062f\u2026']='Confirming\u2026';
    DICT['\u062a\u0645 \u0627\u0633\u062a\u0644\u0627\u0645 \u0637\u0644\u0628\u0643']='Order received';
    DICT['العطر ليس مجرد رائحة... إنه حضور.']='A fragrance is not just a scent... it is a presence.';
    DICT['الأكثر طلبًا']='Bestsellers';
    DICT['الأكثر زيارة وطلبًا من العملاء']='Most viewed and ordered by customers';
    DICT['بيت عطور من الزقازيق: عطور مركزة 30% بتثبت، زجاج محفور عليه اسم فريد، وتوصيل لكل المحافظات.']='A fragrance house from Zagazig: long-lasting 30% concentrated perfumes, bottles engraved with the Fareed name, and delivery to every governorate.';
    try{DICT['الشحن مجاني لأي طلب فيه '+FREE_SHIP+' زجاجات أو أكتر · توصيل لكل المحافظات في خلال 3 أيام عمل']='Free shipping on any order of '+FREE_SHIP+' bottles or more · Delivery to all governorates within 3 business days'}catch(e){}
  }
}catch(e){}
})();
