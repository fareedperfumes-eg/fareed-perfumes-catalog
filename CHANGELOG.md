## 2026-12-11 (3) — 2.1.0 — الصفحة اتقسمت لملفات، والريبو اتنضف، والإصدار بقى واحد

- `index.html` كان ٥٣٠ كيلوبايت: ٢١ بلوك `<style>` و٣٢ بلوك `<script>` جوّه الصفحة. الستايلات بقت في `assets/site.css` بنفس ترتيبها، والكود اتقسم على ٢٢ ملف باسم واضح في `assets/js/` (catalog, cart-checkout, owner-panel, reviews-analytics, lux-motion...)، كل ملف بيتحمّل في مكانه الأصلي وبنفس الترتيب. الصفحة نفسها بقت ٧٣ كيلوبايت، والماركب والتسلسل زي ما هما بالحرف.
- مفيش سطر كود اتغير أو اتسمى من جديد؛ الكود اتنقل بس. الدليل: الصفحة قبل وبعد طلعت **نفس البكسل بالظبط** عند عرض ٣٩٠ و٧٦٨ و١٢٨٠ (٠ بكسل مختلف)، وكمان الفلوز الحقيقية اتجربت على النسخة المبنية: الكتالوج بيفتح، وصفحة العطر بتفتح بسعرها، والإضافة للسلة شغالة، وإجمالي السلة مظبوط، والمراجعة بتفتح، وبانل المالك بيفتح الحاسبة.
- اللي بيقرا الصفحة من برّه (الاختبارات، سكريبتات التوليد) بقى بيقراها زي المتصفح: `scripts/page-source.mjs` و`scripts/page_source.py` بيرجّعوا الـ HTML ومعاهم الـ CSS والـ JS في مكانهم. عشان كده `tests/smoke.js` و`acceptance.js` و`en_audit.js` و`seed-from-catalog.mjs` و`snapshot-catalog.mjs` و`gen_noscript.py` و`gen_product_pages.py` فضلوا شغالين زي ما هم.
- تنضيف: ٦ ملفات اتشالت لأن مفيش حاجة بتشاور عليها في الصفحة ولا في الستايل ولا في الكود ولا في الداتا ولا في الـ worker ولا في الحاسبة ولا في أي commit في التاريخ: خمس صور من دفعة الهيرو القديمة (اللي بتتعرض فعلاً ستة غيرهم) وسكرين شوت `images/catalog-products.png`. المجموع ١ ميجا. صور المنتجات اللي مش مستخدمة **ما اتشالتش** لأن ممكن تكون تابعة لصنف متوقف في قاعدة البيانات.
- الإصدار: بقى في مكان واحد. `assets/js/version.js` فيه `SITE_V='2.1.0'`، و`v.json` فيه نفس الرقم، والاختبار بيفشل لو اختلفوا. تعليقات v12.1/v12.9/v12.10 اللي كانت مبعترة في الكود بقت وصف عادي بدون رقم.
- فحوصات السلامة: 253 نجاح / 0 فشل.

## 2026-12-11 (2) — حركة أعمق: هيدر وصور، وعدّادات بتعد، وشارت بيرسم نفسه
- هيدر «منطقة المالك»: بانر متدرج فيه لوجو المتجر، لمعة ذهبية بتمر عليه، وتلات زجاجات SVG بتطفو بهدوء.
- عدّادات: «رأس المال» و«الربح» بقوا بيعدّوا من صفر للرقم الحقيقي لما الشاشة تفتح، بدل ما يظهروا مرة واحدة.
- شارت بيرسم نفسه: أعمدة لإيراد آخر ٨ بيعات؛ ولو لسه مفيش بيعات، بيعرض قيمة المخزون بالأصناف.
- calc/sw.js: كاش الحاسبة fcalc-v28 ← fcalc-v29، وبعدها ← fcalc-v30 (بلوك الحركة كان اتحط جوه قالب الطباعة فماكانش بيشتغل).

## 2026-12-11 — الحاسبة: إدخال يدوي للصنف + شريط سفلي مش بيركب على بعضه + حركة
- سجل البيع وسجل الشراء: زيادة خيار «✏️ إدخال يدوي» في قائمة الصنف، وتحته خانة اسم الصنف. لو الاسم مش موجود في القوائم، الشراء بينشئ الصنف في مخزونه (زيت / كحول / زجاج / تغليف) بنفس قواعد المتوسط والتكلفة، والبيع بيتسجل باسمه؛ ولو الاسم مطابق لزجاجة جاهزة موجودة، البيع بيخصم منها زي العادي.
- الشريط السفلي: الشريط كان تلات طبقات فوق بعض في نفس ٦٤ بكسل — التبويبات، وشريط «أسعار الموردين محدثة»، وزر «مخزون المتجر». اتظبطوا: التبويبات في مكانها، شريط الأسعار سطر لوحده فوقها، وزر المخزون بقى عنصر خامس جوه الشريط نفسه بدل ما يطفو فوق أول تبويب.
- حركة: انتقال بين الشاشات، عدّاد أرقام بيتحرك، دخول متتابع للكروت والصفوف، نبض لتبويب الشريط النشط، توهج وحركة خفيفة في الهيدر، وتفاعل الضغط على الأزرار — وكلها بتتقفل مع prefers-reduced-motion.
- calc/sw.js: كاش الحاسبة fcalc-v27 ← fcalc-v28.

## 2026-12-07 — أمن: قفل ثغرة التأطير (clickjacking) على صفحة المتجر
- صفحة المتجر بقت ترفض تشتغل جوه إطار: لو حد حمّلها في iframe من موقع تاني، بتحاول تطلع الصفحة الأم لنفسها، ولو المتصفح منعها بتختفي خالص (مفيش محتوى يتنقر عليه).
- السبب: GitHub Pages مش بيسمح بهيدرز HTTP، وframe-ancestors مش شغال في meta، فالحماية اتعملت جوه الصفحة نفسها.
- مفيش تغيير في الشكل أو السلوك للزائر العادي. فحوصات السلامة: 251 نجاح / 0 فشل.
- الحد المعروف: ده مش هيدر؛ الحماية الكاملة بهيدر (X-Frame-Options / frame-ancestors) محتاجة استضافة بتسمح بالهيدرز.

## 2026-12-07 — أمن الـAPI: قفل تعداد العملاء وكتم بيانات العميل
- `/api/loyalty/lookup`: بقى يرد برد واحد ثابت `{ok:true}` لأي رقم (مفيش أي قراءة من قاعدة البيانات، ولا كشف لعدد الطلبات ولا وجود الرقم)، مع rate limit ١٠ طلبات في الدقيقة لكل IP. خصم الولاء الحقيقي لسه بيتحسب على السيرفر جوه `POST /api/orders`.
- `POST /api/orders`: بقى `ON CONFLICT (phone) DO NOTHING` — الأوردر الجديد بيسجل الاسم والعنوان اللي اتكتبوا في الفورم في صف الأوردر نفسه، ومش بيكتب فوق بيانات عميل محفوظ. صف `customers` بيتغير من العميل نفسه بس.
- الـworker اتنشر: version 7977499d.

## FAREED 3.0 — 2026-12-04
- المرحلة 1: إزالة رابط لوحة التحكم وزر المالك من الواجهة العامة، فحص Origin ضد CSRF في الأدمن، 4 صفحات سياسات حقيقية (policies/)، كتالوج وأسئلة شائعة داخل noscript للـSEO، دمج قسمي الرائحة والفئة في قسم واحد بتابين، twitter:card كبير، زر القائمة "اطلب على ذوقك".
- المرحلة 2: الهوية البصرية: متغيرات تصميم (ألوان وخطوط ومسافات وزوايا وظلال)، الخطوط Reem Kufi + IBM Plex Sans Arabic + Cormorant Garamond، لوحة الألوان المحددة (#0d0b06 / ذهبي شمبانيا / عاجي #F4EFE6)، grain خفيف جدًا، حدود ذهبية 1px، والشعار "كُن فريداً.. واترك أثراً" مرتين فقط (الهيرو والـCTA). مفيش تغيير في الأسعار أو بيانات المنتجات أو رقم واتساب.
- المرحلة 3: حركة: reveal بـ blur وإزاحة 30px، خط ذهبي في الـpreloader، tilt للكروت، أزرار الهيرو magnetic، fly-to-cart مع نبض للسلة، parallax للهيرو، وكلها تتقفل مع reduced-motion.
- المرحلة 4: أرقام متحركة حقيقية (30% / عدد العطور من الكتالوج / 3 أيام / 4 إزايز)، صفحة قصتنا، "يبدأ من" على كروت الروائح والفئات، lightbox لصور المنتج.
- المرحلة 5: السلة: drawer جانبي على الديسكتوب، حفظ بيانات الشحن على الجهاز (ممكن تتمسح)، خيار "الطلب ده هدية" مع نص كارت الإهداء في رسالة الواتساب.


## v12.26 — 2026-12-03
- الطلب بقى في أول الموقع: قسم "اطلب على ذوقك" فوق الهيرو مباشرة — العميل يختار من الأول برفيوم ولا زيت خام، من غير ما ينزل تحت خالص.
- برفيوم: يختار العطر وبعدين الحجم — تستر 10 ملي (سعر التستر المكتوب على كل عطر)، كارت 20 ملي (قلم)، بخ 20 ملي بألوانه، أو ازازة 30 / 55 / 110 ملي (عادية شفافة أو فخمة + علبة). السعر يظهر فورًا من بيانات الكتالوج، والأسعار النطاق بتظهر "يبدأ من". الكارت والبخ بيتسعّروا بقاعدة التكلفة ×2.5 للعطور اللي سعر زيتها مسجل في الحاسبة.
- زيت خام: يختار الزيت (المسكات الخمسة + الزيوت اللي سعر الكيلو بتاعها مسجل) وبعدين التولة — بلية 3.5 / 10 / 15، تولة فخمة 12 جم، أو قلم 20 ملي غطاء أبيض — والسعر يظهر فورًا (زيت + ازازة ×2.5 مقفول لأقرب 5، نفس أرقام الحاسبة بالظبط).
- كل بنود التولات والكروت والبخ بقت بتتضاف للسلة بسعرها الحقيقي وتكمل طلب واتساب العادي. اتشالت كل عبارات "السعر بيتأكد على واتساب" وأزرار "اسأل على واتساب" من الأقسام دي — مفيش سعر مخترع: اللي ملوش مصدر سعر مش معروض أصلاً.
- تصحيح صورتي كروت الأشكال: الأساسي بقى الزجاجة المستطيلة بغطاء أسود عادي، وبيضاوي بكرة بقت الزجاجة البيضاوية بالكورة (كانوا معكوسين).
- الحاسبة: قائمة تولات المسك في تبويب ⚗️ اتنظمت — كل نوع مسك سطر واضح باسمه ومورده، وتحته 3 خانات متظبطة (تكلفة / البيع / أقل سعر)، وكل مقاس تحت عنوان لوحده. مفيش أي تغيير في الأسعار أو البيانات.
- calc/sw.js: كاش الحاسبة fcalc-v11 ← fcalc-v12.
- فحوصات السلامة بقت 152.

## v12.20.3 — 2026-12-02
- إزالة منتجين من الموقع بطلبه: الأحمر الجريء (مش متعرف عليه عنده) وسكسي لينل (مفيش أصل مسجل ليها) — اتشالوا من الكتالوج ومن البيانات المنظمة (JSON-LD). الكتالوج بقى 101 منتج.

## v12.20.2 — 2026-12-02
- قاعدة التسعير الجديدة: كل سعر محسوب من التكلفة = التكلفة × 2.5 (بدل ×2)، مقفول لأقرب 5 ج لفوق. أسعار الكتالوج الحالية (103 منتج) زي ما هي — هو اللي حددها.
- الحاسبة: المضاعف الافتراضي بقى 2.5 (إعدادات + الهجرة S.v82 بتحوّل المحفوظ من 2 لـ 2.5)، وزراير المضاعف بقت بخطوة 0.25 (2، 2.25، 2.5، 2.75، 3) مع خانة مضاعف حر.
- الحاسبة: تبويب جديد "⚗️ تولات" — جدول تولات المسك (بودر/رمان/فراولة/جورجينا × بلية 3.5/10/12/15 + تولة فخمة 12 جم) بسعر البيع المحسوب بالمضاعف الحالي، ومع كل سعر "أقل سعر" (حد أدنى = التكلفة × معامل الحد الأدنى، زي البرفان بالظبط). الجدول بيتأثر لحظيًا بأي مضاعف يجربه.
- الحاسبة: زجاجة 20 مل بناتي فخم = 17.5 ج (فارغة، مؤكد — بدل 70/75 المعلّم).
- الموقع: صورة شكل "مخطط" الرئيسية بقت اللقطة الفخمة الكاملة (الزرقاء على الحرير الأسود بلوجو فريد) بدل المقرومة، وكل صور الأشكال الرئيسية بقت تظهر الزجاجة كاملة (contain بدل cover) — الصور الواقعية المقرّبة فضلة جوه الزوم.

## v12.20.1 — 2026-12-02
- الحاسبة: تعديل أسعار في جرد الفوارغ بقواعده الأخيرة — التولات فوق 5 مل = 10 ج (بلية 15/12/10)، قلم التيستر 20 مل الفخم = 10.83 ج (دستة 130)، التولة الفخمة 12 جم = 29.17 مؤكدة (دستة 350)، وزجاجة 20 مل بناتي = 70 أو 75 للقطعة (معلّمة لحد تأكيده). اتضاف قلم 20 مل غطاء أبيض (فاضي 10 ج) برصيد غير مسجل.

## v12.20 — 2026-12-02
- الحاسبة (v8): قسم جديد "جرد الفوارغ" (🗃) فيه 30 صنف من جرد الفوارغ بتاع النهارده: زجاج عادي وفخم، بودي أويل، تعتيق، بلية وتولات، تسترات، كروت وشنط — بالرصيد وتكلفة القطعة وزراير ＋/− مسجّلة في الحركات. الأصناف اللي سعرها مش متأكد عليها شارة "السعر يحتاج تأكيد" (عبوة أو تولة مجهولة السعر = ٨ ج افتراضي لحد ما يصحح).
- الجاهز في الحاسبة: خانة "تاريخ التجهيز" لكل زجاجة مع عمر التعتيق بالأيام، وزراير ＋/− للعدد مع سبب الخصم (بيع / تصنيع / تالف / تسوية جرد).
- اتضاف للجاهز حسب كلامه: الثائر قلم تيستر 20 مل ×2، الكسندريا 2 قلم تيستر 20 مل، ريد توباكو تستر مربع 10 مل، 3 بودي أويل 50 مل (بربري هير على مسك فراولة، بربري هير على مسك رمان، يارا كاندي على مسك جورجينا)، فيكتوريا سيكرت 55 فخم ×2، فياجرا 55 فخم، ليبر 55 (زجاجة حمرا)، سكاندل على مسك جورجينا 55، كيالي فانيليا 55، جادور 55 فخم، سو سكاندل 30 عادي (معتق من 18/11).
- زيت سو سكاندل (زاميش، 3700 ج/كجم) اتضاف لقائمة الزيوت في الحاسبة.
- sw.js: كاش الحاسبة fcalc-v6 ← fcalc-v7 عشان الأجهزة تاخد النسخة الجديدة.

## v12.19 — 2026-12-02
- صور حقيقية جديدة لأشكال الإزاز (33 صورة من الدفعة 5): مخطط (10)، كريستال مضلع (7)، الأساسي (12)، بيضاوي بكرة (4). أنضف صورة لكل شكل بقت هي اللي في الاختيار، والباقي في المعاينة الكبيرة. التصنيف بالشكل الظاهر، مفيش أسماء من صاحب المتجر.
- سعر 30 مل (الإزاز الشفاف) اتحسب بالإزاز العادي 9 ج لكل المنتجات اللي بالمعادلة: 212 سكسي رجالي 115، بوس ذا سنت 130، كيالي فانيلا 115، زارا فور هيم 105، عود عماني 110، ورد طائفي 110، اسكيب 110.
- المخمرية اتسمّت مخمرية الفازلين (السعر هيوصل بكرة).

## v12.18 — 2026-12-02
- انفكتوس اتسعّر من 6380 ج/كيلو (بدل 9100) بنفس معادلة الموقع: 30 مل 135 / 200، 55 مل 230 / 295، 110 مل 435 / 500، وتستر 10 مل 50.
- سكسي لينل 30 مل اتسعّر بالإزاز الشفاف العادي (9 ج) بدل الفخم (33 ج): 70 / 140. الإزاز الشفاف العادي 30 مل = 9 ج، والفخم 30 مل = 33 ج. ده بيحل مشكلة إن 30 مل كان أغلى من 55 مل.
- ليمونستي وجولدن كلاسيك اتشالوا خالص (مش أصناف عنده). بقى عندنا 103 عطر.
- كريم جسم بقى عليه "قريبًا". المخمرية سابناها زي ما هي لحد ما يبعت سعر مخمرية الفازلين.
- شارة "جديد" بقت على آخر 6 عطور.
- رسالة الطلب على واتساب: سطر لكل صنف بالشكل "اسم فريد (اسم العطر الأصلي) · المقاس · نوع الزجاجة · السعر"، مع الشكل المميز (+الزيادة) والكمية لو أكتر من 1، والإجمالي في الآخر، وتحية مهذبة في الأول.
- اختيار شكل الزجاجة في السلة: صور الأشكال أكبر، وزرار تكبير (⤢) على كل شكل بيفتح معاينة كبيرة بصور الأشكال الحقيقية.

## v12.17 — 2026-12-02
- صورة بوس ذا سنت وصورة سكسي لينل (من دفعة الصور الأولى) بدل صورة قريبًا. كارت سكسي لينل فيه نص "%0" غير واضح وكارت بوس مكتوب عليه 20ML-100ML، وهيتبدلوا لما يوصل نسخ نظيفة منه.

## v12.16 — 2026-12-02
- دفعة صور 4: 20 كارت إعلان فريد اتضافوا على العطور (6 صور رئيسية: إيماجينيشن، مضاوي، هيام ببرهير، زهرة الحدائق جوتشي فلورا، لاكوست إسنشيال، كيالي فانيلا. و14 شريحة إضافية في المعرض (فيها نسخ تانية من نفس الكارت): غنج، 3G، كريزي لاف، زارا فور هيم، مون سباركل، لاكوست وايت، ريد توباكو، لو مال إكسير، اسكيب، ياقوت، عنبر).
- صورة المخمرية الحرير بقت صورة صيغة "مخمرية".
- 31 صورة زجاجة اتضافت في أشكال الإزاز، و2 كيس أسود بلوجو فريد في صورة الكيس.
- مش متضاف: صورة فيها غلط FEREUMES، لابلات الرول-أون فيها أخطاء إملائية ورقم، كروت إعلان فيها أسعار مكتوبة، وصور محتاجة تأكيد منه.

## v12.15.3 — 2026-12-02
- تسعير 9 عطور كانت بدون سعر في "أحدث الإضافات" بقاعدة التكلفة ×2 من قوائم الموردين (أعلى سعر للزيت عبر القوائم): 212 سكسي رجالي، بوس ذا سنت، كيالي فانيلا، زارا فور هيم، سكسي لينل، عود عماني، ورد طائفي، اسكيب، انفكتوس — أسعار 30/55/110 مل + تستر 10 مل.
- إعادة تصميم أزرار الاختيار (الصيغة/المقاس/شكل الزجاجة): شكل مطفي أبيض قديم اتستبدل بتدرج عاجي دافئ بحواف ذهبية وظل ناعم يليق بالثيم الفاخر، في الفاتح والداكن.
- ليمونستي وجولدن كلاسيك اتسابوا بدون سعر: الزيت مش موجود في أي قائمة موردين.

# سجل الإصدارات | Changelog

## v12.11 (2026-12-02)
- Owner photo batch 1: 47 of 94 product cards now use his real product photos (assets/img/his/<slug>.webp, converted to webp <=250KB). Where a product had several versions the realistic product shot is the card image; poster/framed-card variants skipped (single-image card design). Remaining 47 products keep their current images until he sends the next batch. Unmatched/new-product photos flagged separately, not placed.
- Fragrance-note audit across all 94 products against documented note pyramids of the original fragrances (Fragrantica/Parfumo/brand sources, owner-referenced fragranticarabia.com as cross-reference): 30 products had notes that contradicted or missed the documented composition and were corrected (e.g. Angel's Share -> cognac/cinnamon/vanilla; Dior Homme Intense -> lavender/iris/cedar; Asad -> black pepper/tobacco/vanilla). 24 more verified already accurate; the rest keep his data where no documented original exists. Every product keeps the full detail set (notes + who it suits + when worn + personality). 6 new smoke tests (107 total).

## v12.10 (2026-12-02)
- On-site checkout bound to the live orders API, gated on the backend orders flag (off in production): the review step gains a "confirm order on the site" button only when the backend says ordering is enabled. Items map by Arabic name to live catalog slugs, sizes via SZL (30/55/110) and tiers to the server values reg/lux; prices, coupons, loyalty and totals are all computed server-side. Bottles with a special shape or range-priced items stay WhatsApp-only so every site order is priced exactly. COD is the only payment method exposed; deposit and transfer stay hidden until shipping fees and payment details go public. Success screen shows the order number and total; orders_disabled mid-session gracefully hides the button and keeps the WhatsApp path. WhatsApp remains the primary order channel everywhere. 9 new smoke tests (101 total).

## v12.9.1 (2026-12-02)
- Analytics beacons switched to keepalive fetch with a text/plain sendBeacon fallback: the old beacon-first order silently dropped events in some browsers, so visits and cart events never reached the backend. No behavior change otherwise.

## v12.9 (2026-12-02)
- Storefront wired to the live backend (fareed-store-api): product modal now shows approved customer reviews (average stars + latest 6) and a review form (stars + text, server-moderated before publishing). Anonymous analytics beacons (visit / product_view / add_to_cart / search / cart_abandon) feed the admin reports; cart-abandon is suppressed when the order is sent to WhatsApp. Product matching by Arabic name against the live catalog (94/94). 10 new smoke tests (92 total).

## v12.7 (2026-12-02)
- Global percentage price adjustment in the owner calculator (tools tab): raise or discount ALL sell prices by a chosen % in one action. Base prices never change - the adjustment is computed on top and resets cleanly. Real-price preview before applying, active-adjustment state shown, action logged. Calculator export carries adj + per-row base sells (sb), and the storefront shows discounts elegantly (old price struck through, effective price highlighted, خصم chip) whenever the feed carries base prices. 8 new smoke tests (82 total).
- Owner calculator payload re-encrypted with the same key/wraps; encryption model untouched.

## v12.6 (2026-12-02)
- Trust & policy pages: policies sheet (shipping 3 days + fees by governorate confirmed on WhatsApp, payment via WhatsApp, no returns or exchanges per owner's policy, truthful privacy note) with footer links, Esc-close, i18n labels, 8 new smoke tests (74 total).

## v12.5 — 2026-12-02

- Accessibility (WCAG 2.2 AA): section headings switched to the AA-passing dark gold on light backgrounds, gold focus-visible outlines on every interactive element, Esc closes sheets/drawer/assistant, labels for search and assistant inputs, alt text for the about image and cart thumbnails, 24px minimum tap target on the coupon remove button.
- DESIGN_SYSTEM.md documents the real tokens, components and rules.

## v12.4a — 2026-12-02

- Coupon system: percent or fixed codes with start/end dates, minimum order, usage cap and on/off. Wired through cart, review step and the WhatsApp order text. Ships with zero codes - real codes get added only when the owner sets them. Final validation moves server-side with the backend.
- Fareed AI upgrade: compares two perfumes side by side, suggests by budget with real prices, recommends by taste via family quick-buttons, explains the 5 real scent families, size guidance, honest coupon answer. Branded "Fareed AI".

## v12.3 — 2026-12-02

- Catalog cards: family + personality line, "جديد" badge on the 8 latest items (catalog order).
- Product detail: family line, quantity stepper, similar perfumes from the same family (real data).
- Filters: "الأحدث" sort, clear-all button, empty state suggests clearing filters.
- Search now covers notes and family names too.
- Living docs added: ARCHITECTURE, OPERATIONS, SECURITY, DEPLOYMENT, TESTING, HANDOVER, SECRETS_INVENTORY.
- 42 smoke tests (12 new). Drive master folder + 8 subfolders created.

## v12.2 - 2026-12-02
- Scroll arrow is now context-aware: near the bottom it flips into a scroll-up arrow back to the top (his request)
- Header controls (language + dark mode) got their definitive home: one compact round-icon group inside the sticky nav, same place on every screen size and in both AR/EN; drawer duplicates removed
- Git flow per the handover protocol: work lands on dev branch, CI tests run there, then merge to main deploys

## v12.1 - 2026-12-02
- Cinematic hero: rotating dark hero with gold overlay, logo, tagline, gradual reveal, dual CTA (اكتشف العطور opens the quiz, تسوق الآن scrolls to catalog), ken-burns + light parallax (reduced-motion safe)
- Real sticky navigation: 5 anchors, search + cart-icon with live count badge, mobile side drawer with language/theme controls
- Homepage sections: لماذا فريد (merged with the real trust facts), مختارة لك (quiz result or favorites, hidden otherwise), أحدث الإضافات (latest by catalog order), تسوّق حسب الرائحة, حسب الفئة (رجالي/نسائية/مشتركة), الأسئلة الشائعة (accordion from the real FAQ answers), final CTA
- Quiz result now persists (fp_qz) to power مختارة لك
- No best-sellers or reviews sections: no real sales/review data, so they stay unpublished per the master prompt rule
- Smoke tests: 16 -> 24 checks

## v12.0 - أداء وبنية احترافية
- استخراج كل صور المنتجات من داخل الصفحة إلى ملفات WebP مستقلة مع تحميل كسول: حجم الصفحة نزل من 7.5 ميجا إلى أقل من 0.5 ميجا، والصور بتتحمل عند الحاجة بس.
- إضافة canonical وog:image وrobots.txt وsitemap.xml لمحركات البحث.
- تنظيم المستودع: .gitignore ومجلد tests وفحوصات سلامة تلقائية.
- GitHub Actions: الاختبارات تعمل قبل كل نشر، ومفيش نشر لو الاختبارات فشلت.

## v7.9 — 2026-12-01
- تصحيح رد البوت على سؤال المقاسات: بقى "30 و55 و110 مل" بدل "30 و50 و100 مل".
- مفيش أي تغيير تاني: نفس الأسعار ونفس زيادة الشكل (+10 على 55 و+18 على 110).

## v7.8 — 2026-12-01
- تصحيح أسماء المقاسات: 55 مل و110 مل بدل 50 و100 (30 مل كما هو).
- زيادة الشكل بقت فرق تكلفة الزجاجة عن الأساسي: +10 ج.م على 55 مل و+18 ج.م على 110 مل، لكريستال ومخطط وبيضاوي.
- الضغط على شكل الزجاجة يختاره ويحدّث الإجمالي فوراً بدون نافذة تأكيد.
- تحديث السلة، المراجعة، ورسالة الواتساب بالأرقام الجديدة.

## v7.7 وما قبلها
- نسخ داخلية سابقة للكتالوج (تخطيط، صور، وطريقة الطلب) قبل تثبيت المقاسات والأشكال.

---

## v7.9 — 2026-12-01 (English)
- Fixed the chat bot's size answer to "30, 55 and 110 ml" (was 30 / 50 / 100).
- Nothing else changed: same prices, same shape surcharge (+10 at 55 ml, +18 at 110 ml).

## v7.8 — 2026-12-01 (English)
- Size labels corrected to 55 ml and 110 ml (was 50 / 100). 30 ml stays basic only.
- Shape surcharge now equals the bottle cost difference over the basic bottle: +10 EGP at 55 ml and +18 EGP at 110 ml, for crystal, ribbed and oval shapes.
- Tapping a bottle shape selects it and updates the total immediately, no confirmation dialog.
- Cart, review step and the WhatsApp order text updated with the new numbers.

## v8.2
- Prices now refresh automatically from fc-app/catalog-prices.json (daily sync). Shows last price update date.
