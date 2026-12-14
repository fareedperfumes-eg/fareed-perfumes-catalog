#!/usr/bin/env python3
"""Generate story.html (قصتنا). Only statements already on the live site; no unprovable claims."""
import os, re, json
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/'
img = 'assets/img/hero/real-3bottles-plinth.webp'
ps = ['فريد بيت عطور من الزقازيق. بدأنا بفكرة بسيطة: عطرٌ يستحق أن يرافقك طوال يومك ويترك أثرًا لا يُنسى.',
      'نعمل بتركيز 30% ليثبت العطر، ونُغلّف كل زجاجة بعناية ومحبة، ونحفر عليها اسم «فريد»، لأنك عندنا فريد.',
      'الزجاج محفور عليه اسم فريد، وتختار بين زجاجة شفافة عادية وزجاجة فخمة بعلبة فريد.',
      'نقدّم أحجام 30 و55 و110 مل، ومعها تستر 10 و5 و3.5 مل لتجرّب العطر قبل اختيار الحجم الكبير.',
      'ابدأ بالتستر، واختر ما يشبهك، ونوصّله إليك حتى باب بيتك في أي محافظة عن طريق البريد المصري خلال 3 أيام عمل بإذن الله.']
EN = ['Fareed is a perfume house from Zagazig. We began with a simple idea: a perfume worth keeping with you all day, one that leaves a lasting trace.',
      'We work at 30% concentration so the scent lasts, wrap every bottle with care and love, and engrave it with the Fareed name, because to us you are one of a kind.',
      'Every bottle is engraved with the Fareed name, and you can choose between a clear standard bottle and a luxury bottle in a Fareed box.',
      'We offer 30, 55 and 110 ml sizes, along with 10, 5 and 3.5 ml testers so you can try a scent before choosing the full size.',
      'Start with the tester, choose what suits you, and we deliver it to your door in any governorate by Egyptian Post within 3 business days, God willing.']
body = ''.join('<p data-en="%s">%s</p>' % (e.replace('"','&quot;'), p) for p, e in zip(ps, EN))
ld = json.dumps({'@context': 'https://schema.org', '@type': 'AboutPage', 'name': 'قصتنا | فريد للعطور', 'url': BASE + 'story.html', 'inLanguage': 'ar'}, ensure_ascii=False)
page = '''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>قصتنا | فريد للعطور</title>
<meta name="description" content="فريد بيت عطور من الزقازيق: عطور مركزة 30%%، زجاج محفور عليه اسم فريد، وتوصيل لكل المحافظات.">
<link rel="canonical" href="%(b)sstory.html">
<link rel="icon" type="image/png" href="favicon.png">
<meta property="og:type" content="website"><meta property="og:title" content="قصتنا | فريد للعطور"><meta property="og:image" content="%(b)s%(img)s"><meta property="og:url" content="%(b)sstory.html">
<script type="application/ld+json">%(ld)s</script>
<style>body{margin:0;background:#0d0b06;color:#F4EFE6;font-family:"IBM Plex Sans Arabic",system-ui,Tahoma,sans-serif;line-height:1.95}main{max-width:680px;margin:0 auto;padding:20px 18px 48px}
h1{font-family:"Reem Kufi",serif;font-size:30px;margin:18px 0 10px;color:#E8D5A3}p{margin:12px 0;font-size:17px}a{color:#C9A96A}a:focus-visible{outline:2px solid #C9A96A;outline-offset:3px}
img{width:100%%;border-radius:18px;border:1px solid rgba(201,169,106,.2);margin:14px 0}.btn{display:inline-block;margin-top:14px;padding:12px 22px;border-radius:12px;background:#1f9d55;color:#fff;font-weight:700;text-decoration:none}.back-home{display:inline-flex;align-items:center;min-height:44px;text-underline-offset:3px}.back-home:focus-visible{outline:2px solid #C6A15B;outline-offset:3px}@media (prefers-reduced-motion:no-preference){main>*{animation:pgRise .55s cubic-bezier(.2,.8,.25,1) backwards}main>*:nth-child(2){animation-delay:.05s}main>*:nth-child(3){animation-delay:.1s}main>*:nth-child(4){animation-delay:.15s}main>*:nth-child(n+5){animation-delay:.2s}@keyframes pgRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}}</style></head>
<body><main><p><a class="back-home" href="./" id="bk" data-en="&larr; Fareed Perfumes">&rarr; فريد للعطور</a></p><h1 data-en="Our story">قصتنا</h1><img src="%(img)s" alt="زجاجات فريد" width="1280" height="714">%(body)s
<a class="btn" href="https://wa.me/201121025926" data-en="Ask on WhatsApp">اسأل على واتساب</a></main><script>try{if(localStorage.getItem("fp_lang")==="en"){var h=document.documentElement;h.lang="en";h.dir="ltr";[].forEach.call(document.querySelectorAll("[data-en]"),function(e){e.textContent=e.getAttribute("data-en")});document.title="Our story | Fareed Perfumes";var i=document.querySelector("img");if(i)i.alt="Fareed bottles"}}catch(e){}</script></body></html>
''' % dict(b=BASE, img=img, ld=ld, body=body)
open(os.path.join(root, 'story.html'), 'w', encoding='utf8').write(page)
sm = open(os.path.join(root, 'sitemap.xml'), encoding='utf8').read()
if 'story.html' not in sm:
    sm = sm.replace('</urlset>', '  <url>\n    <loc>%sstory.html</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.4</priority>\n  </url>\n</urlset>' % BASE)
    open(os.path.join(root, 'sitemap.xml'), 'w', encoding='utf8').write(sm)
print('story ok')
