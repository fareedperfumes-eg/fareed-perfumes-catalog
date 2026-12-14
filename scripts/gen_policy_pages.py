#!/usr/bin/env python3
"""Generate static policy pages policies/*.html. Text mirrors the in-app POL array (owner-approved wording); no invented terms.
Run from repo root: python3 scripts/gen_policy_pages.py"""
import os, re, json, html as H
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/'
P = [
 ('shipping', 'سياسة الشحن والتوصيل', [
  'نوصّل إلى جميع محافظات مصر عن طريق البريد المصري، ويصلك الطلب خلال 3 أيام عمل بإذن الله.',
  'تختلف مصاريف الشحن حسب المحافظة (الشحن عن طريق البريد المصري)، ونؤكدها معك على واتساب قبل تأكيد الطلب، فلا مفاجآت.']),
 ('payment', 'سياسة الدفع', [
  'يتم الطلب عبر واتساب على الرقم 01121025926. أرسل طلبك من السلة وسنتواصل معك لتأكيده.',
  'طرق الدفع المتاحة: الدفع عند الاستلام، أو فودافون كاش، أو إنستا باي.',
  'يتطلب الدفع عند الاستلام دفعة مقدمة بنسبة 50% من قيمة الطلب.',
  'نرد عليك يوميًا من 10 صباحًا حتى 11 مساءً.',
  'الموقع نفسه لا يستلم أي مدفوعات.']),
 ('returns', 'الاستبدال والاسترجاع', [
  'لا يوجد استبدال ولا استرجاع.',
  'يرجى مراجعة طلبك جيدًا قبل التأكيد، وللاستفسار عن أي عطر راسلنا على واتساب قبل الطلب.']),
 ('privacy', 'سياسة الخصوصية', [
  'لا ينشئ الموقع حسابات للمتسوقين. إذا وافقت وأرسلت نموذج طلب السعر، نحفظ رقم موبايلك واسمك لو كتبته، وبيانات الصفحة ومصدر الزيارة المتاحة، عشان فريد يتواصل معاك بخصوص السعر.',
  'تُحفظ السلة والمفضلة وتفضيلاتك ومسودة بيانات الشحن على جهازك، ويمكنك مسحها من السلة. تُشارك بيانات الطلب عند إرساله.',
  'تتم الطلبات عبر واتساب وتخضع لسياسة خصوصية واتساب.',
  'إذا وافقت من اللافتة، نستخدم إحصائيات زيارات مجهولة من Cloudflare Web Analytics دون ملفات تعريف ارتباط ودون تتبع لأي شخص. وإذا رفضت فلا يُحمَّل أي إحصاء خارجي، ويمكنك تغيير رأيك بمسح بيانات الموقع من المتصفح.',
  'الموقع مستضاف على GitHub Pages.'])]
EN = {
 'shipping': ('Shipping and delivery', [
  'We deliver to every governorate in Egypt via Egypt Post, and your order arrives within 3 working days, God willing.',
  'Shipping fees vary by governorate (shipping via Egypt Post). We confirm them with you on WhatsApp before you confirm the order, so there are no surprises.']),
 'payment': ('Payment policy', [
  'Orders are placed on WhatsApp at 01121025926. Send your order from the cart and we will contact you to confirm it.',
  'Available payment methods: cash on delivery, Vodafone Cash, or InstaPay.',
  'Cash on delivery requires a down payment of 50% of the order value.',
  'We reply daily from 10 AM to 11 PM.',
  'The website itself does not receive any payments.']),
 'returns': ('Exchange and returns', [
  'There are no exchanges or returns.',
  'Please review your order carefully before confirming. If you have any question about a perfume, message us on WhatsApp before ordering.']),
 'privacy': ('Privacy policy', [
  'The store does not create shopper accounts. If you consent and submit the price request form, we store your mobile number, your name if provided, and available page and referral details so Fareed can contact you about pricing.',
  'Your cart, favourites, preferences and draft shipping details are stored on your device and can be cleared from the cart. Order details are shared when you send an order.',
  "Orders are placed on WhatsApp and are subject to WhatsApp's privacy policy.",
  'If you agree in the banner, we use anonymous visit statistics from Cloudflare Web Analytics, with no cookies and no tracking of any person. If you decline, no external statistics are loaded, and you can change your mind by clearing the site data in your browser.',
  'The website is hosted on GitHub Pages.'])}
e = lambda s: H.escape(s, quote=True)
SHIP = json.load(open(os.path.join(root, 'data', 'shipping.json'), encoding='utf8'))
def ship_table():
    rows = ''
    for g in SHIP['governorates']:
        fee = g.get('fee')
        eta = g.get('eta_days')
        fee_txt = ('%s ج.م' % fee) if isinstance(fee, (int, float)) else 'يُؤكَّد على واتساب'
        eta_txt = ('%s أيام عمل' % eta) if isinstance(eta, (int, float)) else '3 أيام عمل'
        fee_en = ('EGP %s' % fee) if isinstance(fee, (int, float)) else 'Confirmed on WhatsApp'
        eta_en = ('%s working days' % eta) if isinstance(eta, (int, float)) else '3 working days'
        rows += '<tr><td>%s</td><td data-en="%s">%s</td><td data-en="%s">%s</td></tr>' % (
            H.escape(g['name_ar'], quote=True), fee_en, fee_txt, eta_en, eta_txt)
    return ('<div class="shipt"><table><caption>مصاريف الشحن حسب المحافظة</caption>'
            '<thead><tr><th>المحافظة</th><th>مصاريف الشحن</th><th>مدة التوصيل</th></tr></thead>'
            '<tbody>%s</tbody></table><p class="shn" data-en="%s">%s</p></div>') % (
            rows, H.escape(SHIP['note_en'], quote=True), H.escape(SHIP['note_ar'], quote=True))

os.makedirs(os.path.join(root, 'policies'), exist_ok=True)
nav = ''.join('<a href="%s.html"%s>%s</a>' % (k, '%s', t) for k, t, _ in P)
for k, t, ps in P:
    links = ''.join('<a href="%s.html"%s data-en="%s">%s</a>' % (k2, ' aria-current="page"' if k2 == k else '', e(EN[k2][0]), t2) for k2, t2, _ in P)
    body = ''.join('<p data-en="%s">%s</p>' % (e(EN[k][1][i]), e(x)) for i, x in enumerate(ps))
    if k == 'shipping': body += ship_table()
    d = ps[0]
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'WebPage', 'name': t + ' | فريد للعطور', 'url': BASE + 'policies/%s.html' % k, 'inLanguage': 'ar'}, ensure_ascii=False)
    page = '''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/png" href="../favicon.png">
<title>%(t)s | فريد للعطور</title>
<meta name="description" content="%(d)s">
<link rel="canonical" href="%(u)s"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet">
<meta property="og:type" content="website"><meta property="og:title" content="%(t)s | فريد للعطور"><meta property="og:description" content="%(d)s"><meta property="og:image" content="%(b)simages/og.jpg"><meta property="og:url" content="%(u)s">
<script type="application/ld+json">%(ld)s</script>
<style>body{margin:0;background:#0d0b06;color:#F4EFE6;font-family:"IBM Plex Sans Arabic",Tahoma,"Segoe UI",Arial,sans-serif;line-height:2;-webkit-text-size-adjust:100%%}main{max-width:680px;margin:0 auto;padding:20px 18px 48px}
h1{font-size:28px;font-weight:700;margin:18px 0 10px;color:#E8D5A3}p{margin:12px 0;font-size:18px;font-weight:500;color:#F7F2E8}a{color:#C9A96A}a:focus-visible{outline:2px solid #C9A96A;outline-offset:3px}.back-home{display:inline-flex;align-items:center;min-height:44px;text-underline-offset:3px}.back-home:focus-visible{outline:2px solid #C6A15B;outline-offset:3px}@media (prefers-reduced-motion:no-preference){main>*{animation:pgRise .55s cubic-bezier(.2,.8,.25,1) backwards}main>*:nth-child(2){animation-delay:.05s}main>*:nth-child(3){animation-delay:.1s}main>*:nth-child(4){animation-delay:.15s}main>*:nth-child(n+5){animation-delay:.2s}@keyframes pgRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}}nav a{display:inline-flex;align-items:center;min-height:44px}
nav{display:flex;flex-wrap:wrap;gap:10px 18px;margin:26px 0;padding-top:16px;border-top:1px solid rgba(201,169,106,.25)}nav a[aria-current]{color:#F4EFE6;font-weight:700;text-decoration:none}
.btn{display:inline-block;margin-top:14px;padding:12px 22px;border-radius:12px;background:#1f9d55;color:#fff;font-weight:700;text-decoration:none}
.shipt{margin:22px 0 8px;overflow-x:auto}.shipt table{width:100%%;border-collapse:collapse;font-size:15px}.shipt caption{text-align:right;color:#E8D5A3;font-weight:700;padding-bottom:8px}.shipt th,.shipt td{padding:8px 10px;border-bottom:1px solid rgba(201,169,106,.22);text-align:right;white-space:nowrap}.shipt th{color:#C9A96A;font-weight:600}.shn{font-size:14px;color:#c9bfa6}</style></head>
<body><main><p><a class="back-home" href="../" data-en="&larr; Fareed Perfumes">&rarr; فريد للعطور</a></p><h1 data-en="%(ten)s">%(t)s</h1>%(body)s
<a class="btn" href="https://wa.me/201121025926" data-en="Ask on WhatsApp">اسأل على واتساب</a>
<nav aria-label="السياسات" data-enl="Policies">%(links)s</nav></main><script>try{if(localStorage.getItem("fp_lang")==="en"){var h=document.documentElement;h.lang="en";h.dir="ltr";[].forEach.call(document.querySelectorAll("[data-en]"),function(e){e.textContent=e.getAttribute("data-en")});var n=document.querySelector("nav");if(n)n.setAttribute("aria-label",n.getAttribute("data-enl"));document.title="%(ten)s | Fareed Perfumes"}}catch(e){}</script></body></html>
''' % dict(t=e(t), ten=e(EN[k][0]), d=e(d), u=BASE + 'policies/%s.html' % k, b=BASE, ld=ld.replace('</', '<\\/'), body=body, links=links)
    open(os.path.join(root, 'policies', k + '.html'), 'w', encoding='utf8').write(page)
sm = open(os.path.join(root, 'sitemap.xml'), encoding='utf8').read()
sm = re.sub(r'\s*<url>\s*<loc>[^<]*/policies/[a-z]+\.html</loc>.*?</url>', '', sm, flags=re.S)
add = ''.join('  <url>\n    <loc>%spolicies/%s.html</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.3</priority>\n  </url>\n' % (BASE, k) for k, _, _ in P)
sm = sm.replace('</urlset>', add + '</urlset>')
open(os.path.join(root, 'sitemap.xml'), 'w', encoding='utf8').write(sm)
print('policies', len(P))
