/* ---- from index.html line 1388 ---- */
(function(){
var ov=document.getElementById('ownov'),fr=document.getElementById('ownfr'),ob=document.getElementById('ownbtn');
var ftr=document.querySelector('footer');if(ftr)ftr.appendChild(ob);
var CALC='calc/?v=20261212-calc-code-every-open';
document.getElementById('ownbtn').onclick=function(){if(!fr.getAttribute('src')||fr.getAttribute('src')==='about:blank')fr.src=CALC;ov.classList.add('on')};
document.getElementById('ownx').onclick=function(){ov.classList.remove('on');fr.src='about:blank';fr.removeAttribute('src')};
var lk=document.getElementById('ownlk');
if(lk){var lbl=isEn()?'Owner code':'اكتب الكود من جديد';lk.setAttribute('aria-label',lbl);lk.title=lbl;}
if(lk)lk.onclick=function(){try{localStorage.removeItem('fc_unlock');localStorage.removeItem('fc_owner');localStorage.removeItem('fc_owner_until');localStorage.removeItem('fcw3');localStorage.removeItem('fc_feedtok')}catch(e){}
  fr.src=CALC+'&r='+Date.now();};
 [].forEach.call(document.querySelectorAll('#sctabs button'),function(b){b.onclick=function(){
  [].forEach.call(document.querySelectorAll('#sctabs button'),function(x){x.classList.remove('on')});b.classList.add('on');
  [].forEach.call(document.querySelectorAll('.scpane'),function(p){p.classList.remove('on')});
  document.getElementById(b.dataset.p).classList.add('on')}});
 var sd=document.getElementById('sdwn');
 function sdUpd(){var y=window.scrollY||window.pageYOffset||0,h=document.body.scrollHeight-window.innerHeight;
  var up=(h-y)<=700;
  sd.style.display=y>500?'flex':'none';
  sd.textContent=up?'\u2191':'\u2193';
  var lbl=up?(isEn()?'Back to top':'ارجع لأول الصفحة'):(isEn()?'Jump to the bottom of the page':'انزل لآخر الصفحة');
  sd.setAttribute('aria-label',lbl);sd.title=lbl;
  sd.classList.toggle('up',up)}
 sd.onclick=function(){if(sd.classList.contains('up')){window.scrollTo({top:0,behavior:'smooth'})}else{window.scrollTo({top:Math.max(document.documentElement.scrollHeight,document.body.scrollHeight),behavior:'smooth'})}};
 window.addEventListener('scroll',sdUpd,{passive:true});window.addEventListener('resize',sdUpd);sdUpd();
function isEn(){try{return (typeof LANG!=='undefined'&&LANG=='en')||localStorage.getItem('fp_lang')==='en'||new URLSearchParams(location.search).get('lang')==='en'}catch(e){return false}}
function keysOf(it){var ks=[nz(it.n)];if(it.o)ks.push(nz(it.o));return ks}
function applyOos(){
 [].forEach.call(document.querySelectorAll('#list .card'),function(c){
  var nm=c.querySelector('.nm');if(!nm)return;var k=nz(nm.textContent),it=null;
  for(var i=0;i<D.length;i++)if(nz(D[i].n)==k){it=D[i];break}
  if(it&&it.oos){c.classList.add('oos');
   var ph=c.querySelector('.ph');
   if(ph&&!ph.querySelector('.oosb')){var b=document.createElement('span');b.className='oosb';b.textContent=isEn()?'Out of stock':'غير متاح';ph.appendChild(b)}
   ['.add','.go2','.mr'].forEach(function(s){var b=c.querySelector(s);if(b)b.disabled=true})}})}
var _upd=null;
function applyUpd(){
 if(!_upd||typeof D==='undefined'||!Array.isArray(D))return;
 var j=_upd,oos={};
 if(j.availability)Object.keys(j.availability).forEach(function(n){if(j.availability[n]===false)oos[nz(n)]=1});
 var byName={};
 (j.prices||[]).forEach(function(p){var k=nz(p.oil);byName[k]=byName[k]||{};var z=String(p.z==55?'50':p.z);if(['30','50','100'].indexOf(z)<0)return;
  if(p.t!='lux'&&p.t!='reg')return;byName[k][z]=byName[k][z]||{};byName[k][z][p.t=='lux'?'1':'0']=p.sell});
 D.forEach(function(it){var ks=keysOf(it),k=null;
  for(var q=0;q<ks.length;q++){if(oos[ks[q]]||byName[ks[q]]){k=ks[q];break}}
  if(!k)return;
  if(oos[k])it.oos=1;
  var m=byName[k];if(!m)return;
  ['30','50','100'].forEach(function(z){var o=m[z];if(!o||!it.p[z])return;
   ['0','1'].forEach(function(t){var v=o[t];if(v==null)return;var sv=String(v);
    if(!/^\d+(\.\d+)?$/.test(sv)||+sv<=0)return;
    var old=parseFloat(String(it.p[z][t]))||0;
    if(old>0&&Math.abs(+sv-old)>old*0.6)return;
    if(String(it.p[z][t])!=sv)it.p[z][t]=sv})})})}
var _render=window.render;
if(_render)window.render=function(){applyUpd();_render();applyOos()};
var _openM=window.openM;
if(_openM)window.openM=function(i){_openM(i);var it=D[i];if(it&&it.oos){
 ['omo','omadd'].forEach(function(id){var b=document.getElementById(id);if(b){b.disabled=true;b.style.opacity=.5}});
 var om=document.querySelector('#mdb .om');
 if(om&&!om.querySelector('.oosn')){var d=document.createElement('div');d.className='oosn';d.style.cssText='color:#ffb3a3;font-size:13px;margin:6px 0';d.textContent=isEn()?'Out of stock':'غير متاح مؤقتًا';om.insertBefore(d,om.firstChild)}}};
fetch('catalog-update.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){
 if(!j)return;
 _upd=j;
 applyUpd();
 try{render()}catch(e){}
 applyOos();
}).catch(function(){});
})();
