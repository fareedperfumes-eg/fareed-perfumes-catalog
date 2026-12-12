(function(){
var AR=/[\u0600-\u06FF\u0750-\u077F]/;var found={};
/* product names are data, not UI copy: a string made only of known oil names (+ punctuation) is allowed */
function productOnly(t){
  var s=String(t||'');if(!AR.test(s))return true;
  try{var L=(window.UD&&window.UD.TOILS)||[];for(var i=0;i<L.length;i++){var n=L[i][0];if(n&&s.indexOf(n)>=0){s=s.split(n).join(' ')}}
  }catch(e){}
  s=s.replace(/[\s\u00b7\u2013\u2014\u00d7,.:;\-\/()\[\]0-9\u0660-\u0669]/g,'');
  return !AR.test(s);
}
function scan(tag){
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null);var n;
  while(n=w.nextNode()){var p=n.parentNode;if(!p)continue;var nm=p.nodeName;if(nm==='SCRIPT'||nm==='STYLE'||nm==='NOSCRIPT'||nm==='TEMPLATE')continue;
    if(p.closest&&p.closest('noscript,[data-ar-ok]'))continue;
    var t=n.nodeValue;if(AR.test(t)&&t.trim()!=='ع'&&!productOnly(t)){var cs=getComputedStyle(p);var hid=false;for(var e=p;e&&e.nodeType===1;e=e.parentNode){var c=getComputedStyle(e);if(c.display==='none'||e.hidden){hid=true;break}}
      if(!hid)found[tag+'|text|'+t.trim().slice(0,80)]=1}}
  document.querySelectorAll('[placeholder],[aria-label],[title],[alt],option,input[type=button],input[type=submit]').forEach(function(e){if(e.closest&&e.closest('[data-ar-ok]'))return;
    ['placeholder','aria-label','title','alt'].forEach(function(a){var v=e.getAttribute&&e.getAttribute(a);if(v&&AR.test(v)&&!productOnly(v))found[tag+'|'+a+'|'+v.slice(0,80)]=1})})
}
function force(){document.querySelectorAll('#uwlist *,#uwcard *').forEach(function(e){if(e.closest&&e.closest('[data-ar-ok]'))return;if(e.children.length===0&&AR.test(e.textContent)&&!productOnly(e.textContent))found['force|oil|'+e.textContent.trim().slice(0,60)]=1})}
function step(f,tag,wait){try{f()}catch(e){found[tag+'|err|'+e.message]=1}return new Promise(function(r){setTimeout(function(){try{scan(tag);force()}catch(e){}r()},wait||700)})}
setTimeout(function(){
 step(function(){},'home',500)
 .then(function(){return step(function(){document.querySelectorAll('.chips button,.sctabs button').forEach(function(b){})},'tabs',200)})
 .then(function(){return step(function(){openM(0)},'modal0',800)})
 .then(function(){return step(function(){var b=document.querySelectorAll('#omf button');for(var i=0;i<b.length;i++){b[i].click();}},'modalfmt',600)})
 .then(function(){return step(function(){closeM();openM(96)},'modal96',800)})
 .then(function(){return step(function(){closeM();openM(50)},'modal50',800)})
 .then(function(){return step(function(){closeM();var c=document.getElementById('cb');if(c)c.click()},'cart',800)})
 .then(function(){return step(function(){closeM();var o=document.querySelector('#uwlist .owi,#uwlist button,#uwlist div');if(o)o.click();var t=document.querySelector('#uwtypes .uchip');if(t)t.click()},'wiz1',900)})
 .then(function(){return step(function(){var z=document.querySelectorAll('#uwsizes .uchip');if(z[0])z[0].click();document.querySelectorAll('#uwtypes .uchip').forEach(function(c,i){if(i==3||i==4)c.click()})},'wiz2',900)})
 .then(function(){return step(function(){document.querySelectorAll('#uwtypes .uchip').forEach(function(c){c.click();document.querySelectorAll('#uwsizes .uchip').forEach(function(z){z.click()})})},'wiz3',900)})
 .then(function(){return step(function(){var b=document.getElementById('uwadd');if(b)b.click()},'wizadd',900)})
 .then(function(){return step(function(){if(typeof openCk==='function')openCk()},'checkout',1200)})
 .then(function(){return step(function(){if(typeof openFq==='function')openFq()},'faq',800)})
 .then(function(){return step(function(){var q=document.getElementById('qb')||document.querySelector('[data-quiz],#quizb');if(q)q.click();if(typeof openQz==='function')openQz()},'quiz',800)})
 .then(function(){return step(function(){var q=document.getElementById('q');if(q){q.value='xyz';q.dispatchEvent(new Event('input',{bubbles:true}))}},'search',800)})
 .then(function(){
   var pre=document.createElement('pre');pre.id='en-audit';pre.textContent=JSON.stringify(Object.keys(found));document.body.appendChild(pre);
 })
},3500);
})();
