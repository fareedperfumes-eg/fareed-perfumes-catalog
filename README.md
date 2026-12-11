<div align="center">
  <img src="images/logo.png" alt="Fareed Perfumes" width="110">
  <h1>فريد للعطور · Fareed Perfumes</h1>
  <p><strong>كتالوج العطور</strong> — عطور شرقية فاخرة بأسعار واضحة</p>
  <p><a href="https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/">عرض الكتالوج مباشرة · View the live catalog</a></p>
</div>

![واجهة الكتالوج](images/catalog-home.png)

## عن المشروع | About

كتالوج عطور كامل في ملف واحد يعمل على الموبايل والكمبيوتر، بواجهة عربية من اليمين للشمال بتصميم أسود وذهبي.
العميل يختار العطر، المقاس، وشكل الزجاجة، والسعر الإجمالي يتحدّث فوراً، ثم يراجع الطلب ويكتب بيانات الشحن، ويطلع نص طلب جاهز للإرسال على واتساب.

A single-file perfume catalog for mobile and desktop, Arabic right-to-left, black and gold. The customer picks a fragrance, a size and a bottle shape; the total updates instantly, then the order goes through review, shipping details and a ready-to-send WhatsApp message.

- يعمل بدون إنترنت بعد فتحه، وبدون أي مكتبات خارجية غير خطوط جوجل.
- لا يحتاج سيرفر ولا قاعدة بيانات: ملف HTML واحد.

## طريقة التشغيل | How to run

**أونلاين:** افتح [الرابط المباشر](https://fareedperfumes-eg.github.io/fareed-perfumes-catalog/).

**محلياً:**

```bash
git clone https://github.com/fareedperfumes-eg/fareed-perfumes-catalog.git
cd fareed-perfumes-catalog
python3 -m http.server 8080
# then open http://localhost:8080
```

أو ببساطة افتح `index.html` بالضغط المزدوج عليه.

## المقاسات والأشكال | Sizes and bottle shapes

| المقاس | الزجاجة الأساسية | كريستال مضلع | مخطط | بيضاوي | زيادة الشكل |
|---|---|---|---|---|---|
| 30 مل | ✔ فقط | — | — | — | — |
| 55 مل | ✔ | ✔ | ✔ | ✔ | +10 ج.م |
| 110 مل | ✔ | ✔ | ✔ | ✔ | +18 ج.م |

زيادة الشكل تُحسب كفرق تكلفة الزجاجة عن الزجاجة الأساسية، وتُضاف على سعر العطر عند اختيار الشكل.
The shape surcharge is the bottle cost difference over the basic bottle, added to the fragrance price when a shape is chosen.

![الأشكال والمقاسات](images/catalog-shapes.png)

## بنية المشروع | Project structure

```
fareed-perfumes-catalog/
├── index.html            # الكتالوج كامل: الصفحة اللي بتفتح للعميل، والـ CSS والـ JS جوّاها
├── stock-sizes.js        # مقاسات الزجاجات، ملف منفصل بيتحمّل مع الصفحة
├── assets/
│   ├── img/              # صور الموقع (٣٩٣ صورة)
│   ├── audio/            # مقطع صوتي واحد للخلفية
│   └── fp-analytics.js   # تتبع الزيارات، بيتحمّل بعد الصفحة
├── data/                 # shipping.json · offers.json · jokers.json
├── calc/                 # الحاسبة: index.html لودر + payload.bin مشفّر (build مش مصدر)
├── worker/src/           # API المتجر على Cloudflare: index.js · pricing.js · feed.js · admin_ui_v2.js
├── supabase/             # مخطط قاعدة البيانات والبذور
├── scripts/              # سكربتات التوليد والفحص
├── tests/                # فحوصات
├── docs/                 # API · DATABASE · خطط ومراحل
├── p/                    # ١٠٣ صفحة منتج مولّدة
├── journal/              # مقالات المدونة
├── policies/             # سياسات الشحن والدفع والاسترجاع والخصوصية
├── images/               # صور توضيحية للريبو نفسه، مش للموقع
├── catalog-update.json   # تعديلات المنتجات اللي الصفحة بتقراها
├── v.json                # وسم النشر اللي بيتغيّر لكسر الكاش
├── story.html · 404.html · sitemap.xml · robots.txt
└── وثائق: CHANGELOG · ARCHITECTURE · DESIGN_SYSTEM · OPERATIONS · DEPLOYMENT · SECURITY · TESTING · HANDOVER
```

**الملفات اللي الصفحة بتحمّلها فعلاً:** `index.html` بتحمّل `stock-sizes.js`، وبعدها `assets/fp-analytics.js`، وبتقرا `catalog-update.json` و`v.json` و`data/shipping.json`. صور الموقع كلها في `assets/img/`.

**منين بتيجي بيانات المنتجات:** مش مكتوبة جوّا الصفحة. الصفحة بتجيبها من API المتجر (`fareed-store-api`) وبتضيف عليها `catalog-update.json`. يعني تعديل منتج أو سعر بيتم من لوحة الإدارة أو من `catalog-update.json`، مش من `index.html`.

**الحاسبة:** `calc/payload.bin` ملف build مشفّر، مش مصدر. مصدر الحاسبة في ريبو تاني (`fareed-perfumes-calculator`)، فأي تعديل في الحاسبة مش بيحصل من الريبو ده.

The page loads `stock-sizes.js` and then `assets/fp-analytics.js`, and reads `catalog-update.json`, `v.json` and `data/shipping.json`. Site images live in `assets/img/`.

Product data is not written into the page. It comes from the store API (`fareed-store-api`) with `catalog-update.json` layered on top, so products and prices are edited from the admin panel or from that JSON file, not from `index.html`.

`calc/payload.bin` is encrypted build output, not source. The calculator's source lives in the separate `fareed-perfumes-calculator` repo, so the calculator is not edited here.

## الإصدارات | Versions

رقم الإصدار واحد وفي مكان واحد: `assets/js/version.js` فيه `SITE_V`، و`v.json` فيه نفس الرقم (ده اللي الصفحة بتقراه كل شوية عشان تنبّه الزائر إن فيه نسخة جديدة). `tests/smoke.js` بيفشل لو الرقمين اختلفوا، فأي رفع للإصدار بيعدّل الاتنين مع بعض. وأول مدخل في [CHANGELOG.md](CHANGELOG.md) بيحمل نفس الرقم. الإصدار الحالي: **2.1.0**.

The version lives in one place: `assets/js/version.js` holds `SITE_V`, and `v.json` carries the same value (the page polls it to tell visitors a new version is ready). `tests/smoke.js` fails if the two ever drift, so a release bumps both together, and the top [CHANGELOG.md](CHANGELOG.md) entry carries the same number. Current version: **2.1.0**.

## الترخيص | License

المشروع ملك **فريد للعطور**. الكود معروض للاطلاع والتشغيل، وعلامة فريد واسمها وصورها وأسعارها لا يجوز نسخها أو استخدامها تجارياً بدون إذن كتابي. التفاصيل في [LICENSE](LICENSE).

## التواصل | Contact

الطلب من داخل الكتالوج عبر زر «اطلب الآن» أو رسالة واتساب.
Ordering happens inside the catalog through the «اطلب الآن» button or a WhatsApp message.

## ملاحظة أمنية: مفتاح مورد في تاريخ الريبو

المفتاح الذي كان في `worker/src/feed.js` (اسمه `BKH_KEY`) هو **مفتاح مورد** (مشروع البخاري)، منشور في سورس موقع المورد نفسه، ومش مفتاح فريد. ظهر في تاريخ هذا الريبو العام حتى ١١ ديسمبر ٢٠٢٦، واتشال من الكود ومن الريبو (سورس الـworker اتنقل للريبو الخاص). المفتاح مش بتاعنا ومش هنغيّره؛ السطر ده عشان اللي يقرا التاريخ بعد كده ما يفتكرش إنه تسريب بتاعنا.
