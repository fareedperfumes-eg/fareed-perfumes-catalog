/* ---- from index.html line 2417 ---- */
(function(){try{
var d=document,$=function(s){return d.querySelector(s)};
function E(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var PHN=window.PH||'201121025926',API=window.API||'https://fareed-store-api.engsalaheldinahmed.workers.dev';
var faq=$('#faqsec'),cta=$('#ctaf');if(!faq||!cta)return;
/* testimonials: hidden unless the API returns real approved reviews */
var t=d.createElement('section');t.className='hsec';t.id='testi';t.hidden=true;t.innerHTML='<h2>آراء عملائنا</h2><div class="hsub">تقييمات حقيقية بعد مراجعتها</div><div class="p3rv" id="p3rv"></div>';
faq.parentNode.insertBefore(t,faq);
try{fetch(API+'/api/reviews/featured').then(function(r){return r.ok?r.json():null}).then(function(j){
  var rs=j&&j.reviews;if(!rs||!rs.length)return;
  $('#p3rv').innerHTML=rs.map(function(r){var n=Math.max(1,Math.min(5,+r.rating||0));return '<div><span class="st" aria-label="'+n+' من 5">'+'★'.repeat(n)+'☆'.repeat(5-n)+'</span><p>'+E(r.body)+'</p><small>'+E(r.product||'')+'</small></div>'}).join('');
  t.hidden=false}).catch(function(){})}catch(e){}
/* delivery: facts already stated on the site */
var dv=d.createElement('section');dv.className='hsec';dv.id='delv';
var gv=(window.GV&&GV.length)?GV:[];
dv.innerHTML='<h2>التوصيل</h2><div class="hsub">من الزقازيق إلى كل المحافظات</div><div class="p3dg"><div><b>التوصيل إلى جميع المحافظات</b>عن طريق البريد المصري خلال 3 أيام عمل بإذن الله، وتختلف مصاريف الشحن حسب المحافظة.</div><div><b>الطلب عبر واتساب</b>نؤكد معك التفاصيل ومصاريف الشحن قبل إتمام الطلب.</div></div>'+(gv.length?'<details class="p3gd"><summary>عرض المحافظات</summary><div class="p3gv">'+gv.map(function(g){return '<span>'+E(g)+'</span>'}).join('')+'</div></details>':'');
cta.parentNode.insertBefore(dv,cta);
/* ask us: composes a WhatsApp message, nothing is stored */
var a=d.createElement('section');a.className='hsec';a.id='askus';
var TYP=['استفسار عن عطر','استفسار عن التستر والأحجام','استفسار عن طلب','التوصيل والدفع','أخرى'];
a.innerHTML='<h2>اسألنا</h2><div class="hsub">اكتب سؤالك ونرد عليك على واتساب</div><form class="p3f" id="p3f" novalidate>'
+'<div><label for="p3n">الاسم</label><input id="p3n" type="text" autocomplete="name" maxlength="60" aria-describedby="p3en" required><div class="fe" id="p3en" role="alert"></div></div>'
+'<div><label for="p3p">رقم الهاتف</label><input id="p3p" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" maxlength="14" aria-describedby="p3ep" required><div class="fe" id="p3ep" role="alert"></div></div>'
+'<div><label for="p3g">المحافظة</label><select id="p3g" aria-describedby="p3eg" required><option value="">اختر المحافظة</option>'+((window.GV||[]).map(function(g){return '<option value="'+g+'">'+g+'</option>'}).join(''))+'</select><div class="fe" id="p3eg" role="alert"></div></div>'
+'<div><label for="p3t">نوع الاستفسار</label><select id="p3t" aria-describedby="p3et" required><option value="">اختر نوع الاستفسار</option>'+TYP.map(function(g){return '<option value="'+g+'">'+g+'</option>'}).join('')+'</select><div class="fe" id="p3et" role="alert"></div></div>'
+'<div><label for="p3q">التفاصيل</label><textarea id="p3q" maxlength="600" aria-describedby="p3eq" required></textarea><div class="fe" id="p3eq" role="alert"></div></div>'
+'<div class="p3note">سيفتح واتساب برسالة جاهزة، وعليك الضغط على إرسال لتصلنا.</div><div class="err" id="p3e" role="status"></div><button type="submit" id="p3b">أرسل السؤال على واتساب</button><div class="p3ok" id="p3ok" hidden><svg viewBox="0 0 52 52" width="44" height="44" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none" stroke="#C9A96A" stroke-width="3"/><path d="M14 27l8 8 16-17" fill="none" stroke="#C9A96A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" class="p3ck"/></svg><span>جاهز: افتح واتساب واضغط إرسال</span></div></form>';
cta.parentNode.insertBefore(a,cta);
(function(){var f=$('#p3f'),T=function(k){try{return (typeof isEn==='function'&&isEn()&&DICT[k])||k}catch(e){return k}};
function ar2en(v){return String(v).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-1632})}
var V={p3n:function(v){return v.trim().length>=2?'':'اكتب اسمك (حرفان على الأقل)'},
p3p:function(v){return /^(\+?20|0)?1[0125]\d{8}$/.test(ar2en(v).replace(/[\s-]/g,''))?'':'أدخل رقم هاتف مصري صحيح (مثال: 01012345678)'},
p3g:function(v){return v?'':'اختر المحافظة من القائمة'},
p3t:function(v){return v?'':'اختر نوع الاستفسار من القائمة'},
p3q:function(v){return v.trim().length>=5?'':'اكتب التفاصيل (5 حروف على الأقل)'}};
function chk(id,loud){var el=$('#'+id),m=V[id](el.value),e=$('#'+id.replace('p3','p3e'));e.textContent=m?T(m):'';el.setAttribute('aria-invalid',m?'true':'false');if(m&&loud){el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk')}return !m}
Object.keys(V).forEach(function(id){var el=$('#'+id);el.addEventListener('input',function(){if(el.getAttribute('aria-invalid')==='true'||el.dataset.t)chk(id,false)});el.addEventListener('blur',function(){el.dataset.t='1';if(el.value)chk(id,false)});el.addEventListener('change',function(){el.dataset.t='1';chk(id,false)})});
f.addEventListener('submit',function(e){e.preventDefault();var ok=true,first=null;Object.keys(V).forEach(function(id){if(!chk(id,true)){ok=false;if(!first)first=$('#'+id)}});
  $('#p3ok').hidden=true;if(!ok){first.focus();return}
  var n=$('#p3n').value.trim(),ph=ar2en($('#p3p').value).replace(/[\s-]/g,''),g=$('#p3g').value,ty=$('#p3t').value,q=$('#p3q').value.trim();
  var b=$('#p3b');b.disabled=true;setTimeout(function(){b.disabled=false},1200);
  var ok2=$('#p3ok');ok2.hidden=false;
  window.open('https://wa.me/'+PHN+'?text='+encodeURIComponent('أهلاً فريد للعطور\nالاسم: '+n+'\nرقم الهاتف: '+ph+'\nالمحافظة: '+g+'\nنوع الاستفسار: '+ty+'\nالتفاصيل: '+q),'_blank')})})();
var secs=[t,dv,a];
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.05});secs.forEach(function(x){io.observe(x)})}else{secs.forEach(function(x){x.classList.add('in')})}
}catch(err){}})();
