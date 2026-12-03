#!/usr/bin/env python3
"""Generate static policy pages policies/*.html. Text mirrors the in-app POL array (owner-approved wording); no invented terms.
Run from repo root: python3 scripts/gen_policy_pages.py"""
import os, re, json, html as H
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/'
P = [
 ('shipping', 'سياسة الشحن والتوصيل', [
  'بنوصّل لكل المحافظات في خلال ٣ أيام إن شاء الله.',
  'التوصيل مجاني داخل الزقازيق، وأي طلب فيه ٤ إزايز أو أكتر شحنه مجاني لأي محافظة.',
  'لو طلبك أقل من ٤ إزايز لمحافظة تانية، مصاريف الشحن بتختلف حسب المحافظة وبتتأكد معاك على واتساب قبل تأكيد الطلب.']),
 ('payment', 'سياسة الدفع', [
  'الطلب بيتم على واتساب على الرقم 01121025926. ابعت طلبك من السلة وهنكلمك لتأكيد الطلب وطريقة الدفع المناسبة ليك.',
  'لو الشحن مجاني بتدفع كاش عند استلام طلبك.',
  'لو في مصاريف شحن، بتتأكد قيمتها على واتساب، وبنطلب عربون مصاريف الشحن بتحويل (انستاباي أو فودافون كاش) والباقي كاش عند الاستلام.',
  'الموقع نفسه مش بيستلم أي مدفوعات.']),
 ('returns', 'الاستبدال والاسترجاع', [
  'لا يوجد استبدال ولا استرجاع.',
  'راجع طلبك كويس قبل التأكيد، ولو عندك أي سؤال عن عطر اسألنا على واتساب قبل ما تطلب.']),
 ('privacy', 'سياسة الخصوصية', [
  'الموقع ده مش بيعمل حسابات ومش بيجمع بيانات شخصية على أي سيرفر.',
  'السلة والمفضلة وتفضيلاتك وبيانات الشحن اللي بتكتبها بتتحفظ على جهازك بس، وتقدر تمسحها من السلة.',
  'الطلبات بتتم على واتساب وبتخضع لسياسة خصوصية واتساب.',
  'لو وافقت من اللافتة، بنستخدم إحصائيات زيارات مجهولة من Cloudflare Web Analytics من غير كوكيز ومن غير تتبع لأي شخص. لو رفضت مفيش أي إحصائيات خارجية بتتحمل، وتقدر تغير رأيك بمسح بيانات الموقع من المتصفح.',
  'الموقع مستضاف على GitHub Pages.'])]
e = lambda s: H.escape(s, quote=True)
os.makedirs(os.path.join(root, 'policies'), exist_ok=True)
nav = ''.join('<a href="%s.html"%s>%s</a>' % (k, '%s', t) for k, t, _ in P)
for k, t, ps in P:
    links = ''.join('<a href="%s.html"%s>%s</a>' % (k2, ' aria-current="page"' if k2 == k else '', t2) for k2, t2, _ in P)
    body = ''.join('<p>%s</p>' % e(x) for x in ps)
    d = ps[0]
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'WebPage', 'name': t + ' | فريد للعطور', 'url': BASE + 'policies/%s.html' % k, 'inLanguage': 'ar'}, ensure_ascii=False)
    page = '''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>%(t)s | فريد للعطور</title>
<meta name="description" content="%(d)s">
<link rel="canonical" href="%(u)s"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet">
<meta property="og:type" content="website"><meta property="og:title" content="%(t)s | فريد للعطور"><meta property="og:description" content="%(d)s"><meta property="og:image" content="%(b)simages/og.jpg"><meta property="og:url" content="%(u)s">
<script type="application/ld+json">%(ld)s</script>
<style>body{margin:0;background:#0d0b06;color:#F4EFE6;font-family:"IBM Plex Sans Arabic",Tahoma,"Segoe UI",Arial,sans-serif;line-height:2;-webkit-text-size-adjust:100%%}main{max-width:680px;margin:0 auto;padding:20px 18px 48px}
h1{font-size:28px;font-weight:700;margin:18px 0 10px;color:#E8D5A3}p{margin:12px 0;font-size:18px;font-weight:500;color:#F7F2E8}a{color:#C9A96A}a:focus-visible{outline:2px solid #C9A96A;outline-offset:3px}
nav{display:flex;flex-wrap:wrap;gap:10px 18px;margin:26px 0;padding-top:16px;border-top:1px solid rgba(201,169,106,.25)}nav a[aria-current]{color:#F4EFE6;font-weight:700;text-decoration:none}
.btn{display:inline-block;margin-top:14px;padding:12px 22px;border-radius:12px;background:#1f9d55;color:#fff;font-weight:700;text-decoration:none}</style></head>
<body><main><p><a href="../">&rarr; فريد للعطور</a></p><h1>%(t)s</h1>%(body)s
<a class="btn" href="https://wa.me/201121025926">اسأل على واتساب</a>
<nav aria-label="السياسات">%(links)s</nav></main></body></html>
''' % dict(t=e(t), d=e(d), u=BASE + 'policies/%s.html' % k, b=BASE, ld=ld.replace('</', '<\\/'), body=body, links=links)
    open(os.path.join(root, 'policies', k + '.html'), 'w', encoding='utf8').write(page)
sm = open(os.path.join(root, 'sitemap.xml'), encoding='utf8').read()
sm = re.sub(r'\s*<url>\s*<loc>[^<]*/policies/[a-z]+\.html</loc>.*?</url>', '', sm, flags=re.S)
add = ''.join('  <url>\n    <loc>%spolicies/%s.html</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.3</priority>\n  </url>\n' % (BASE, k) for k, _, _ in P)
sm = sm.replace('</urlset>', add + '</urlset>')
open(os.path.join(root, 'sitemap.xml'), 'w', encoding='utf8').write(sm)
print('policies', len(P))
