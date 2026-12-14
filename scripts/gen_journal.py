#!/usr/bin/env python3
"""Generate the Scent Journal: static Arabic/English articles for search engines.
General, factual perfume knowledge only. No product claims, no invented numbers, no prices.
Run from repo root: python3 scripts/gen_journal.py"""
import os, json, html as H

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/'
outdir = os.path.join(root, 'journal')
os.makedirs(outdir, exist_ok=True)
e = lambda s: H.escape(str(s), quote=True)

ARTICLES = [
    dict(
        slug='how-to-choose-your-scent',
        title_ar='كيف تختار عطرك المناسب',
        title_en='How to choose a scent that suits you',
        desc_ar='دليل مبسّط لاختيار العطر: العائلات العطرية، الوقت المناسب، وطريقة التجربة الصحيحة.',
        desc_en='A simple guide to choosing a fragrance: scent families, timing, and how to test properly.',
        body_ar=[
            'اختيار العطر يبدأ من معرفة العائلة العطرية التي تميل إليها. العائلات الأساسية أربع: العودية والشرقية (عود، عنبر، مسك)، الزهرية (ورد، ياسمين، فانيلا)، الحمضية المنعشة (ليمون، برغموت، نعناع)، والخشبية (صندل، أرز، فيتيفر).',
            'الخطوة الثانية هي الوقت والمكان. العطور الحمضية والمنعشة تظهر أكثر في النهار والحرارة، والعودية والخشبية تثبت أكثر في المساء والبرد. عطر واحد قد يعجبك في الصباح ويبدو ثقيلًا في الظهر، وهذا طبيعي لأن الجلد والحرارة يغيّران من ظهور النفحات.',
            'التجربة الصحيحة تكون على الجلد لا على الورقة: ضع رشة على المعصم، وانتظر من عشرين إلى ثلاثين دقيقة حتى تظهر نفحات القلب، ثم احكم. لا تفرك المعصم، لأن الفرك يسرّع تبخّر النفحات العليا ويغيّر ترتيبها.',
            'لا تجرّب أكثر من عطرين أو ثلاثة في الجلسة الواحدة، لأن حاسة الشم تتعوّد سريعًا. وإذا أردت شراء عطر جديد، ابدأ بحجم صغير للتجربة ثم انتقل إلى الحجم الكبير بعد أن تتأكد أنه يناسبك على مدار اليوم.',
            'في النهاية، العطر المناسب هو الذي يريحك أنت أولًا. الرأي المفيد يكون من شخص يقف قريبًا منك، وليس من بعيد.',
        ],
        body_en=[
            'Choosing a fragrance starts with knowing which scent family you lean towards. There are four main families: oud and oriental (oud, amber, musk), floral (rose, jasmine, vanilla), fresh citrus (lemon, bergamot, mint) and woody (sandalwood, cedar, vetiver).',
            'The second step is time and place. Fresh and citrus scents read best in daylight and warmth, while oud and woody scents settle better in the evening and in cool weather. One fragrance can feel right in the morning and heavy by noon, because skin and heat change how the notes appear.',
            'Test on skin, not on paper: one spray on the wrist, then wait twenty to thirty minutes for the heart notes to appear before you decide. Do not rub your wrists together, as rubbing speeds up the top notes and changes their order.',
            'Try no more than two or three fragrances in one session, because your nose adapts quickly. If you are buying something new, start with a small size to test, then move to a larger bottle once you know it suits you through the day.',
            'In the end, the right fragrance is the one that feels right to you first. Useful feedback comes from someone standing close to you, not from across the room.',
        ]),
    dict(
        slug='make-your-perfume-last-longer',
        title_ar='كيف تجعل عطرك يثبت أطول',
        title_en='How to make your fragrance last longer',
        desc_ar='خطوات عملية لحفظ العطر واستخدامه بطريقة تجعل رائحته تبقى أطول على الجلد.',
        desc_en='Practical steps for storing and applying fragrance so it stays longer on the skin.',
        body_ar=[
            'الحفظ أهم من كل شيء. العطر يتأثر بالضوء والحرارة والهواء، فاحفظ الزجاجة في مكان جاف بعيد عن الشمس، ويفضل في علبتها الأصلية. الحمام ليس مكانًا مناسبًا لأنه متقلب الحرارة والرطوبة.',
            'ضع العطر على بشرة رطبة قليلًا بعد الاستحمام أو بعد كريم غير معطّر، لأن الترطيب يساعد الرائحة على الثبات. البشرة الجافة تُطلق العطر أسرع من البشرة المرطبة.',
            'أماكن الرش المناسبة هي نقاط النبض: المعصمان، خلف الأذنين، وأسفل الرقبة. الرش على الملابس يجعل الرائحة تبقى أطول لكنه قد يترك أثرًا على بعض الأقمشة، فاختبره أولًا على قطعة لا تمانع فيها.',
            'لا تفرك العطر بعد رشه، ولا ترشّه من مسافة قريبة جدًا. المسافة المناسبة من عشرة إلى خمسة عشر سنتيمترًا تعطي انتشارًا أفضل وتوزيعًا أنعم.',
            'وأخيرًا، تغيّر رائحة العطر على كل شخص حسب كيمياء جلده، لذلك ما يثبت عند شخص ساعة قد يثبت عند غيره نصف يوم. هذه طبيعة العطور وليست عيبًا في الزجاجة.',
        ],
        body_en=[
            'Storage matters more than anything. Fragrance reacts to light, heat and air, so keep the bottle in a dry place away from sunlight, ideally in its original box. A bathroom is a poor choice because its heat and humidity swing.',
            'Apply on slightly damp skin after a shower, or after an unscented moisturiser, because hydration helps the scent last. Dry skin releases fragrance faster than moisturised skin.',
            'The right places are pulse points: wrists, behind the ears and the base of the neck. Spraying on clothes makes the scent last longer, but it can mark some fabrics, so test it on a piece you do not mind.',
            'Do not rub the fragrance after spraying, and do not spray from very close. Ten to fifteen centimetres gives better diffusion and a softer distribution.',
            'Finally, a fragrance smells different on every person because of skin chemistry, so what lasts an hour on one person may last half a day on another. That is how perfume works, not a fault in the bottle.',
        ]),
    dict(
        slug='perfume-concentration-explained',
        title_ar='تركيز العطر: ما الفرق بين البارفان والتواليت',
        title_en='Perfume concentration: parfum, eau de parfum and eau de toilette',
        desc_ar='شرح مبسّط لدرجات تركيز العطر والفرق بينها في الثبات والحجم والسعر.',
        desc_en='A simple explanation of fragrance concentrations and how they differ in strength, size and price.',
        body_ar=[
            'درجة التركيز تعني نسبة الزيوت العطرية في السائل. كلما زادت النسبة زادت كثافة الرائحة وثباتها، وقلّت الحاجة إلى رشّات كثيرة.',
            'البارفان (Parfum) أعلى الدرجات تركيزًا، ويُستخدم بكميات صغيرة ويبقى أطول. أو دو بارفان (Eau de Parfum) أخف قليلًا وأكثر انتشارًا في الاستخدام اليومي. أو دو تواليت (Eau de Toilette) أخف وأكثر انعاشًا، ويحتاج رشّات أكثر خلال اليوم. أما الكولونيا فهي الأخف والأقصر ثباتًا.',
            'التركيز لا يعني الجودة. عطر بتواليت مصنوع من مواد جيدة قد يكون أجمل من بارفان رديء. المهم هو توازن النفحات وسرعة تطورها على الجلد.',
            'درجة التركيز تفسّر أيضًا فرق السعر بين الأحجام: الزجاجة الأعلى تركيزًا تحتاج زيوتًا أكثر، فتكلفتها أعلى. ولذلك قد تكون الزجاجة الصغيرة من تركيز عالٍ أفضل قيمة من زجاجة كبيرة من تركيز منخفض.',
            'عند الشراء، اسأل عن التركيز قبل السعر، لأن مقارنة عطرين بسعرين مختلفين دون معرفة التركيز مقارنة غير عادلة.',
        ],
        body_en=[
            'Concentration means the share of perfume oil in the liquid. The higher the share, the denser and longer-lasting the scent, and the fewer sprays you need.',
            'Parfum is the highest concentration, used in small amounts and lasting longest. Eau de parfum is slightly lighter and more diffusive for daily wear. Eau de toilette is lighter and fresher, and needs more sprays through the day. Cologne is the lightest and shortest lived.',
            'Concentration is not quality. A well-made eau de toilette can smell better than a poor parfum. What matters is the balance of notes and how they unfold on skin.',
            'Concentration also explains the price gap between sizes: a stronger bottle needs more oil, so it costs more. That is why a small bottle of a high concentration can be better value than a large bottle of a low one.',
            'When buying, ask about concentration before price, because comparing two fragrances by price alone is not a fair comparison.',
        ]),
]

STYLE = ('body{margin:0;background:#0d0b06;color:#F4EFE6;font-family:"IBM Plex Sans Arabic",Tahoma,"Segoe UI",Arial,sans-serif;line-height:2;-webkit-text-size-adjust:100%}'
         'main{max-width:680px;margin:0 auto;padding:20px 18px 48px}h1{font-size:28px;font-weight:700;margin:18px 0 10px;color:#E8D5A3}h2{font-size:20px;color:#E8D5A3;margin:26px 0 6px}'
         'p{margin:12px 0;font-size:18px;font-weight:500;color:#F7F2E8}a{color:#C9A96A}a:focus-visible{outline:2px solid #C9A96A;outline-offset:3px}'
         '.back-home{display:inline-flex;align-items:center;min-height:44px;text-underline-offset:3px}.back-home:focus-visible{outline:2px solid #C6A15B;outline-offset:3px}@media (prefers-reduced-motion:no-preference){main>*{animation:pgRise .55s cubic-bezier(.2,.8,.25,1) backwards}main>*:nth-child(2){animation-delay:.05s}main>*:nth-child(3){animation-delay:.1s}main>*:nth-child(4){animation-delay:.15s}main>*:nth-child(n+5){animation-delay:.2s}@keyframes pgRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}}.card{transition:transform .35s ease,border-color .35s ease,box-shadow .35s ease}.card:hover,.card:focus-visible{transform:translateY(-3px);border-color:rgba(198,161,91,.55);box-shadow:0 18px 34px -20px #000}nav a{display:inline-flex;align-items:center;min-height:44px}'
         '.lede{color:#c9bfa6;font-size:16px}.card{display:block;padding:16px;border:1px solid rgba(201,169,106,.25);border-radius:14px;margin:14px 0;text-decoration:none;color:inherit}'
         '.card b{display:block;color:#E8D5A3;font-size:18px;margin-bottom:4px}.card span{color:#c9bfa6;font-size:15px}'
         'nav{display:flex;flex-wrap:wrap;gap:10px 18px;margin:26px 0;padding-top:16px;border-top:1px solid rgba(201,169,106,.25)}'
         '.btn{display:inline-block;margin-top:14px;padding:12px 22px;border-radius:12px;background:#1f9d55;color:#fff;font-weight:700;text-decoration:none}')

def page(title_ar, title_en, desc, url, body, extra_head='', ld=None):
    return '''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/png" href="../favicon.png">
<title>%(t)s | فريد للعطور</title>
<meta name="description" content="%(d)s">
<link rel="canonical" href="%(u)s">
<meta property="og:type" content="article"><meta property="og:title" content="%(t)s | فريد للعطور"><meta property="og:description" content="%(d)s"><meta property="og:url" content="%(u)s">
<script type="application/ld+json">%(ld)s</script>
%(xh)s<style>%(css)s</style></head>
<body><main><p><a class="back-home" href="../" data-en="&larr; Fareed Perfumes">&rarr; فريد للعطور</a></p>
<h1 data-en="%(ten)s">%(t)s</h1>
%(body)s
<a class="btn" href="https://wa.me/201121025926" data-en="Ask on WhatsApp">اسأل على واتساب</a>
<nav aria-label="مجلة العطور" data-enl="Scent Journal"><a href="./" data-en="Scent Journal">مجلة العطور</a><a href="../policies/shipping.html" data-en="Shipping">سياسة الشحن</a><a href="../policies/payment.html" data-en="Payment">الدفع</a></nav></main>
<script>try{if(localStorage.getItem("fp_lang")==="en"){var h=document.documentElement;h.lang="en";h.dir="ltr";[].forEach.call(document.querySelectorAll("[data-en]"),function(x){x.textContent=x.getAttribute("data-en")});var n=document.querySelector("nav");if(n)n.setAttribute("aria-label",n.getAttribute("data-enl"));document.title="%(ten)s | Fareed Perfumes"}}catch(e){}</script></body></html>
''' % dict(t=e(title_ar), ten=e(title_en), d=e(desc), u=url, body=body, css=STYLE, xh=extra_head, ld=(ld or {}).replace('</', '<\\/') if isinstance(ld, str) else '')

urls = []
for a in ARTICLES:
    url = BASE + 'journal/%s.html' % a['slug']
    body = ''.join('<p data-en="%s">%s</p>' % (e(en), e(ar)) for ar, en in zip(a['body_ar'], a['body_en']))
    body = '<p class="lede" data-en="%s">%s</p>' % (e(a['desc_en']), e(a['desc_ar'])) + body
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'Article',
                     'headline': a['title_ar'], 'inLanguage': ['ar', 'en'],
                     'description': a['desc_ar'], 'url': url,
                     'publisher': {'@type': 'Organization', 'name': 'فريد للعطور | Fareed Perfumes', 'url': BASE},
                     'mainEntityOfPage': url}, ensure_ascii=False)
    open(os.path.join(outdir, a['slug'] + '.html'), 'w', encoding='utf8').write(
        page(a['title_ar'], a['title_en'], a['desc_ar'], url, body, ld=ld))
    urls.append(url)

cards = ''.join('<a class="card" href="%s.html" data-en="%s"><b data-en="%s">%s</b><span data-en="%s">%s</span></a>'
                % (a['slug'], e(a['desc_en']), e(a['title_en']), e(a['title_ar']), e(a['desc_en']), e(a['desc_ar'])) for a in ARTICLES)
idx_ld = json.dumps({'@context': 'https://schema.org', '@type': 'Blog', 'name': 'مجلة العطور | فريد للعطور',
                     'url': BASE + 'journal/', 'inLanguage': ['ar', 'en']}, ensure_ascii=False)
open(os.path.join(outdir, 'index.html'), 'w', encoding='utf8').write(
    page('مجلة العطور', 'Scent Journal',
         'مقالات قصيرة عن اختيار العطر وحفظه ودرجات التركيز.',
         BASE + 'journal/', cards, ld=idx_ld))
urls.insert(0, BASE + 'journal/')

sm_path = os.path.join(root, 'sitemap.xml')
sm = open(sm_path, encoding='utf8').read()
import re as _re
sm = _re.sub(r'\s*<url>\s*<loc>[^<]*/journal/[^<]*</loc>.*?</url>', '', sm, flags=_re.S)
add = ''.join('  <url>\n    <loc>%s</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.4</priority>\n  </url>\n' % u for u in urls)
sm = sm.replace('</urlset>', add + '</urlset>')
open(sm_path, 'w', encoding='utf8').write(sm)
print('journal pages', len(urls))
