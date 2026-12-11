/* ---- from index.html line 2578 ---- */
(function(){try{var d=document;
d.addEventListener('change',function(e){if(e.target&&e.target.id==='fgift'){var n=d.getElementById('fgn');if(n){n.hidden=!e.target.checked;if(e.target.checked)n.focus()}}});
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#fclr');if(!b)return;try{localStorage.removeItem('fp_ship')}catch(x){}
 ['fn','fp','fb','fg','fc','fs','fbu','ffl','fap','fl','fo','fgn'].forEach(function(id){var el=d.getElementById(id);if(el)el.value=''});var g=d.getElementById('fgift');if(g)g.checked=false;var n=d.getElementById('fgn');if(n)n.hidden=true;b.textContent='اتمسحت'})}catch(e){}})();
