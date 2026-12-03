#!/usr/bin/env python3
"""Inject a crawlable no-JS catalog + FAQ block (<noscript>) into index.html between NS markers. Real data only (names from D)."""
import json, re, os, html as H
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(root, 'index.html'); src = open(p, encoding='utf8').read()
i = src.index('D=[') + 2
D, _ = json.JSONDecoder().raw_decode(src[i:])
FL = {'oud': 'عودي وشرقي', 'rose': 'زهري وحلو', 'fresh': 'منعش', 'amber': 'عنبري دافئ', 'green': 'أخضر'}
e = lambda s: H.escape(str(s), quote=True)
out = '<!--NS--><noscript><section class="hsec in" id="nojs"><h2>كتالوج العطور</h2><p>الموقع محتاج JavaScript عشان السلة، وده كتالوجنا كامل. اطلب على واتساب <a href="https://wa.me/201121025926">01121025926</a>.</p>'
for f, name in FL.items():
    its = [(n, x) for n, x in enumerate(D) if x['f'] == f]
    if not its: continue
    out += '<h3>%s</h3><ul>' % e(name) + ''.join('<li><a href="p/%d.html">%s</a>%s</li>' % (n, e(x['n']), (' (مستوحى من: %s)' % e(x['o'])) if x.get('o') else '') for n, x in its) + '</ul>'
out += ('<h2>الأسئلة الشائعة</h2><p><b>التوصيل:</b> توصيل مجاني في الزقازيق، وبنوصّل لكل المحافظات في خلال ٣ أيام إن شاء الله.</p>'
        '<p><b>الشحن المجاني:</b> اطلب ٤ إزايز أو أكتر والشحن علينا.</p><p><b>مصاريف الشحن:</b> بتتأكد على واتساب حسب المحافظة.</p>'
        '<p><b>التركيز:</b> 30%.</p><p><b>الطلب:</b> كل الطلبات بتتم على واتساب 01121025926.</p>'
        '<p><a href="policies/shipping.html">الشحن</a> · <a href="policies/payment.html">الدفع</a> · <a href="policies/returns.html">الاستبدال والاسترجاع</a> · <a href="policies/privacy.html">الخصوصية</a></p></section></noscript><!--/NS-->')
if '<!--NS-->' in src: src = re.sub(r'<!--NS-->.*?<!--/NS-->', lambda m: out, src, flags=re.S)
else: src = src.replace('<footer id="contact">', out + '<footer id="contact">', 1)
open(p, 'w', encoding='utf8').write(src); print('noscript', len(D))
