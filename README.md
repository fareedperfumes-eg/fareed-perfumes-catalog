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
├── index.html          # الكتالوج كامل (صفحة واحدة، بدون تبعيات)
├── images/             # شعار الكتالوج وصور توضيحية للريبو
├── CHANGELOG.md        # سجل الإصدارات
├── LICENSE             # حقوق الاستخدام
└── README.md
```

## الإصدارات | Versions

آخر إصدار: **v7.9** — التفاصيل في [CHANGELOG.md](CHANGELOG.md).

## الترخيص | License

المشروع ملك **فريد للعطور**. الكود معروض للاطلاع والتشغيل، وعلامة فريد واسمها وصورها وأسعارها لا يجوز نسخها أو استخدامها تجارياً بدون إذن كتابي. التفاصيل في [LICENSE](LICENSE).

## التواصل | Contact

الطلب من داخل الكتالوج عبر زر «اطلب الآن» أو رسالة واتساب.
Ordering happens inside the catalog through the «اطلب الآن» button or a WhatsApp message.
