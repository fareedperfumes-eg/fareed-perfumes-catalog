#!/usr/bin/env python3
"""Generate story.html (قصتنا). Only statements already on the live site; no unprovable claims."""
import os, re, json
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/'
img = 'assets/img/hero/real-3bottles-plinth.webp'
ps = ['فريد بيت عطور من الزقازيق.',
      'عطورنا مركزة 30% وبتثبت.',
      'الزجاج محفور عليه اسم فريد، والاختيار بين زجاجة شفافة عادية وزجاجة فخمة بعلبة فريد.',
      'بنقدّم أحجام 30 و55 و110 مل، وتستر 10 و5 و3.5 مل تجرّب بيه قبل ما تختار الحجم الكبير.',
      'بنوصّل لكل المحافظات في خلال ٣ أيام إن شاء الله، والشحن مجاني لأي طلب فيه ٤ إزايز أو أكتر.']
body = ''.join('<p>%s</p>' % p for p in ps)
ld = json.dumps({'@context': 'https://schema.org', '@type': 'AboutPage', 'name': 'قصتنا | فريد للعطور', 'url': BASE + 'story.html', 'inLanguage': 'ar'}, ensure_ascii=False)
page = '''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>قصتنا | فريد للعطور</title>
<meta name="description" content="فريد بيت عطور من الزقازيق: عطور مركزة 30%%، زجاج محفور عليه اسم فريد، وتوصيل لكل المحافظات.">
<link rel="canonical" href="%(b)sstory.html">
<meta property="og:type" content="website"><meta property="og:title" content="قصتنا | فريد للعطور"><meta property="og:image" content="%(b)s%(img)s"><meta property="og:url" content="%(b)sstory.html">
<script type="application/ld+json">%(ld)s</script>
<style>body{margin:0;background:#0d0b06;color:#F4EFE6;font-family:"IBM Plex Sans Arabic",system-ui,Tahoma,sans-serif;line-height:1.95}main{max-width:680px;margin:0 auto;padding:20px 18px 48px}
h1{font-family:"Reem Kufi",serif;font-size:30px;margin:18px 0 10px;color:#E8D5A3}p{margin:12px 0;font-size:17px}a{color:#C9A96A}a:focus-visible{outline:2px solid #C9A96A;outline-offset:3px}
img{width:100%%;border-radius:18px;border:1px solid rgba(201,169,106,.2);margin:14px 0}.btn{display:inline-block;margin-top:14px;padding:12px 22px;border-radius:12px;background:#1f9d55;color:#fff;font-weight:700;text-decoration:none}</style></head>
<body><main><p><a href="./">&rarr; فريد للعطور</a></p><h1>قصتنا</h1><img src="%(img)s" alt="زجاجات فريد" width="1280" height="714">%(body)s
<a class="btn" href="https://wa.me/201121025926">اسأل على واتساب</a></main></body></html>
''' % dict(b=BASE, img=img, ld=ld, body=body)
open(os.path.join(root, 'story.html'), 'w', encoding='utf8').write(page)
sm = open(os.path.join(root, 'sitemap.xml'), encoding='utf8').read()
if 'story.html' not in sm:
    sm = sm.replace('</urlset>', '  <url>\n    <loc>%sstory.html</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.4</priority>\n  </url>\n</urlset>' % BASE)
    open(os.path.join(root, 'sitemap.xml'), 'w', encoding='utf8').write(sm)
print('story ok')
