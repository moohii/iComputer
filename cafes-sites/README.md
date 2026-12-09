# مواقع المقاهي — iComputer Urban Tech DZ

تم توليد **32 موقعاً مستقلاً** انطلاقاً من ملف `leads_google_nettoyes.xlsx`.

## المعاينة
افتح الملف `sites/index.html` في المتصفح لتصفح كل المواقع، أو افتح أي مجلد مباشرة:

```
sites/cafe-gold/index.html
```

## الحزمة الجاهزة
ملف `sites/cafes-sites.zip` يحتوي على كل المواقع + الفهرس، جاهز للمشاركة أو الرفع.

## البنية
```
sites/
├── index.html          ← فهرس المواقع (بحث + تصفية)
├── cafes.json          ← البيانات المنظّمة لكل مقهى
├── README.md
├── assets/
│   ├── promo-bar.css   ← تنسيق الشريط الإعلاني المشترك
│   └── promo-bar.js    ← رسالة واتساب واسم المقهى في الشريط
└── <slug>/index.html   ← موقع مستقل (HTML + CSS + JS مدمج + شريط مشترك)
```

كل موقع يعمل **بدون إنترنت** وبدون أي مكتبة خارجية. الصور عبارة عن رسومات SVG/CSS مدمجة، ويمكن استبدالها بصور حقيقية لاحقاً. الشريط الإعلاني المشترك موجود في `assets/`، لذا أبقِ هذا المجلد بجانب المواقع عند النشر.

## ما يتضمنه كل موقع
- واجهة Hero بهوية بصرية خاصة (6 لوحات ألوان).
- تبديل اللغة **FR / AR** مع دعم كامل للاتجاه RTL.
- قائمة مشروبات وحلويات (وأطباق للمطاعم) مع تصفية حسب الصنف.
- اقتباس حقيقي من مراجعات Google + عدد المراجعات + التقييم عند توفره.
- معلومات الاتصال، أوقات العمل، رابط Google Maps، وواتساب عند توفر الهاتف.
- حالة «مفتوح الآن / مغلق» محسوبة من أوقات العمل.
- معرض بصري، خريطة توضيحية، وبيانات SEO (JSON-LD + Open Graph).

## الشريط الإعلاني (DEMO)
أُضيف شريط أحمر داكن ثابت أعلى **كل** صفحات المقاهي والفهرس:
- شارة **DEMO / موقع تجريبي** + نص متحرك بسلاسة بالفرنسية والعربية.
- زر WhatsApp أخضر سهل الضغط، يفتح `https://wa.me/rai.med.elamine` مع رسالة جاهزة تتضمن اسم المقهى تلقائياً.
- يتكيّف مع الهاتف أولاً (44px كهدف لمس) ولا يتداخل مع القائمة أو المحتوى (تم تعويض ارتفاعه في `padding-top` و`scroll-margin-top`).
- يحترم `prefers-reduced-motion`: عند تفعيله يتوقف التحريك ويصبح النص قابلاً للتمرير أفقياً.

الملفات المشتركة:
```
sites/assets/promo-bar.css
sites/assets/promo-bar.js
```
لتغيير النص أو رقم واتساب: عدّل `sites/assets/promo-bar.js` (أو النسخة المصدر في `tools/template/promo-bar.js` ثم أعد الحقن).
لتغيير الألوان أو المقاسات: عدّل `sites/assets/promo-bar.css` (أو `tools/template/promo-bar.css`).
لإعادة حقن الشريط في كل الصفحات بعد تعديل القالب:
```powershell
python tools/apply_promo_bar.py
```

## التخصيص
داخل كل ملف `index.html`:
- **النصوص**: عدّل قيم `data-fr` و`data-ar` في نفس العنصر.
- **الألوان**: عدّل متغيرات `:root` في أعلى ملف CSS المدمج.
- **القائمة والأسعار**: عدّل عناصر `.menu-item` أو غيّرها من مولّد المواقع.
- **الصور**: استبدل رسومات SVG بصور حقيقية عبر `<img>` داخل `.gallery-tile`.
- **الهاتف وواتساب**: أضف الرقم ورابط `wa.me` في قسم التواصل.

## إعادة التوليد
```powershell
python tools/extract_leads.py
python tools/generate_sites.py
python tools/apply_promo_bar.py
```

## الربط بصفحة إنشاء المواقع
لنسخ كل المواقع إلى مشروع صفحة `website-creation-alger.html` وإضافة قسم «نماذج المقاهي» تلقائياً:
```powershell
python tools/link_cafe_demos.py "C:\Users\PC\Desktop\iComputer - Copy - Copy"
```

## ملاحظات على البيانات
- عمود `rating` في الملف الأصلي يحتوي على تواريخ لمعظم الصفوف؛ لذلك لا يظهر التقييم إلا للمقاهي الثلاثة التي يحتوي فيها العمود على رقم حقيقي (Milk Bar، Cedrus، Café Didouche).
- الهاتف متوفر لمقهى واحد فقط (Café Gold)؛ بقية المواقع تعتمد على رابط Google Maps.
- القائمة والأسعار **إرشادية** (تم بناؤها وفق نطاق الميزانية في الملف) ويجب تأكيدها مع كل صاحب مقهى.
- الصف الأخير في الملف اسمه «Café» فقط؛ استُخدم الاسم المؤقت **Café Didouche** انطلاقاً من الشارع.
- بعض العناوين ناقصة في الملف؛ استُخدم «Alger Centre, Alger» كعنوان افتراضي مع رابط الخريطة الدقيق.

## النشر
- **نشر كل المواقع معاً**: ارفع محتويات `sites/` كاملة (بما فيها `assets/`) مع الحفاظ على `index.html` في الجذر.
- **نشر موقع واحد فقط**: ارفع مجلد المقهى + انسخ مجلد `assets/` بجانبه، أو انسخ `promo-bar.css` و`promo-bar.js` داخل مجلد الموقع وعدّل مساري `<link>` و`<script>`.
- **Netlify Drop**: اسحب مجلد `sites` إلى [app.netlify.com/drop](https://app.netlify.com/drop).
- **GitHub Pages / Cloudflare Pages / cPanel**: ارفع محتويات `sites/` مع الحفاظ على `index.html` في الجذر.

## جدول المواقع
| الموقع | النوع | العنوان | المراجعات |
|---|---|---|---|
| [Café Gold](cafe-gold/index.html) | مقهى | 24 Rue Larbi Ben M'hidi | 94 |
| [Café Tantonville](cafe-tantonville/index.html) | مقهى | Alger Centre, Alger | 604 |
| [Noor El Hani](noor-el-hani/index.html) | مقهى | Rue Didouche Mourad | 586 |
| [Café Eddy](cafe-eddy/index.html) | مقهى | Alger Centre, Alger | 421 |
| [Cafétéria - Champs Élysées](cafeteria-champs-elysees/index.html) | مقهى | 84 Rue Didouche Mourad | 332 |
| [Happy Space](happy-space/index.html) | مقهى | 15 Rue Didouche Mourad | 260 |
| [Milk Bar](milk-bar/index.html) | مقهى | Rue Larbi Ben M'hidi | 208 |
| [Frenchy](frenchy/index.html) | مطعم | 05 Rue Didouche Mourad | 200 |
| [Librosia Coffee](librosia-coffee/index.html) | مقهى | Alger Centre, Alger | 168 |
| [Salon de Thé Bouchaib](salon-de-the-bouchaib/index.html) | مقهى | 06 Rue Mohamed NEGAZI | 146 |
| [Kingston Coffee House](kingston-coffee-house/index.html) | مقهى | 11 Rue Hassiba Ben Bouali | 113 |
| [Kopi Luwak Coffee](kopi-luwak-coffee/index.html) | مطعم | Alger Centre, Alger | 112 |
| [Fémoka Coffee](femoka-coffee/index.html) | مقهى | Rue BOULHART | 107 |
| [Café malakoff](cafe-malakoff/index.html) | مقهى | Rue du Vieux Palais | 104 |
| [Salon de Thé Senorita](salon-de-the-senorita/index.html) | مقهى | Rue AEK HASSE | 99 |
| [Cedrus Café & Resto](cedrus-cafe-and-resto/index.html) | مقهى | 60 Rue Larbi Ben M'hidi | 99 |
| [Café La Rotonde](cafe-la-rotonde/index.html) | مقهى | Boulevard M. Ben Boulaid | 80 |
| [قهوة باب البحر](qahwa-bab-el-bahr/index.html) | مقهى | Bd Ernesto Che Guevara | 78 |
| [Moon Light Café](moon-light-cafe/index.html) | مقهى | Alger Centre, Alger | 72 |
| [Verde Coffee Lounge](verde-coffee-lounge/index.html) | مقهى | 2 Rue du Capitaine Nourreddine Mennani | 70 |
| [Cafétéria Le Jardin](cafeteria-le-jardin/index.html) | مقهى | Place de la Grande Poste | 70 |
| [Café Historique Tlemçani](cafe-historique-tlemcani/index.html) | مقهى | Alger Centre, Alger | 54 |
| [Café Casbah](cafe-casbah/index.html) | مقهى | Alger Centre, Alger | 49 |
| [Café Auber](cafe-auber/index.html) | مقهى | Rue Colonel Mohamed Chabani | 49 |
| [Tabaryss Café](tabaryss-cafe/index.html) | مقهى | 96 Bd Colonel Krim Belkacem | 22 |
| [Cafétéria Bd Bougara](cafeteria-bd-bougara/index.html) | مقهى | Place Kennedy | 16 |
| [Classico Café](classico-cafe/index.html) | مقهى | Rue Asselah Hocine | 15 |
| [Café Via Del Mare](cafe-via-del-mare/index.html) | مقهى | Rue d'Angkor | 9 |
| [Grain de Café](grain-de-cafe/index.html) | مقهى | 285 شارع العقيد بوقرة | 8 |
| [Tonton Café](tonton-cafe/index.html) | مقهى | 04 Rue Boualem AISSAOUI | 7 |
| [Le Pas Sage](le-pas-sage/index.html) | مقهى | 22 Rue Ahmed Chaib | 5 |
| [Café Didouche](cafe-didouche/index.html) | مقهى | 5 Rue Didouche Mourad | 2 |
