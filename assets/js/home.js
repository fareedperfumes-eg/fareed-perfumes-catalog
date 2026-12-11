/* ---- from index.html line 1455 ---- */
/* home experience: nav, hero, home sections */
(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(i){return document.getElementById(i)}
/* hero background rotator */
var hb=$('hbg');
/* hero photos: the 8 in the markup only. A second rotator used to append copies of them and auto-flip,
   which left two slides marked "on" and made the arrows look dead. The slider script below is the only controller. */
/* gentle parallax on hero */
if(!RM){var h2=document.querySelector('.hero2'),raf=null;
addEventListener('scroll',function(){if(raf)return;raf=requestAnimationFrame(function(){raf=null;var y=scrollY;if(h2&&y<innerHeight)hb&&(hb.style.transform='translateY('+(y*.22)+'px)')})},{passive:true})}
/* hero CTAs */
var hd=$('hdisc');if(hd)hd.onclick=function(){var q=$('dq');if(q)q.click()};
/* nav: search + cart */
var ns=$('nsr');if(ns)ns.onclick=function(){var c=$('cat');if(c)c.scrollIntoView({behavior:RM?'auto':'smooth'});setTimeout(function(){var q=$('q');if(q)q.focus({preventScroll:true})},RM?0:450)};
var nc=$('ncart');if(nc)nc.onclick=function(){var b=$('cb');if(b)b.click()};
/* cart badge mirror */
var ncn=$('ncn'),cn=$('cn');
function mir(){if(!ncn||!cn)return;var n=+cn.textContent||0;ncn.textContent=n;ncn.className=n?'on':''}
if(cn){new MutationObserver(mir).observe(cn,{childList:true,characterData:true,subtree:true});mir()}
/* drawer */
var dr=$('ndraw');
function dset(o){if(!dr)return;dr.className=o?'open':'';dr.setAttribute('aria-hidden',o?'':'true');document.body.style.overflow=o?'hidden':''}
var bg=$('nburger');if(bg)bg.onclick=function(){dset(true)};
var nx=$('nx');if(nx)nx.onclick=function(){dset(false)};
var sc2=$('nscrim');if(sc2)sc2.onclick=function(){dset(false)};
if(dr)[].forEach.call(dr.querySelectorAll('.panel a'),function(a){a.onclick=function(){dset(false)}});
/* product mini card */
window.pcard=function pcard(i){var it=D[i];if(!it)return '';
return '<div class="pcard" data-i="'+i+'"><img loading="lazy" decoding="async" src="'+it.im+'" alt=""><div class="pn">'+it.n+'</div><div class="pp">'+(+it.p['30'][0]>0?'من '+it.p['30'][0]+' ج.م':'اسأل عن السعر')+'</div></div>'}
var pcard=window.pcard;
document.addEventListener('click',function(e){var c=e.target.closest?e.target.closest('.pcard'):null;if(c)openM(+c.getAttribute('data-i'))});
/* scent families */
function f3from(ids){var m=0;ids.forEach(function(i){var v=lo(D[i].p['30'][0]);if(v>0&&(!m||v<m))m=v});return m?'<span style="display:block;color:#E8D5A3;font-size:.92em">يبدأ من <bdi class="n">'+m+'</bdi> ج.م</span>':''}
var fam=$('famrow');
if(fam){
  var F=[['oud','عودي وشرقي'],['rose','زهري وحلو'],['fresh','منعش'],['amber','عنبري دافئ'],['green','أخضر']];
  fam.innerHTML=F.map(function(f){
    var ids=D.map(function(x,i){return x.f===f[0]?i:-1}).filter(function(i){return i>=0});
    if(!ids.length)return '';
    return '<button class="fcard" data-f="'+f[0]+'" type="button"><img loading="lazy" decoding="async" src="'+D[ids[0]].im+'" alt=""><span class="fov"></span><span class="ft">'+f[1]+'</span><span class="fc"><bdi class="n">'+ids.length+'</bdi> عطر'+f3from(ids)+'</span></button>'
  }).join('');
  fam.onclick=function(e){var b=e.target.closest?e.target.closest('.fcard'):null;if(!b)return;
    var s=$('fa2');if(s){s.value=b.getAttribute('data-f');s.dispatchEvent(new Event('change',{bubbles:true}))}
    var c=$('cat');if(c)c.scrollIntoView({behavior:RM?'auto':'smooth'})}
}
/* gender cards */
var gr=$('genrow');
if(gr){
  var G=[['m','عطور رجالية',1],['w','عطور نسائية',2],['u','عطور مشتركة',3]];
  gr.innerHTML=G.map(function(g){
    var ids=D.map(function(x,i){return x.g===g[0]?i:-1}).filter(function(i){return i>=0});
    if(!ids.length)return '';
    return '<button class="fcard" data-g="'+g[2]+'" type="button"><img loading="lazy" decoding="async" src="'+D[ids[0]].im+'" alt=""><span class="fov"></span><span class="ft">'+g[1]+'</span><span class="fc"><bdi class="n">'+ids.length+'</bdi> عطر'+f3from(ids)+'</span></button>'
  }).join('');
  gr.onclick=function(e){var b=e.target.closest?e.target.closest('.fcard'):null;if(!b)return;
    var ch=$('ch');if(ch&&ch.children[+b.getAttribute('data-g')])ch.children[+b.getAttribute('data-g')].click();
    var c=$('cat');if(c)c.scrollIntoView({behavior:RM?'auto':'smooth'})}
}
/* picked for you: only after a real quiz result */
var fy=$('foryou');
if(fy){
  var picks=null,sub='';
  try{var q=JSON.parse(localStorage.getItem('fp_qz')||'null');if(q&&q.length&&q.every(function(i){return D[i]})){picks=q.slice(0,4);sub='بناءً على نتيجة اختبارك ✦'}}catch(e){}
  if(picks){fy.hidden=false;$('fysub').textContent=sub;$('fyrow').innerHTML=picks.map(pcard).join('')}
}
/* FAQ accordion from the real answers */
var fl=$('faql');
if(fl&&typeof FAQ!=='undefined'){
  fl.innerHTML=FAQ.split('<p>').filter(function(x){return x.indexOf('<b>')===0}).map(function(x){
    x=x.replace(/<\/p>\s*$/,'');var q=x.replace(/^<b>/,'').split('</b>');return '<details class="dq"><summary>'+q[0]+'</summary><div class="da">'+(q[1]||'')+'</div></details>'
  }).join('')
}
/* final CTA whatsapp */
var cw=$('ctawa');if(cw)cw.href=wa('أهلاً فريد للعطور، أود الاستفسار عن العطور');
if(typeof LANG!=='undefined'&&LANG==='en'&&typeof tr==='function')tr(document.body);
/* reveal on scroll */
if(!RM&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -40px 0px'});
  [].forEach.call(document.querySelectorAll('.hsec'),function(x){io.observe(x)});
}else{[].forEach.call(document.querySelectorAll('.hsec'),function(x){x.classList.add('in')})}
})();
