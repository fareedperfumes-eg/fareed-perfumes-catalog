/* ---- from index.html line 2551 ---- */
(function(){try{
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,d=document;
/* count-up: only real numbers; the perfume count comes from the catalog itself */
try{var np=d.getElementById('f3np');if(np&&typeof D!=='undefined'&&D.length){np.dataset.n=D.length;np.textContent=D.length}}catch(e){}
var st=d.getElementById('f3st');
if(st&&!RM&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.disconnect();[].forEach.call(st.querySelectorAll('[data-n]'),function(el){var to=+el.dataset.n,t0=performance.now(),du=1400;el.textContent='0';(function f(t){var p=Math.min(1,(t-t0)/du),v=Math.round(to*(1-Math.pow(1-p,3)));el.textContent=v;if(p<1)requestAnimationFrame(f)})(t0)})})},{threshold:.4});io.observe(st)}
/* lightbox for images inside the product sheet: tap to open, swipe down or tap to close */
var lb=d.createElement('div');lb.id='f3lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','عرض الصورة');lb.innerHTML='<button type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><img alt="">';d.body.appendChild(lb);
var li=lb.querySelector('img'),y0=null;
function close(){lb.classList.remove('on');li.style.transform='';li.style.opacity=''}
d.addEventListener('click',function(e){var zb=e.target.closest&&e.target.closest('.btpz');var im=zb?zb.parentNode.querySelector('img'):(e.target.closest&&e.target.closest('#mdb img'));if(!im)return;if(!zb){if(im.closest('.btpi'))return;if(im.getBoundingClientRect().width<120)return}li.src=im.currentSrc||im.src;li.alt=im.alt||'';lb.classList.add('on');lb.querySelector('button').focus()});
lb.addEventListener('click',close);
lb.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});
lb.addEventListener('touchmove',function(e){if(y0==null)return;var dy=e.touches[0].clientY-y0;if(dy>0){li.style.transform='translateY('+dy+'px)';li.style.opacity=String(Math.max(.3,1-dy/400))}},{passive:true});
lb.addEventListener('touchend',function(e){if(y0==null)return;var dy=(e.changedTouches[0].clientY-y0);y0=null;if(dy>90)close();else{li.style.transform='';li.style.opacity=''}});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&lb.classList.contains('on'))close()});
}catch(e){}})();
