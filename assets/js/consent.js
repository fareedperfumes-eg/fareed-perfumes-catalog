/* ---- from index.html line 2607 ---- */
(function(){var K='fp_consent',v=null;try{v=localStorage.getItem(K)}catch(e){}
function load(){var s=document.createElement('script');s.src='assets/fp-analytics.js';s.defer=true;document.head.appendChild(s)}
var b=document.getElementById('f3cb');if(v==='1'){load();return}if(v==='0')return;
function fit(){if(b.hidden){document.body.classList.remove('f3cb-on');return}document.body.classList.add('f3cb-on');document.documentElement.style.setProperty('--f3cbh',(b.offsetHeight+10)+'px')}setTimeout(function(){b.hidden=false;fit()},2500);window.addEventListener('resize',fit);
function set(x){try{localStorage.setItem(K,x)}catch(e){}b.hidden=true;fit();if(x==='1')load()}
document.getElementById('f3cby').onclick=function(){set('1')};document.getElementById('f3cbn').onclick=function(){set('0')}})()

/* v8.3d: move the consent bar into the page flow at the top so it never covers content */
(function(){try{setTimeout(function(){
  var b=document.getElementById('f3cb'),m=document.querySelector('main');
  if(b&&m&&b.parentElement!==m){m.insertBefore(b,m.firstChild);}
},2600);}catch(e){}})();
