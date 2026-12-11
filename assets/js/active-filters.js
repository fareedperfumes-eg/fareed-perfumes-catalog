/* ---- from index.html line 2613 ---- */
(function(){var A=document.getElementById("afc");if(!A)return;var ids=["so","se","pr","fa2","fvs"],q=document.getElementById("q");
function T(x){return window.tr?tr(x):x}
function draw(){A.innerHTML="";ids.forEach(function(i){var e=document.getElementById(i);if(!e||!e.value||(i=="so"&&e.value=="d"))return;add(e.options[e.selectedIndex].text,function(){e.value=i=="so"?"d":"";e.dispatchEvent(new Event("change",{bubbles:true}))})});
if(q&&q.value.trim())add("\u201c"+q.value.trim()+"\u201d",function(){q.value="";q.dispatchEvent(new Event("input",{bubbles:true}))})}
function add(t,f){var b=document.createElement("button");b.type="button";b.textContent=t+" \u2715";b.setAttribute("aria-label",T("حذف الفلتر")+": "+t);b.onclick=function(){f();draw()};A.appendChild(b)}
ids.forEach(function(i){var e=document.getElementById(i);if(e)e.addEventListener("change",function(){setTimeout(draw,0)})});
if(q)q.addEventListener("input",function(){setTimeout(draw,0)});
var c=document.getElementById("clr");if(c)c.addEventListener("click",function(){setTimeout(draw,0)});draw()})();
