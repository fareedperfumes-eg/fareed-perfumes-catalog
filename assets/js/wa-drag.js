/* v8.1g: draggable floating WhatsApp. Default stays bottom-right; the spot the user drops it in is remembered. */
(function(){try{
  var a=document.getElementById('wfab'); if(!a)return;
  var KEY='fp_wa_pos', moved=false, dragged=false, sx=0, sy=0, ox=0, oy=0, id=null;
  function clamp(n,lo,hi){return Math.max(lo,Math.min(hi,n));}
  function place(x,y){
    var w=a.offsetWidth||46,h=a.offsetHeight||46;
    x=clamp(x,6,innerWidth-w-6); y=clamp(y,6,innerHeight-h-6);
    a.classList.add('moved'); a.style.left=x+'px'; a.style.top=y+'px';
    return {x:x,y:y};
  }
  try{var s=JSON.parse(localStorage.getItem(KEY)||'null');
    if(s&&typeof s.x==='number'&&typeof s.y==='number'){moved=true;place(s.x,s.y);}
  }catch(e){}
  a.addEventListener('pointerdown',function(e){
    if(e.button&&e.button!==0)return;
    var r=a.getBoundingClientRect(); sx=e.clientX; sy=e.clientY; ox=r.left; oy=r.top; dragged=false; id=e.pointerId;
    try{a.setPointerCapture(id);}catch(_){}
    a.classList.add('dragging');
  });
  a.addEventListener('pointermove',function(e){
    if(!a.classList.contains('dragging'))return;
    var dx=e.clientX-sx, dy=e.clientY-sy;
    if(!dragged&&Math.abs(dx)+Math.abs(dy)>6){dragged=true;}
    if(dragged){ e.preventDefault(); place(ox+dx,oy+dy); }
  });
  function end(e){
    if(!a.classList.contains('dragging'))return;
    a.classList.remove('dragging');
    try{a.releasePointerCapture(id);}catch(_){}
    if(dragged){
      var r=a.getBoundingClientRect();
      moved=true;
      try{localStorage.setItem(KEY,JSON.stringify({x:Math.round(r.left),y:Math.round(r.top)}));}catch(_){}
      a.dataset.dragged='1';
      setTimeout(function(){delete a.dataset.dragged;},400);
    }
  }
  a.addEventListener('pointerup',end); a.addEventListener('pointercancel',end);
  a.addEventListener('click',function(e){
    if(dragged||a.dataset.dragged){e.preventDefault();e.stopPropagation();dragged=false;return;}
  },true);
  addEventListener('resize',function(){
    if(!a.classList.contains('moved'))return;
    var r=a.getBoundingClientRect(); place(r.left,r.top);
  });
}catch(e){}})();
