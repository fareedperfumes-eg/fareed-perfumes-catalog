/* ---- from index.html line 1052 ---- */
(function(){var U='https://fareedperfumes-eg.github.io/fc-app/catalog-prices.json';
fetch(U+'?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){
if(!j||!j.items)return;var ch=0;
Object.keys(j.items).forEach(function(k){var it=D[+k],x=j.items[k];if(!it||it.n!==x.n)return;
if(x.pb){['30','50','100'].forEach(function(z){var b2=x.pb[z];if(b2&&b2.length==2&&b2.every(function(v){return /^\d+$/.test(v)&&+v>0})){it.pb=it.pb||{};it.pb[z]=b2.map(function(v){return typeof PADJ==='function'?String(PADJ(+v)):v})}})}else if(it.pb&&!it._pa)delete it.pb;
['30','50','100'].forEach(function(z){var a=x.p&&x.p[z];if(!a||a.length!=2||!it.p[z])return;var a0=a;if(typeof PADJ==='function'&&a.every(function(v){return /^\d+$/.test(v)}))a=a.map(function(v){return String(PADJ(+v))});
var ok=a.every(function(v,t){var o=parseFloat(String(it.p[z][t]));return /^\d+$/.test(v)&&+v>0&&o>0&&Math.abs(+v-o)<=o*0.6});
if(ok&&JSON.stringify(it.p[z])!=JSON.stringify(a)){it.p[z]=a;if(it._pa&&!x.pb&&typeof PADJR==='function'){it.pb=it.pb||{};it.pb[z]=a0.map(function(v){var f=PADJ(+v),r=PADJR(+v);return f<r?r:0})}ch++}})});
if(ch){try{render()}catch(e){}}
if(j.updated_ar){var e=document.getElementById('pxu');if(e)e.textContent='آخر تحديث للأسعار: '+j.updated_ar}
}).catch(function(){})})();
