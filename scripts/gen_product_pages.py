#!/usr/bin/env python3
"""Generate static per-perfume pages p/<index>.html from index.html data (real data only).
Run from repo root: python3 scripts/gen_product_pages.py
Index N matches the in-app deep link #p=N. Prices are the lowPrice/highPrice already in index.html JSON-LD."""
import json, re, os, html as H
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import sys; sys.path.insert(0, os.path.join(root, 'scripts'))
from page_source import page_source
src = page_source(root)
BASE = 'https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/'
i = src.index('D=[') + 2
D, _ = json.JSONDecoder().raw_decode(src[i:])
ld = json.loads(re.search(r'<script type="application/ld\+json">(\[.*?\])</script>', src, re.S).group(1))
items = [x for x in ld if x.get('@type') == 'ItemList'][0]['itemListElement']
FL = {'oud': 'عودي وشرقي', 'rose': 'زهري وحلو', 'fresh': 'منعش', 'amber': 'عنبري دافئ', 'green': 'أخضر'}
PH = '201121025926'
e = lambda s: H.escape(str(s), quote=True)
outdir = os.path.join(root, 'p'); os.makedirs(outdir, exist_ok=True)
for f in os.listdir(outdir):
    if f.endswith('.html'): os.remove(os.path.join(outdir, f))
urls = []
for n, it in enumerate(D):
    offer = items[n]['item'].get('offers', {}) if n < len(items) else {}
    low, high = offer.get('lowPrice'), offer.get('highPrice')
    notes = str(it.get('no', '')).strip()
    documented = bool(notes) and 'قيد التوثيق' not in notes
    desc = 'عطر ' + it['n'] + ' من فريد للعطور، تركيز 30%.'
    if it.get('o'): desc += ' مستوحى من: ' + it['o'] + '.'
    if documented: desc += ' النفحات: ' + notes + '.'
    img = BASE + it['im']
    ldj = {'@context': 'https://schema.org', '@type': 'Product', 'name': it['n'], 'image': img, 'description': desc,
           'brand': {'@type': 'Brand', 'name': 'فريد للعطور | Fareed Perfumes'}, 'url': BASE + 'p/%d.html' % n}
    if low and high and low > 0:
        ldj['offers'] = {'@type': 'AggregateOffer', 'priceCurrency': 'EGP', 'lowPrice': low, 'highPrice': high, 'availability': 'https://schema.org/InStock'}
    bcj = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'فريد للعطور', 'item': BASE},
        {'@type': 'ListItem', 'position': 2, 'name': it['n'], 'item': BASE + 'p/%d.html' % n}]}
    orgj = {'@context': 'https://schema.org', '@type': 'Organization', 'name': 'فريد للعطور | Fareed Perfumes',
            'url': BASE, 'logo': BASE + 'favicon.png', 'telephone': '+' + PH}
    rel = [m for m, x in enumerate(D) if x['f'] == it['f'] and m != n][:4]
    relh = ''.join('<a href="%d.html"><img loading="lazy" src="../%s" alt="%s"><span>%s</span></a>' % (m, e(D[m]['im']), e(D[m]['n']), e(D[m]['n'])) for m in rel)
    rows = ''
    if it.get('o'): rows += '<p><b>مستوحى من:</b> %s</p>' % e(it['o'])
    rows += '<p><b>النفحات:</b> %s</p>' % (e(notes) if documented else 'قيد التوثيق')
    pyr = it.get('pyr')
    if pyr:
        rows += '<p><b>الهرم العطري:</b><br>المقدمة: %s<br>القلب: %s<br>القاعدة: %s</p>' % (e(pyr['t']), e(pyr['h']), e(pyr['b']))
    if it.get('wh'): rows += '<p><b>تناسب:</b> %s</p>' % e(it['wh'])
    if it.get('wn'): rows += '<p><b>ترتديه:</b> %s</p>' % e(it['wn'])
    if it.get('pe'): rows += '<p><b>شخصيته:</b> %s</p>' % e(it['pe'])
    rows += '<p><b>العائلة:</b> %s</p><p><b>التركيز:</b> 30%%</p>' % e(FL.get(it['f'], ''))
    price = '<p class="pr">يبدأ من <b>%s</b> ج.م (حسب الحجم)</p>' % low if low and low > 0 else '<p class="pr"><b>السعر قريبًا</b></p>'
    wa = 'https://wa.me/%s?text=%s' % (PH, __import__('urllib.parse').parse.quote('أهلاً فريد للعطور، أود الاستفسار عن ' + it['n']))
    page = '''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/png" href="../favicon.png">
<title>%(t)s | فريد للعطور</title>
<meta name="description" content="%(d)s">
<link rel="canonical" href="%(u)s">
<meta property="og:type" content="product"><meta property="og:title" content="%(t)s | فريد للعطور"><meta property="og:description" content="%(d)s"><meta property="og:image" content="%(img)s"><meta property="og:url" content="%(u)s">
<script type="application/ld+json">%(ld)s</script>
<script type="application/ld+json">%(bc)s</script>
<script type="application/ld+json">%(org)s</script>
<style>body{margin:0;background:#0d0b06;color:#F4EFE6;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;line-height:1.7}main{max-width:640px;margin:0 auto;padding:16px}
img.h{width:100%%;aspect-ratio:4/5;object-fit:cover;border-radius:18px;border:1px solid rgba(212,175,55,.25)}h1{font-size:26px;margin:14px 0 4px}p{margin:6px 0}b{color:#E8D5A3}
.pr{font-size:17px;margin:14px 0}.pr b{font-size:24px}.btn{display:block;text-align:center;padding:14px;border-radius:14px;font-weight:800;text-decoration:none;margin:8px 0;font-size:16px}
.a{background:linear-gradient(135deg,#C9A96A,#E8D5A3);color:#1b1710}.w{background:#1f9d55;color:#fff}a.l{color:#E8D5A3}
.rel{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.rel a{color:inherit;text-decoration:none;font-size:12px;text-align:center}.rel img{width:100%%;aspect-ratio:1;object-fit:cover;border-radius:10px}.back-home{display:inline-flex;align-items:center;min-height:44px;text-underline-offset:3px}.back-home:focus-visible{outline:2px solid #C6A15B;outline-offset:3px}@media (prefers-reduced-motion:no-preference){main>*{animation:pgRise .55s cubic-bezier(.2,.8,.25,1) backwards}main>*:nth-child(2){animation-delay:.05s}main>*:nth-child(3){animation-delay:.1s}main>*:nth-child(4){animation-delay:.15s}main>*:nth-child(n+5){animation-delay:.2s}@keyframes pgRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}}</style></head>
<body><main><p><a class="l back-home" href="../">&rarr; فريد للعطور</a></p>
<img class="h" src="../%(im)s" alt="%(t)s"><h1>%(t)s</h1>%(rows)s%(price)s
<a class="btn a" href="../#p=%(n)d">افتح في المتجر واطلب</a><a class="btn w" href="%(wa)s">اسأل على واتساب</a>
<h2>عطور من نفس العائلة</h2><div class="rel">%(rel)s</div></main><script>try{if(localStorage.getItem("fp_lang")==="en")location.replace("../#p=%(n)d")}catch(e){}</script><script>(function(){try{var B=document.querySelector(".pr b");var L=document.querySelector('script[type="application/ld+json"]');if(!B)return;var low=+B.textContent,J=null,hi=0;if(L){J=JSON.parse(L.textContent);hi=J.offers&&J.offers.highPrice}
function nm(a){var o=[];(Array.isArray(a)?a:[]).forEach(function(x){if(Number.isInteger(x))o.push({c:"all",p:x});else if(x&&Number.isInteger(x.p)&&typeof x.c==="string")o.push({c:x.c,p:x.p})});return o}
function ap(n,S,up){for(var i=0;i<S.length;i++){var s=S[i];if((s.c==="all"||s.c==="bottles")&&(!up||s.p>=0))n=Math.max(5,Math.ceil(n*(10000+s.p)/50000)*5)}return n}
function run(S){var f=ap(low,S,0),r=ap(low,S,1),o=document.getElementById("pst");if(o)o.remove();B.textContent=f;if(f<r){var s=document.createElement("s");s.id="pst";s.style.cssText="opacity:.6;margin-inline-end:6px";s.textContent=r;B.parentNode.insertBefore(s,B)}
if(J&&J.offers){J.offers.lowPrice=f;if(hi)J.offers.highPrice=ap(hi,S,0);L.textContent=JSON.stringify(J)}}
var c=JSON.parse(localStorage.getItem("fp_padj")||"{}");run(nm(c.steps));
fetch("https://fareed-store-api.engsalaheldinahmed.workers.dev/api/store/price-steps",{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&Array.isArray(j.steps)){run(nm(j.steps));localStorage.setItem("fp_padj",JSON.stringify({steps:nm(j.steps),rev:+j.rev||0}))}}).catch(function(){})}catch(e){}})();</script></body></html>
''' % dict(t=e(it['n']), d=e(desc), u=BASE + 'p/%d.html' % n, img=e(img), ld=json.dumps(ldj, ensure_ascii=False).replace('</', '<\\/'), bc=json.dumps(bcj, ensure_ascii=False).replace('</', '<\\/'), org=json.dumps(orgj, ensure_ascii=False).replace('</', '<\\/'), im=e(it['im']), rows=rows, price=price, n=n, wa=e(wa), rel=relh)
    open(os.path.join(outdir, '%d.html' % n), 'w', encoding='utf8').write(page)
    urls.append(BASE + 'p/%d.html' % n)
sm = open(os.path.join(root, 'sitemap.xml'), encoding='utf8').read()
sm = re.sub(r'\s*<url>\s*<loc>[^<]*/p/\d+\.html</loc>.*?</url>', '', sm, flags=re.S)
add = ''.join('  <url>\n    <loc>%s</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>\n' % u for u in urls)
sm = sm.replace('</urlset>', add + '</urlset>')
open(os.path.join(root, 'sitemap.xml'), 'w', encoding='utf8').write(sm)
print('pages', len(urls))
