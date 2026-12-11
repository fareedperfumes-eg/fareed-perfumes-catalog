/* ---- from index.html line 19 ---- */
try{document.documentElement.setAttribute('data-theme',localStorage.getItem('fp_theme')||'dark')}catch(e){}
/* ---- from index.html line 20 ---- */
/* store-wide percent steps set by the owner in the admin (integers, hundredths of a percent). Same arithmetic as worker/src/pricing.js: x(1+p/100), rounded UP to 5, floor 5, zero stays zero. No steps = no change. */
(function(){var S=[],R=0;function nm(a){var o=[];(Array.isArray(a)?a:[]).forEach(function(x){if(Number.isInteger(x))o.push({c:'all',p:x});else if(x&&Number.isInteger(x.p)&&typeof x.c==='string')o.push({c:x.c,p:x.p})});return o}
try{var c=JSON.parse(localStorage.getItem('fp_padj')||'{}');if(Array.isArray(c.steps)){S=nm(c.steps);R=+c.rev||0}}catch(e){}
function ap(n,c,up){n=+n;if(!(n>0))return n;for(var i=0;i<S.length;i++){var s=S[i];if((s.c==='all'||s.c===c)&&(!up||s.p>=0))n=Math.max(5,Math.ceil(n*(10000+s.p)/50000)*5)}return n}
window.PADJ=function(n,c){return ap(n,c||'bottles',0)};
window.PADJR=function(n,c){return ap(n,c||'bottles',1)};
window.PADJ_D=function(D){if(!S.length)return 0;D.forEach(function(it){it._pa=1;Object.keys(it.p||{}).forEach(function(z){var pb=[],hit=0;it.p[z]=it.p[z].map(function(v){var f=0,r=0;var o=String(v).replace(/\d+/g,function(m){f=ap(+m,'bottles',0);r=ap(+m,'bottles',1);return f});pb.push(f<r?r:0);if(f<r)hit=1;return o});if(hit){it.pb=it.pb||{};it.pb[z]=pb}})});return 0};
function ldfix(){if(!S.length)return;try{[].forEach.call(document.querySelectorAll('script[type="application/ld+json"]'),function(e){var j=JSON.parse(e.textContent),ch=0;(function w(o){if(Array.isArray(o))return o.forEach(w);if(o&&typeof o==='object'){var f=o.offers;if(f&&f.lowPrice!=null&&!o._x){f.lowPrice=ap(f.lowPrice,'bottles',0);if(f.highPrice!=null)f.highPrice=ap(f.highPrice,'bottles',0);ch=1}Object.keys(o).forEach(function(q){w(o[q])})}})(j);if(ch)e.textContent=JSON.stringify(j)})}catch(x){}}
document.addEventListener('DOMContentLoaded',ldfix);
try{fetch('https://fareed-store-api.engsalaheldinahmed.workers.dev/api/store/price-steps',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){
 if(!j||!Array.isArray(j.steps))return;var st=nm(j.steps),rv=+j.rev||0;
 var same=JSON.stringify(st)===JSON.stringify(S);if(same&&rv===R)return;
 localStorage.setItem('fp_padj',JSON.stringify({steps:st,rev:rv}));
 if(same)return;
 var k='fp_padj_rl';if(sessionStorage.getItem(k)===String(rv))return;sessionStorage.setItem(k,String(rv));location.reload()}).catch(function(){})}catch(e){}})();
/* ---- from index.html line 35 ---- */
try{var L=localStorage.getItem('fp_lang');if(L==='en'){document.documentElement.lang='en';document.documentElement.dir='ltr'}}catch(e){}
