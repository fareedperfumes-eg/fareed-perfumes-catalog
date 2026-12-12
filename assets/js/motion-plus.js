/* v8.2 motion: card tilt, stagger, price counter, heading entrance. Respects reduced motion. */
(function(){try{
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOVER=window.matchMedia&&matchMedia('(hover:hover)').matches;
  if(RM)return;

  /* heading entrance */
  function headings(){
    var hs=document.querySelectorAll('main h2:not(.rin),.hsec>h2:not(.rin)');
    if(!('IntersectionObserver' in window)){[].forEach.call(hs,function(h){h.classList.add('rin')});return;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('rin');io.unobserve(e.target);}})},{threshold:.2});
    [].forEach.call(hs,function(h){io.observe(h)});
  }

  /* stagger inside grids */
  function stagger(){
    [].forEach.call(document.querySelectorAll('.list,.p3dg,.p3rv'),function(g){
      [].forEach.call(g.children,function(c,i){
        if(c.classList.contains('card')||c.classList.contains('rv')){
          if(!c.style.transitionDelay)c.style.transitionDelay=Math.min(i%4,3)*70+'ms';
        }
      });
    });
  }

  /* price count-up: always lands on the exact price, even if rAF is throttled */
  function counter(el){
    var target=parseInt((el.textContent||'').replace(/[^\d]/g,''),10);
    if(!target||target>200000)return;
    if(el.dataset.fcount)return;
    el.dataset.fcount='1';
    var t0=Date.now(),dur=420;
    var iv=setInterval(function(){
      var p=Math.min(1,(Date.now()-t0)/dur);
      el.textContent=String(Math.round(target*(1-Math.pow(1-p,3))));
      if(p>=1){clearInterval(iv);el.textContent=String(target);}
    },30);
    setTimeout(function(){clearInterval(iv);el.textContent=String(target);},dur+300);
  }
  function prices(){
    var ps=document.querySelectorAll('.pfrom b,.pr b,.pp2 b');
    if(!('IntersectionObserver' in window))return;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){counter(e.target);io.unobserve(e.target);}})},{threshold:.6});
    [].forEach.call(ps,function(p){io.observe(p)});
    setTimeout(function(){[].forEach.call(ps,function(p){if(p.dataset.fcount&&/^\d+$/.test(p.textContent||''))return;});},0);
  }

  /* 3D tilt on cards (desktop pointers only) */
  function tilt(){
    if(!HOVER||matchMedia('(pointer:coarse)').matches)return;
    var raf=null;
    function onMove(e){
      var c=e.currentTarget,r=c.getBoundingClientRect();
      var px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
      if(raf)cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){
        c.style.transform='perspective(900px) rotateX('+(-py*5).toFixed(2)+'deg) rotateY('+(px*6).toFixed(2)+'deg) translateY(-6px)';
      });
    }
    function onOut(e){var c=e.currentTarget;if(raf)cancelAnimationFrame(raf);c.style.transform='';}
    function bind(){
      [].forEach.call(document.querySelectorAll('.card:not([data-tilt])'),function(c){
        c.setAttribute('data-tilt','1');
        c.addEventListener('pointermove',onMove,{passive:true});
        c.addEventListener('pointerleave',onOut);
      });
    }
    bind();
    setTimeout(bind,1500);
  }

  function go(){try{headings();stagger();prices();tilt();}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
  setTimeout(go,1800);
}catch(e){}})();

/* v8.3d: keep the consent bar in the page flow at the top so it never covers a card */
(function(){try{
  var tries=0,iv=setInterval(function(){
    var b=document.getElementById('f3cb'),mn=document.querySelector('main');
    if(b&&mn){ if(b.parentElement!==mn){ mn.insertBefore(b,mn.firstChild); } clearInterval(iv); }
    if(++tries>40)clearInterval(iv);
  },400);
}catch(e){}})();
