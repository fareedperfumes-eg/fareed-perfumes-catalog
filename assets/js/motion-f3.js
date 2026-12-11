/* ---- from index.html line 2480 ---- */
(function(){try{
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
var d=document,$=function(s){return d.querySelector(s)};
/* preloader: gold line draws under the wordmark */
var it=$('#intro');if(it&&!$('#intro .iln')){var ln=d.createElement('div');ln.className='iln';var in2=$('#intro .in2');if(in2)in2.after(ln)}
if(RM)return;
/* fly-to-cart: when the cart count rises, fly the tapped product image (or a gold dot) to the cart icon */
var last=null;
d.addEventListener('pointerdown',function(e){last={t:e.target,x:e.clientX,y:e.clientY,ts:Date.now()}},true);
var ncn=$('#ncn'),cart=$('#ncart'),prev=0;
function cnt(){return parseInt((ncn&&ncn.textContent)||'0',10)||0}
prev=cnt();
function fly(){
  if(!cart||!last||Date.now()-last.ts>1500)return;
  var host=last.t.closest&&last.t.closest('.card,.mbox,#mdb,.sheet,.oherocard,#ot1,#ot2');
  var im=host&&host.querySelector('img');var src=im&&im.currentSrc||'';
  var a=d.createElement('div');a.className='fly';if(src)a.style.backgroundImage='url("'+src+'")';
  var s=42,x0=last.x-s/2,y0=last.y-s/2;a.style.cssText+=';width:'+s+'px;height:'+s+'px;left:0;top:0';
  d.body.appendChild(a);
  var r=cart.getBoundingClientRect(),x1=r.left+r.width/2-s/2,y1=r.top+r.height/2-s/2;
  if(!a.animate){a.remove();return}
  var an=a.animate([{transform:'translate('+x0+'px,'+y0+'px) scale(1)',opacity:1},{transform:'translate('+((x0+x1)/2)+'px,'+(Math.min(y0,y1)-60)+'px) scale(.8)',opacity:1,offset:.5},{transform:'translate('+x1+'px,'+y1+'px) scale(.25)',opacity:.2}],{duration:750,easing:'cubic-bezier(.22,1,.36,1)'});
  an.onfinish=function(){a.remove();cart.classList.remove('pulse');void cart.offsetWidth;cart.classList.add('pulse');ncn.classList.remove('pop');void ncn.offsetWidth;ncn.classList.add('pop')};
}
if(ncn)new MutationObserver(function(){var c=cnt();if(c>prev)fly();prev=c}).observe(ncn,{childList:true,characterData:true,subtree:true,attributes:true});
/* hero parallax: background drifts slower than the page, only while the hero is on screen */
var hb=$('#hbg'),hero=$('#home'),tick=false;
if(hb&&hero)addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;var y=scrollY;if(y<hero.offsetHeight*1.2)hb.style.transform='translate3d(0,'+(y*.18).toFixed(1)+'px,0)'})},{passive:true});
if(!fine)return;
/* card tilt */
var list=$('#list');
if(list){var cur=null;
 list.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.card');if(!c)return;var r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;c.classList.add('tilt');c.style.transform='perspective(800px) rotateX('+(-py*6).toFixed(2)+'deg) rotateY('+(px*6).toFixed(2)+'deg) translateZ(0)';cur=c});
 list.addEventListener('pointerout',function(e){var c=e.target.closest&&e.target.closest('.card');if(c&&!c.contains(e.relatedTarget)){c.classList.remove('tilt');c.style.transform=''}})}
/* magnetic buttons (hero + CTA only) */
[].forEach.call(d.querySelectorAll('.hbtn'),function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.15).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.25).toFixed(1)+'px)'});b.addEventListener('pointerleave',function(){b.style.transform=''})});
}catch(e){}})();
