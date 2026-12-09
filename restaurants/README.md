# مواقع المطاعم — iComputer Urban Tech DZ

تم توليد **40 موقعاً مستقلاً** انطلاقاً من ملف `google (1) (1).xlsx` (تصدير Google Maps)، بنفس أسلوب مواقع المقاهي في مجلد `../sites/`.

## المعاينة
افتح الملف `restaurants/index.html` في المتصفح لتصفح كل المواقع، أو افتح أي مجلد مباشرة:

```
restaurants/restaurant-dar-el-mahroussa/index.html
```

## الحزمة الجاهزة
ملف `restaurants/restaurants-sites.zip` يحتوي على كل المواقع + الفهرس، جاهز للمشاركة أو الرفع.

## البنية
```
restaurants/
├── index.html              ← فهرس المواقع (بحث + تصفية حسب نوع المطبخ)
├── restaurants.json        ← البيانات المنظّمة لكل مطعم
├── README.md
├── assets/
│   ├── promo-bar.css       ← تنسيق الشريط الإعلاني المشترك
│   └── promo-bar.js        ← رسالة واتساب واسم المطعم في الشريط
└── <slug>/index.html       ← موقع مستقل (HTML + CSS + JS مدمج + شريط مشترك)
```

كل موقع يعمل **بدون إنترنت** وبدون أي مكتبة خارجية. الصور عبارة عن رسومات SVG/CSS مدمجة، ويمكن استبدالها بصور حقيقية لاحقاً. الشريط الإعلاني المشترك موجود في `assets/`، لذا أبقِ هذا المجلد بجانب المواقع عند النشر.

## ما يتضمنه كل موقع
- واجهة Hero بهوية بصرية خاصة (6 لوحات ألوان) مع رسم طبق/جرس المائدة.
- تبديل اللغة **FR / AR** مع دعم كامل للاتجاه RTL.
- قائمة أطباق حسب نوع المطبخ (تقليدي جزائري، مأكولات بحرية، بيتزا/أكل سريع، تونسي، فرنسي، متنوع) مع تصفية حسب الصنف: المقبلات، الأطباق، الحلويات.
- اقتباس حقيقي من مراجعات Google + عدد المراجعات + التقييم عند توفره.
- نوع المطبخ، متوسط الفاتورة، أوقات العمل ورابط Google Maps بالبحث بالاسم والعنوان.
- حالة «مفتوح الآن / مغلق» محسوبة من وقت الفتح عند توفره.
- معرض بصري، خريطة توضيحية، وبيانات SEO (JSON-LD بنوع `Restaurant` + Open Graph).

## الشريط الإعلاني (DEMO)
أُضيف شريط أحمر داكن ثابت أعلى **كل** صفحات المطاعم والفهرس، بنفس مبدأ المقاهي:
- شارة **DEMO / موقع تجريبي** + نص متحرك بالفرنسية والعربية يذكر «مطعمك».
- زر WhatsApp أخضر يفتح `https://wa.me/rai.med.elamine` مع رسالة جاهزة تتضمن اسم المطعم تلقائياً.
- الملفات المشتركة: `restaurants/assets/promo-bar.css` و`restaurants/assets/promo-bar.js` (نسخة مكيّفة للمطاعم من قالب المقاهي في `tools/template/`؛ ملفات المقاهي لم تتغير).

## التخصيص
داخل كل ملف `index.html`:
- **النصوص**: عدّل قيم `data-fr` و`data-ar` في نفس العنصر.
- **الألوان**: عدّل متغيرات `:root` في أعلى ملف CSS المدمج.
- **القائمة والأسعار**: عدّل عناصر `.menu-item` أو غيّرها من مولّد المواقع (`tools/generate_restaurant_sites.py`).
- **الصور**: استبدل رسومات SVG بصور حقيقية عبر `<img>` داخل `.gallery-tile`.
- **الهاتف وواتساب**: لا يوجد عمود هاتف في الملف المصدر؛ عند توفر الرقم أضفه في قسم التواصل (سيظهر الزر تلقائياً عند إعادة التوليد بعد تعبئة `phone`/`whatsapp` في `restaurants.json`).

## إعادة التوليد
```powershell
python tools/extract_restaurants.py
python tools/generate_restaurant_sites.py
```

## ملاحظات على البيانات
- الملف المصدر يحتوي على **41 صفاً**؛ صف «Sardines frites - Le Roi de la Loubia» مكرر حرفياً مرتين، فحُذف التكرار وبقي **40 مطعماً فريداً**.
- أعمدة الملف: الاسم، التقييم، عدد المراجعات `(…)`، متوسط الفاتورة، نوع المطبخ، العنوان، نص أوقات العمل، واقتباس المراجعة. لا يوجد عمود هاتف ولا إحداثيات؛ رابط الخريطة يُبنى بالبحث باسم المطعم + العنوان على Google Maps.
- التقييم مفقود لمطعم واحد فقط (Restaurant DARBA casbah)؛ متوسط الفاتورة مفقود لـ13 مطعماً فلا يظهر في مواقعها.
- العنوان مفقود أو عبارة عن «·» لخمسة مطاعم؛ استُخدم «Alger Centre, Alger» كعنوان افتراضي مع رابط الخريطة بالاسم. بعض العناوين في المصدر هي فقط رمز Plus Code (مثل `Q3P6+287`) أو مقطوعة («Voute 71 port d» / «20 Rpe Chasse Loup Laudat») وحُفظت كما هي.
- أوقات العمل في المصدر مقتطفات («Ouvre à 11:00 dim.»)؛ يُستخرج وقت الفتح فقط. عند توفر «Ferme à …» وحده (مطعمان) يُعرض كنص دون حساب حالة مفتوح/مغلق. لا يوجد وقت إغلاق لأي مطعم، لذا حالة الفتح محسوبة من وقت الفتح وحده.
- الاقتباس «Repas sur place» في المصدر خاصية خدمة على Google وليس مراجعة، فلا يُعرض كاقتباس (تظهر عبارة دعوة عامة مكانها). بعض الاقتباسات مقطوعة في المصدر نفسه (مثل «Cuisine simple et généreuse,») وحُفظت كما هي بعد تنظيف علامات التنصيص الشاردة؛ الاقتباس المبتور «"Le» (Restaurant Le Dauphin) أُلغي.
- القائمة والأسعار **إرشادية** (بُنيت حسب نوع المطبخ ونطاق الميزانية في الملف) ويجب تأكيدها مع كل صاحب مطعم قبل النشر النهائي.
- مطعم واحد اسمه بالعربية في المصدر (مطعم باب القصبة للأكلات التقليدية)؛ اسمُه الفرنسي «Restaurant Bab El Kasbah». ومطعم النور عند حسان كُتب بفرنسية وعربية معاً ففُصل الاسمان.

## النشر
- **نشر كل المواقع معاً**: ارفع محتويات `restaurants/` كاملة (بما فيها `assets/`) مع الحفاظ على `index.html` في الجذر.
- **نشر موقع واحد فقط**: ارفع مجلد المطعم + انسخ مجلد `assets/` بجانبه، أو انسخ `promo-bar.css` و`promo-bar.js` داخل مجلد الموقع وعدّل مساري `<link>` و`<script>`.
- **Netlify Drop**: اسحب مجلد `restaurants` إلى [app.netlify.com/drop](https://app.netlify.com/drop).

## جدول المواقع
| الموقع | نوع المطبخ | العنوان | التقييم | المراجعات |
|---|---|---|---|---|
| [Restaurant 2 ème](restaurant-2eme/index.html) | Restaurant algérien | Q3P5+CRQ, 24 Rue Abderrahmane Arbadji | 4,7 | 30 |
| [Dar el soltane](dar-el-soltane/index.html) | Restaurant algérien | Q3P6+287 | 4,1 | 249 |
| [Restaurant Rendez-Vous du Port](restaurant-rendez-vous-du-port/index.html) | Fruits de mer | Voute 71 port d | 4,2 | 44 |
| [Restaurant la Sopa](restaurant-la-sopa/index.html) | Plats familiaux | Q3H5+RQM, Rue Abane Ramdane | 4,5 | 37 |
| [Restaurant DARNA](restaurant-darna/index.html) | Plats familiaux | 15 Rue Abderrahmane Arbadji | 4,6 | 23 |
| [Dar Yemma Casbah](dar-yemma-casbah/index.html) | Restaurant algérien | 6 Rue Larbi Triki | 4,5 | 370 |
| [Dar El Mahroussa](dar-el-mahroussa/index.html) | Restaurant algérien | Q3P6+H26, 04 Rue Said AYADI | 4,7 | 67 |
| [Dar el Chdjour](dar-el-chdjour/index.html) | Restaurant algérien | Q3P5+24J | 4,2 | 58 |
| [Restaurant tunisien Le Marhaba](restaurant-tunisien-le-marhaba/index.html) | Tunisienne | Q3H5+58F, Pl. Emir Abdelkader | 4,7 | 52 |
| [Ka3det zman](ka3det-zman/index.html) | Plats familiaux | La kasbah alger | 5,0 | 2 |
| [Restaurant le musée](restaurant-le-musee/index.html) | Restaurant | Q3G5+MJH, Rue Tanger | 4,2 | 68 |
| [مطعم باب القصبة للأكلات التقليدية](restaurant-bab-el-kasbah/index.html) | Restaurant algérien | Q3P6+JMG, Rue Bab El Oued | 4,7 | 30 |
| [Le Bon Sens, chez Azougli](le-bon-sens-chez-azougli/index.html) | Restaurant de poisson | 19 Rue Ahmed Chaib | 4,7 | 40 |
| [Sapori](sapori/index.html) | Restaurant algérien | 20 Rpe Chasse Loup Laudat | 4,2 | 511 |
| [Restaurant DARBA casbah](restaurant-darba-casbah/index.html) | Plats familiaux | 15 Rue Abderrahmane Arbadji | — | — |
| [Le Repère](le-repere/index.html) | Restaurant algérien | Alger Centre, Alger | 4,0 | 622 |
| [Restaurant du Square Port Said](restaurant-du-square-port-said/index.html) | Restaurant | 11 Bd Ernesto Che Guevara | 4,5 | 72 |
| [Restaurant El Nour Chez Hassen](restaurant-el-nour-chez-hassen/index.html) | Restaurant | Q3G5+XMX, Rue Asselah Hocine | 4,2 | 6 |
| [Restaurant Palais d'Hiver](restaurant-palais-dhiver/index.html) | Plats familiaux | Q3M6+XJJ, Rue AOUA Abdelkader | 4,6 | 7 |
| [And hafa](and-hafa/index.html) | Restaurant algérien | 24a Rue Youghourta | 4,8 | 36 |
| [Restaurant ammi hamid](restaurant-ammi-hamid/index.html) | Restauration rapide | Q2PW+6WP | 4,8 | 32 |
| [Le Petit Pêcheur Baba aarodj Restaurant](le-petit-pecheur-baba-aarodj/index.html) | Fruits de mer | Q3P4+2H | 4,1 | 281 |
| [Restaurant Ennoor](restaurant-ennoor/index.html) | Restaurant algérien | Q3F5+RM8, Rue BENCH | 4,9 | 7 |
| [Dar Bab Azzoun](dar-bab-azzoun/index.html) | Restaurant algérien | 11 rue Bab Azzoun | 4,0 | 170 |
| [Sardines frites - Le Roi de la Loubia](sardines-frites-le-roi-de-la-loubia/index.html) | Restaurant algérien | Alger Centre, Alger | 4,1 | 548 |
| [Restaurant Badis](restaurant-badis/index.html) | Restaurant algérien | Q3P4+6V2, Rue Sidi Driss HAMIDOUCHE | 4,5 | 82 |
| [Restaurant Le Normand](restaurant-le-normand/index.html) | Française | Alger Centre, Alger | 4,1 | 123 |
| [Restaurant la flèche d'or](restaurant-la-fleche-dor/index.html) | Restaurant | 16000 Alger | 4,5 | 11 |
| [Restaurant le Chebek](restaurant-le-chebek/index.html) | Restaurant | N°31 Quai Nord Port d | 4,4 | 17 |
| [Restaurant club des pins](restaurant-club-des-pins/index.html) | Restaurant | station d’essence, N 11 | 4,7 | 3 |
| [Gala club restaurant](gala-club-restaurant/index.html) | Restaurant algérien | Q3G5+JMC, Boulevard M. Ben Boulaid | 4,2 | 42 |
| [RESTAURANT LE PIGALLE ALGER CENTRE](restaurant-le-pigalle/index.html) | Restaurant | Q3F5+XJH | 4,4 | 7 |
| [Sardines Et Kebda Mchermla](sardines-et-kebda-mchermla/index.html) | Restaurant algérien | Q3M5+PM4, Imp. Mustapha BACHA | 4,2 | 39 |
| [Restaurant Bayou](restaurant-bayou/index.html) | Plats familiaux | 7 Rue Ahmed Chaib | 4,2 | 13 |
| [Restaurant - Dar El Baraka](restaurant-dar-el-baraka/index.html) | Maison d'hôtes | Q3P5+QMF Soleil, Unnamed Road | 3,0 | 278 |
| [Restaurant El Safina (Muss)](restaurant-el-safina/index.html) | Restaurant algérien | Q3H5+882, Rue Ahmed Chaib | 5,0 | 4 |
| [Restaurant l'Africa](restaurant-lafrica/index.html) | Restaurant algérien | Q3H5+8C9, Rue Ahmed Chaib | 4,9 | 8 |
| [Cheguevara food](cheguevara-food/index.html) | Pizza | Alger Centre, Alger | 4,0 | 4 |
| [Restaurant Barakat Al Bahr](restaurant-barakat-al-bahr/index.html) | Restaurant | Q3M7+8J3 Lapichri | 3,0 | 2 |
| [Restaurant Le Dauphin](restaurant-le-dauphin/index.html) | Fruits de mer | Alger Centre, Alger | 3,6 | 444 |
