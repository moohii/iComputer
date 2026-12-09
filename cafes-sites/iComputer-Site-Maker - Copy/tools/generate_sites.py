import json
import html
import re
import base64
import shutil
import zipfile
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
TOOLS = Path(__file__).resolve().parent
TEMPLATE = TOOLS / "template"
OUT = ROOT / "sites"

CAFES = json.loads((TOOLS / "cafes.json").read_text(encoding="utf-8"))
SITE_CSS = (TEMPLATE / "site.css").read_text(encoding="utf-8")
SITE_JS = (TEMPLATE / "site.js").read_text(encoding="utf-8")
INDEX_CSS = (TEMPLATE / "index.css").read_text(encoding="utf-8")
INDEX_JS = (TEMPLATE / "index.js").read_text(encoding="utf-8")
PROMO_CSS = TEMPLATE / "promo-bar.css"
PROMO_JS = TEMPLATE / "promo-bar.js"
PROMO_HTML = (TEMPLATE / "promo-bar.html").read_text(encoding="utf-8").strip()

PALETTES = [
    dict(name="Espresso", ink="#2B1B17", ink_rgb="43,27,23", brand="#4A2C2A", brand_rgb="74,44,42",
         accent="#C8963E", accent_rgb="200,150,62", deep="#1C100D", cream="#F6EDE3", paper="#FCF8F3"),
    dict(name="Émeraude", ink="#14261C", ink_rgb="20,38,28", brand="#14532D", brand_rgb="20,83,45",
         accent="#C9A227", accent_rgb="201,162,39", deep="#0D1F14", cream="#EDF2E9", paper="#FAF9F2"),
    dict(name="Terracotta", ink="#33211A", ink_rgb="51,33,26", brand="#9A3412", brand_rgb="154,52,18",
         accent="#E0A458", accent_rgb="224,164,88", deep="#2A130A", cream="#FBEBDD", paper="#FFF8F1"),
    dict(name="Nuit", ink="#1B2430", ink_rgb="27,36,48", brand="#1E293B", brand_rgb="30,41,59",
         accent="#D4A373", accent_rgb="212,163,115", deep="#101722", cream="#EFE9E1", paper="#F8F5F0"),
    dict(name="Olive", ink="#2A2E1F", ink_rgb="42,46,31", brand="#3F4A2E", brand_rgb="63,74,46",
         accent="#D9A441", accent_rgb="217,164,65", deep="#1E2216", cream="#EFEEDD", paper="#FAF9EF"),
    dict(name="Bordeaux", ink="#2E141B", ink_rgb="46,20,27", brand="#6B1D2F", brand_rgb="107,29,47",
         accent="#D9A05B", accent_rgb="217,160,91", deep="#210B11", cream="#F7E7E4", paper="#FDF6F3"),
]

TAGLINES = {
    "cafe": [
        ("Un café de quartier, des pâtisseries fraîches et une terrasse pour ralentir le temps.",
         "مقهى الحي، حلويات طازجة وتراس يمنحك وقتاً أبطأ."),
        ("Le rendez-vous des habitués : espresso soigné, douceurs maison et conversations qui s'étirent.",
         "موعد الروّاد: إسبريسو متقن، حلويات منزلية وأحاديث لا تنتهي."),
        ("Une parenthèse chaleureuse au cœur d'Alger, entre arômes de café et viennoiseries dorées.",
         "استراحة دافئة في قلب الجزائر، بين عبق القهوة والمخبوزات الذهبية."),
        ("Café de spécialité, ambiance cosy et service attentionné — votre nouvelle adresse préférée.",
         "قهوة مختصة، جو مريح وخدمة راقية — عنوانك المفضّل الجديد."),
    ],
    "restaurant": [
        ("Un café-restaurant où l'on vient pour le café, les plats du jour et les longues discussions.",
         "مقهى ومطعم نجتمع فيه حول القهوة وأطباق اليوم والأحاديث الطويلة."),
        ("Café le matin, cuisine généreuse à midi : une adresse qui accompagne toute la journée.",
         "قهوة في الصباح ومطبخ سخي عند الظهيرة: عنوان يرافقك طوال اليوم."),
    ],
}

ABOUT_FR = [
    "Niché au cœur d'Alger, {name} est l'adresse idéale pour une pause gourmande. On y vient pour l'espresso soigné, les pâtisseries fraîches et une ambiance chaleureuse qui invite à rester un peu plus longtemps.",
    "{name} cultive l'art de recevoir : un café de caractère, des douceurs préparées avec soin et un service attentionné, dans un cadre pensé pour se retrouver entre amis ou travailler au calme.",
    "Depuis toujours, {name} rassemble les habitués autour d'une tasse de café et de conversations qui s'étirent. Une maison de quartier où le temps ralentit, à deux pas de {address}.",
    "Avec sa terrasse et son intérieur cosy, {name} propose une parenthèse de douceur à Alger. Cafés de spécialité, boissons fraîches et pâtisseries maison y sont servis avec le sourire.",
]
ABOUT_AR = [
    "في قلب الجزائر العاصمة، يمثّل {name} العنوان المثالي لاستراحة لذيذة؛ قهوة محضّرة بعناية، حلويات طازجة وجو دافئ يدعوك للبقاء أطول.",
    "{name} يحتفي بفن الاستقبال: قهوة ذات شخصية، حلويات محضّرة بعناية وخدمة راقية، في فضاء صُمّم للقاء الأصدقاء أو العمل بهدوء.",
    "يجمع {name} روّاده حول فنجان قهوة وأحاديث تطول؛ بيت من الحي حيث يمرّ الوقت ببطء، على مقربة من {address}.",
    "بتراسه وديكوره الدافئ، يمنحك {name} لحظة استرخاء في الجزائر: قهوة مختصة، مشروبات باردة وحلويات منزلية تُقدّم بابتسامة.",
]

MENU = {
    "hot": [
        ("Espresso", "إسبريسو", 100, "Court, intense, torréfaction locale.", "قصير، مركّز، تحميص محلي."),
        ("Café crème", "قهوة بالحليب", 150, "Lait micro-moussé, arôme de noisette.", "حليب رغوي، نكهة البندق."),
        ("Cappuccino", "كابتشينو", 250, "Mousse onctueuse et cacao amer.", "رغوة ناعمة وكاكاو مر."),
        ("Café turc", "قهوة تركية", 120, "Préparé à la casserole, cardamome.", "محضّرة في الكنكة مع الهيل."),
        ("Chocolat chaud", "شوكولاتة ساخنة", 300, "Chocolat noir fondu, crème fraîche.", "شوكولاتة داكنة ذائبة مع كريمة."),
        ("Thé à la menthe", "شاي بالنعناع", 150, "Thé vert et menthe fraîche.", "شاي أخضر ونعناع طازج."),
    ],
    "cold": [
        ("Citronnade maison", "ليموناضة منزلية", 250, "Citron pressé, menthe, un peu de miel.", "ليمون طازج، نعناع وقليل من العسل."),
        ("Jus d'orange frais", "عصير برتقال طازج", 300, "Pressé à la commande.", "يُعصر عند الطلب."),
        ("Iced latte", "آيس لاتيه", 350, "Espresso, lait froid, glace pilée.", "إسبريسو، حليب بارد وثلج مجروش."),
        ("Smoothie de saison", "عصير فواكه موسمي", 400, "Fruits frais mixés, sans sucre ajouté.", "فواكه طازجة مخفوقة دون سكر مضاف."),
        ("Eau minérale", "مياه معدنية", 50, "Bouteille 50 cl, fraîche.", "قارورة 50 سل، باردة."),
    ],
    "sweet": [
        ("Croissant pur beurre", "كرواسون بالزبدة", 90, "Feuilleté doré, sorti du four le matin.", "مورّق ذهبي يخرج من الفرن صباحاً."),
        ("Pain au chocolat", "بان أو شوكولا", 110, "Deux barres de chocolat noir.", "قطعتا شوكولاتة داكنة."),
        ("Cheesecake", "تشيز كيك", 350, "Base biscuitée, coulis de fruits rouges.", "قاعدة بسكويت مع صوص الفواكه الحمراء."),
        ("Tiramisu", "تيراميسو", 380, "Mascarpone, café et cacao.", "ماسكربوني، قهوة وكاكاو."),
        ("Tarte aux pommes", "تارت التفاح", 300, "Pommes caramélisées, pâte sablée.", "تفاح بالكراميل وعجينة رملية."),
        ("Millefeuille", "ميل فوي", 320, "Crème pâtissière vanillée.", "كريمة باتيسيير بالفانيليا."),
    ],
    "food": [
        ("Croque-monsieur", "كروك مسيو", 550, "Jambon, fromage, salade verte.", "لحم مقدد، جبن وسلطة خضراء."),
        ("Salade César", "سلطة سيزر", 750, "Poulet grillé, parmesan, croûtons.", "دجاج مشوي، بارميزان وخبز محمص."),
        ("Pâtes fraîches", "معكرونة طازجة", 900, "Sauce tomate basilic ou crème.", "صوص طماطم بالريحان أو كريمة."),
        ("Burger maison", "برغر منزلي", 850, "Pain brioché, viande hachée, frites.", "خبز بريوش، لحم مفروم وبطاطس."),
        ("Plat du jour", "طبق اليوم", 950, "Selon le marché, servi avec entrée.", "حسب السوق، يُقدّم مع مقبلات."),
    ],
}

GALLERY = [
    ("Espresso", "إسبريسو", "cup", "big"),
    ("Pâtisseries", "حلويات", "cake", ""),
    ("Notre terrasse", "تراسنا", "terrace", ""),
    ("Grains de spécialité", "حبوب مختصة", "beans", ""),
    ("Intérieur cosy", "ديكور دافئ", "lamp", "wide"),
    ("Douceurs", "لذائذ", "croissant", ""),
]

ICONS = {
    "star": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6z"/></svg>',
    "pin": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    "clock": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    "wallet": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><path d="M16 15h2"/></svg>',
    "phone": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v2a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 3.2 2 2 0 0 1 4.1 1h2a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L7.1 8.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>',
    "whatsapp": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.6-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.4 7.4 0 0 1-1.4-1.7c-.1-.2 0-.3.1-.4l.4-.5c.1-.2.1-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-1 2.2 5.2 5.2 0 0 0 1.1 2.8 11.7 11.7 0 0 0 4.5 4 5.3 5.3 0 0 0 3.2.7 2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.2-.3-.2-.5-.3Z"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    "map": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18-6 3V6l6-3 6 3 6-3v15l-6 3-6-3Z"/><path d="M9 3v15"/><path d="M15 6v15"/></svg>',
    "cup": '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 24h30v9a15 15 0 0 1-15 15h0a15 15 0 0 1-15-15v-9Z"/><path d="M43 27h4a7 7 0 0 1 0 14h-4"/><path d="M9 54h40"/><path d="M22 17c-2-3 2-5 0-8" opacity=".55"/><path d="M32 17c-2-3 2-5 0-8" opacity=".55"/><path d="M42 17c-2-3 2-5 0-8" opacity=".55"/></svg>',
    "croissant": '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 42c0-15 12-27 27-27 5 0 9 2 9 6 0 4-4 5-8 7-5 3-6 8-9 12-3 4-8 7-13 7-3 0-6-2-6-5Z"/><path d="M17 35c4 1 8 4 10 8"/><path d="M28 24c1 4 4 8 8 10"/><path d="M40 17c1 3 3 5 6 6"/></svg>',
    "cake": '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 48h40L33 14 12 48Z"/><path d="M12 48c0 4 40 4 40 0"/><path d="M22 34h20"/><circle cx="33" cy="24" r="3"/></svg>',
    "beans": '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="24" cy="25" rx="9" ry="13" transform="rotate(-28 24 25)"/><path d="M18 16c6 6 6 12 0 18"/><ellipse cx="42" cy="40" rx="9" ry="13" transform="rotate(-28 42 40)"/><path d="M36 31c6 6 6 12 0 18"/></svg>',
    "terrace": '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 26a22 22 0 0 1 44 0H10Z"/><path d="M32 26v24"/><path d="M20 56h24"/><path d="M32 8v4"/><path d="M15 26c5-6 11-6 17 0 6-6 12-6 17 0"/></svg>',
    "lamp": '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 8v10"/><path d="M18 34a14 14 0 0 1 28 0H18Z"/><path d="M32 34v10"/><path d="M22 56h20"/><path d="M26 44h12"/></svg>',
}

HERO_CUP = """<svg class="cup" viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path class="steam" d="M92 58c-8-10 8-16 0-28" opacity=".5"/>
  <path class="steam" d="M120 52c-8-10 8-16 0-28" opacity=".5"/>
  <path class="steam" d="M148 58c-8-10 8-16 0-28" opacity=".5"/>
  <path d="M66 96h100l-8 36c-4 28-20 48-42 48s-38-20-42-48l-8-36Z" fill="currentColor" fill-opacity=".06"/>
  <path d="M166 108h14c15 0 26 10 26 24s-11 24-26 24h-14"/>
  <path d="M46 198h140"/>
  <path d="M74 212h84"/>
</svg>"""

RING = """<svg class="ring-text" viewBox="0 0 420 420" aria-hidden="true">
  <defs><path id="ringPath" d="M210,210 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0"/></defs>
  <text><textPath href="#ringPath" startOffset="0">CAFÉ DE QUARTIER · PÂTISSERIES FRAÎCHES · ALGER · </textPath></text>
</svg>"""


def esc(value):
    return html.escape(str(value if value is not None else ""), quote=True)


def money(value):
    return f"{value:,}".replace(",", " ")


def phone_display(phone):
    if not phone:
        return ""
    digits = re.sub(r"[^\d]", "", phone)
    if digits.startswith("213") and len(digits) == 12:
        rest = digits[3:]
        return f"+213 {rest[0:3]} {rest[3:5]} {rest[5:7]} {rest[7:9]}"
    return phone


def initials(name):
    parts = [p for p in re.split(r"[\s\-]+", name) if p]
    letters = "".join(p[0] for p in parts[:2]).upper()
    return letters or "C"


def favicon(name, palette):
    letters = initials(name)
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        f'<rect width="64" height="64" rx="16" fill="{palette["brand"]}"/>'
        f'<text x="32" y="42" font-family="Georgia,serif" font-size="26" font-weight="700" '
        f'fill="{palette["paper"]}" text-anchor="middle">{letters}</text></svg>'
    )
    b64 = base64.b64encode(svg.encode("utf-8")).decode("ascii")
    return f"data:image/svg+xml;base64,{b64}"


def stars(rating):
    if rating is None:
        return ""
    filled = int(round(rating))
    out = []
    for i in range(5):
        cls = "" if i < filled else ' class="off"'
        out.append(f'<span{cls}>{ICONS["star"]}</span>')
    return "".join(out)


def label(tag, fr, ar, cls=None, extra=""):
    cls_attr = f' class="{cls}"' if cls else ""
    return f'<{tag}{cls_attr}{extra} data-fr="{esc(fr)}" data-ar="{esc(ar)}">{esc(fr)}</{tag}>'


def nav_items(cafe):
    return [
        ("#accueil", "Accueil", "الرئيسية"),
        ("#carte", "La carte", "القائمة"),
        ("#galerie", "Galerie", "المعرض"),
        ("#avis", "Avis", "الآراء"),
        ("#visite", "Nous trouver", "موقعنا"),
    ]


def build_menu(cafe, palette):
    cats = [("hot", "Chauds", "ساخنة"), ("cold", "Froids", "باردة"),
            ("sweet", "Douceurs", "حلويات")]
    if cafe["category"] == "restaurant":
        cats.append(("food", "Plats", "أطباق"))

    tabs = [f'<button class="menu-tab active" data-filter="all" aria-selected="true" data-fr="Tout" data-ar="الكل">Tout</button>']
    for key, fr, ar in cats:
        tabs.append(f'<button class="menu-tab" data-filter="{key}" aria-selected="false" data-fr="{esc(fr)}" data-ar="{esc(ar)}">{esc(fr)}</button>')

    items = []
    for key, _, _ in cats:
        entries = MENU[key][:]
        if key in ("cold", "sweet"):
            shift = cafe["palette"] % len(entries)
            entries = entries[shift:] + entries[:shift]
        if key == "food":
            entries = entries[:4]
        if key == "cold":
            entries = entries[:4]
        if key == "sweet":
            entries = entries[:5]
        for fr, ar, price, dfr, dar in entries:
            items.append(
                f'<article class="menu-item" data-cat="{key}">'
                f'<span class="mi-name" data-fr="{esc(fr)}" data-ar="{esc(ar)}">{esc(fr)}</span>'
                f'<span class="mi-dots"></span>'
                f'<span class="mi-price" dir="ltr">{price} <small>DA</small></span>'
                f'<span class="mi-desc" data-fr="{esc(dfr)}" data-ar="{esc(dar)}">{esc(dfr)}</span>'
                f'</article>'
            )

    return "\n".join(tabs), "\n".join(items)


def build_gallery():
    tiles = []
    for fr, ar, icon, cls in GALLERY:
        tiles.append(
            f'<figure class="gallery-tile {cls}">'
            f'{ICONS[icon]}'
            f'<span data-fr="{esc(fr)}" data-ar="{esc(ar)}">{esc(fr)}</span>'
            f'</figure>'
        )
    return "\n".join(tiles)


def build_map_art(palette):
    b = palette["brand_rgb"]
    a = palette["accent_rgb"]
    return f"""<svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="600" height="500" fill="{palette['cream']}"/>
  <g fill="rgba({b},.055)">
    <rect x="30" y="40" width="120" height="80" rx="6"/>
    <rect x="190" y="30" width="90" height="110" rx="6"/>
    <rect x="320" y="60" width="140" height="70" rx="6"/>
    <rect x="500" y="30" width="80" height="120" rx="6"/>
    <rect x="40" y="170" width="90" height="100" rx="6"/>
    <rect x="180" y="180" width="130" height="90" rx="6"/>
    <rect x="350" y="180" width="80" height="120" rx="6"/>
    <rect x="470" y="200" width="110" height="90" rx="6"/>
    <rect x="60" y="320" width="120" height="120" rx="6"/>
    <rect x="220" y="310" width="90" height="130" rx="6"/>
    <rect x="350" y="340" width="140" height="100" rx="6"/>
    <rect x="520" y="330" width="70" height="120" rx="6"/>
  </g>
  <g fill="none" stroke="rgba({b},.16)" stroke-width="16" stroke-linecap="round">
    <path d="M-20 150 C 120 120, 200 210, 330 170 S 540 90, 630 120"/>
    <path d="M-20 300 C 130 270, 230 360, 360 320 S 520 250, 630 280"/>
  </g>
  <g fill="none" stroke="rgba({b},.11)" stroke-width="9" stroke-linecap="round">
    <path d="M160 -20 C 150 100, 210 190, 180 330 S 150 470, 170 530"/>
    <path d="M430 -20 C 410 110, 470 220, 440 350 S 410 460, 430 530"/>
    <path d="M-20 430 C 120 410, 260 450, 400 430 S 540 400, 630 420"/>
  </g>
  <g fill="none" stroke="rgba({a},.35)" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round">
    <path d="M310 240 C 340 270, 360 300, 350 340"/>
  </g>
  <circle cx="300" cy="235" r="34" fill="rgba({a},.16)"/>
</svg>"""


def build_site(cafe):
    palette = PALETTES[cafe["palette"] % len(PALETTES)]
    is_resto = cafe["category"] == "restaurant"
    name = cafe["name"]
    name_fr = cafe.get("name_fr") or name
    name_ar = cafe.get("name_ar") or name
    tagline_fr, tagline_ar = TAGLINES["restaurant" if is_resto else "cafe"][cafe["palette"] % 2]
    about_fr = ABOUT_FR[cafe["palette"] % len(ABOUT_FR)].format(name=name_fr, address=cafe["address_fr"])
    about_ar = ABOUT_AR[cafe["palette"] % len(ABOUT_AR)].format(name=name_ar, address=cafe["address_ar"])

    def split_last(value):
        parts = value.split()
        if len(parts) > 1:
            return " ".join(parts[:-1]), parts[-1]
        return None, value

    first_fr, last_fr = split_last(name_fr)
    first_ar, last_ar = split_last(name_ar)
    if first_fr and first_ar:
        h1 = (f'<span data-fr="{esc(first_fr)}" data-ar="{esc(first_ar)}">{esc(first_fr)}</span> '
              f'<em data-fr="{esc(last_fr)}" data-ar="{esc(last_ar)}">{esc(last_fr)}</em>')
    else:
        h1 = f'<span data-fr="{esc(name_fr)}" data-ar="{esc(name_ar)}">{esc(name_fr)}</span>'

    rating = cafe["rating"]
    reviews = cafe["reviews"]
    price = cafe["price_range"]
    hours_fr, hours_ar = cafe["hours_fr"], cafe["hours_ar"]
    address_fr, address_ar = cafe["address_fr"], cafe["address_ar"]
    maps = cafe["maps"]
    phone = cafe["phone"]
    wa = cafe["whatsapp"]
    category_fr = "Café-restaurant" if is_resto else "Café de quartier"
    category_ar = "مقهى ومطعم" if is_resto else "مقهى الحي"

    # Hero proof
    proof = []
    if rating is not None:
        proof.append(
            f'<div class="proof-item"><span class="stars">{stars(rating)}</span>'
            f'<span class="proof-label" data-fr="{esc(str(reviews) + " avis Google")}" data-ar="{esc(str(reviews) + " مراجعة Google")}">{reviews} avis Google</span></div>'
        )
    elif reviews:
        proof.append(
            f'<div class="proof-item"><span class="proof-num">{money(reviews)}</span>'
            f'<span class="proof-label" data-fr="avis Google" data-ar="مراجعة Google">avis Google</span></div>'
        )
    if price:
        proof.append(
            f'<div class="proof-item"><span class="proof-num" dir="ltr">{esc(price)}</span>'
            f'<span class="proof-label" data-fr="budget moyen" data-ar="متوسط الفاتورة">budget moyen</span></div>'
        )
    proof.append(
        f'<div class="proof-item"><span class="proof-num" data-fr="{esc(hours_fr)}" data-ar="{esc(hours_ar)}">{esc(hours_fr)}</span>'
        f'<span class="proof-label" data-fr="horaires" data-ar="أوقات العمل">horaires</span></div>'
    )

    # Floating cards
    if rating is not None:
        fc1_strong = f"{str(rating).replace('.', ',')} / 5"
        fc1_small_fr = f"{reviews} avis Google"
        fc1_small_ar = f"{reviews} مراجعة Google"
        fc1_strong_html = f'<strong dir="ltr">{esc(fc1_strong)}</strong>'
    else:
        fc1_strong_fr = f"{money(reviews)} avis" if reviews else "Google"
        fc1_strong_ar = f"{money(reviews)} مراجعة" if reviews else "Google"
        fc1_small_fr = "sur Google Maps"
        fc1_small_ar = "على Google Maps"
        fc1_strong_html = (f'<strong data-fr="{esc(fc1_strong_fr)}" data-ar="{esc(fc1_strong_ar)}">'
                           f'{esc(fc1_strong_fr)}</strong>')

    if price:
        fc2_icon = ICONS["wallet"]
        fc2_strong_html = f'<strong dir="ltr">{esc(price)}</strong>'
        fc2_label_fr, fc2_label_ar = "budget moyen", "متوسط الفاتورة"
    else:
        fc2_icon = ICONS["clock"]
        fc2_strong_html = (f'<strong data-fr="{esc(hours_fr)}" data-ar="{esc(hours_ar)}">'
                           f'{esc(hours_fr)}</strong>')
        fc2_label_fr, fc2_label_ar = "horaires", "أوقات العمل"

    # Menu
    tabs_html, menu_html = build_menu(cafe, palette)

    # Quote
    quote_section_class = "quote-section" if cafe["quote"] else "quote-section no-quote"
    if cafe["quote"]:
        quote_html = (
            f'<p class="quote-text" dir="auto" lang="fr">«&nbsp;{esc(cafe["quote"])}&nbsp;»</p>'
        )
        quote_eyebrow_fr, quote_eyebrow_ar = "Ils en parlent", "قالوا عنا"
        meta_bits = []
        if rating is not None:
            meta_bits.append(f'<span class="stars">{stars(rating)}</span>')
        meta_bits.append('<span data-fr="Avis Google" data-ar="تقييم Google">Avis Google</span>')
        if reviews:
            meta_bits.append('<span class="sep"></span>')
            meta_bits.append(f'<span data-fr="{esc(str(reviews) + " avis")}" data-ar="{esc(str(reviews) + " مراجعة")}">{reviews} avis</span>')
        meta_bits.append('<span class="sep"></span>')
        meta_bits.append(f'<a href="{esc(maps)}" target="_blank" rel="noopener" data-fr="Lire sur Google" data-ar="اقرأ على Google">Lire sur Google</a>')
        quote_meta = "".join(meta_bits)
    else:
        quote_html = (
            f'<p class="quote-text" data-fr="Poussez la porte de {esc(name_fr)} : le café est prêt, la terrasse vous attend." '
            f'data-ar="ادخل إلى {esc(name_ar)}: القهوة جاهزة والتراس ينتظرك.">Poussez la porte de {esc(name_fr)} : le café est prêt, la terrasse vous attend.</p>'
        )
        quote_eyebrow_fr, quote_eyebrow_ar = "Rendez-vous", "موعدنا"
        quote_meta = (
            '<span data-fr="Alger · Google Maps" data-ar="الجزائر · Google Maps">Alger · Google Maps</span>'
            '<span class="sep"></span>'
            f'<a href="{esc(maps)}" target="_blank" rel="noopener" data-fr="Nous trouver" data-ar="موقعنا">Nous trouver</a>'
        )

    # Contact rows
    phone_disp = phone_display(phone)
    rows = [
        f'<div class="info-item"><span class="info-icon">{ICONS["pin"]}</span><span class="info-body">'
        f'<small data-fr="Adresse" data-ar="العنوان">Adresse</small>'
        f'<strong dir="auto"><a href="{esc(maps)}" target="_blank" rel="noopener" data-fr="{esc(address_fr)}" data-ar="{esc(address_ar)}">{esc(address_fr)}</a></strong></span></div>',
        f'<div class="info-item"><span class="info-icon">{ICONS["clock"]}</span><span class="info-body">'
        f'<small data-fr="Horaires" data-ar="أوقات العمل">Horaires</small>'
        f'<strong dir="auto" data-fr="{esc(hours_fr)}" data-ar="{esc(hours_ar)}">{esc(hours_fr)}</strong></span></div>',
    ]
    if price:
        rows.append(
            f'<div class="info-item"><span class="info-icon">{ICONS["wallet"]}</span><span class="info-body">'
            f'<small data-fr="Budget moyen" data-ar="متوسط الفاتورة">Budget moyen</small>'
            f'<strong dir="ltr">{esc(price)}</strong></span></div>'
        )
    if phone:
        rows.append(
            f'<div class="info-item"><span class="info-icon">{ICONS["phone"]}</span><span class="info-body">'
            f'<small data-fr="Téléphone" data-ar="الهاتف">Téléphone</small>'
            f'<strong><a href="tel:{esc(phone)}" dir="ltr">{esc(phone_disp)}</a></strong></span></div>'
        )
    rows.append(
        f'<div class="info-item"><span class="info-icon">{ICONS["map"]}</span><span class="info-body">'
        f'<small data-fr="En ligne" data-ar="على الإنترنت">En ligne</small>'
        f'<strong><a href="{esc(maps)}" target="_blank" rel="noopener" data-fr="Fiche et avis Google" data-ar="الصفحة والتقييمات على Google">Fiche et avis Google</a></strong></span></div>'
    )
    contact_rows = "\n".join(rows)

    # Buttons
    hero_cta = (
        f'<a class="btn btn-primary" href="#carte">{ICONS["cup"]}'
        f'<span data-fr="Découvrir la carte" data-ar="اكتشف القائمة">Découvrir la carte</span></a>'
    )
    hero_secondary = (
        f'<a class="btn btn-outline" href="{esc(maps)}" target="_blank" rel="noopener">{ICONS["pin"]}'
        f'<span data-fr="Itinéraire" data-ar="الاتجاهات">Itinéraire</span></a>'
    )
    wa_button = ""
    if wa:
        wa_text = f"Bonjour {name_fr}, je souhaite réserver une table."
        sep = "&" if "?" in wa else "?"
        wa_href = f"{wa}{sep}text={quote(wa_text)}"
        wa_button = (
            f'<a class="btn btn-primary" data-wa="{esc(wa)}" href="{wa_href}" target="_blank" rel="noopener">{ICONS["whatsapp"]}'
            f'<span data-fr="WhatsApp" data-ar="واتساب">WhatsApp</span></a>'
        )
    call_button = ""
    if phone:
        call_button = (
            f'<a class="btn btn-outline" href="tel:{esc(phone)}">{ICONS["phone"]}'
            f'<span data-fr="Appeler" data-ar="اتصل">Appeler</span></a>'
        )

    # Footer contact
    footer_contact = (
        f'<span dir="auto" data-fr="{esc(address_fr)}" data-ar="{esc(address_ar)}">{esc(address_fr)}</span>'
        f'<span dir="auto" data-fr="{esc(hours_fr)}" data-ar="{esc(hours_ar)}">{esc(hours_fr)}</span>'
    )
    if phone:
        footer_contact += f'<a href="tel:{esc(phone)}" dir="ltr">{esc(phone_disp)}</a>'

    # Nav
    nav_html = "".join(
        f'<a href="{href}" data-fr="{esc(fr)}" data-ar="{esc(ar)}">{esc(fr)}</a>'
        for href, fr, ar in nav_items(cafe)
    )
    mobile_nav_html = "".join(
        f'<a href="{href}" data-fr="{esc(fr)}" data-ar="{esc(ar)}">{esc(fr)}</a>'
        for href, fr, ar in nav_items(cafe)
    )

    # Stats
    stat_reviews = f"{money(reviews)}" if reviews else "—"
    stat_price = esc(price) if price else "Alger"
    stat_price_label_fr = "budget moyen" if price else "localisation"
    stat_price_label_ar = "متوسط الفاتورة" if price else "الموقع"
    stats_html = (
        f'<div class="stat"><b dir="ltr">{stat_reviews}</b><span data-fr="avis Google" data-ar="مراجعة Google">avis Google</span></div>'
        f'<div class="stat"><b dir="ltr">{stat_price}</b><span data-fr="{stat_price_label_fr}" data-ar="{stat_price_label_ar}">{stat_price_label_fr}</span></div>'
        f'<div class="stat"><b data-fr="{esc(hours_fr)}" data-ar="{esc(hours_ar)}">{esc(hours_fr)}</b><span data-fr="horaires" data-ar="أوقات العمل">horaires</span></div>'
    )

    # JSON-LD
    geo = re.search(r"query=([-\d.]+),([-\d.]+)", maps or "")
    schema = {
        "@context": "https://schema.org",
        "@type": "CafeOrCoffeeShop",
        "name": name_fr,
        "description": f"{name_fr} — {category_fr} à Alger.",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": cafe["address"] or "",
            "addressLocality": "Alger",
            "addressCountry": "DZ",
        },
        "hasMap": maps,
        "priceRange": price or "$$",
        "servesCuisine": ["Café", "Pâtisseries"] if not is_resto else ["Café", "Cuisine du jour"],
    }
    if name_ar != name_fr:
        schema["alternateName"] = name_ar
    if geo:
        schema["geo"] = {"@type": "GeoCoordinates", "latitude": float(geo.group(1)), "longitude": float(geo.group(2))}
    if phone:
        schema["telephone"] = phone
    if rating is not None and reviews:
        schema["aggregateRating"] = {"@type": "AggregateRating", "ratingValue": rating, "reviewCount": reviews}
    if cafe["opens"] and cafe["closes"]:
        closes = "23:59" if cafe["closes"] == "00:00" else cafe["closes"]
        schema["openingHoursSpecification"] = [{
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            "opens": cafe["opens"],
            "closes": closes,
        }]
    schema_json = json.dumps(schema, ensure_ascii=False, indent=2).replace("</", "<\\/")

    # Meta
    kind_fr = "café-restaurant" if is_resto else "café"
    kind_ar = "مقهى ومطعم" if is_resto else "مقهى"
    title_fr = f"{name_fr} — {kind_fr.capitalize()} à Alger | Carte & horaires"
    title_ar = f"{name_ar} — {kind_ar} في الجزائر | القائمة والمواعيد"
    desc_fr = f"Découvrez {name_fr}, {kind_fr} à Alger. Carte, horaires, avis Google et itinéraire — {address_fr}."
    desc_ar = f"اكتشف {name_ar}، {kind_ar} في الجزائر. القائمة، المواعيد، تقييمات Google والاتجاهات — {address_ar}."

    css_vars = (
        ":root{"
        f"--ink:{palette['ink']};--ink-rgb:{palette['ink_rgb']};"
        f"--brand:{palette['brand']};--brand-rgb:{palette['brand_rgb']};"
        f"--accent:{palette['accent']};--accent-rgb:{palette['accent_rgb']};"
        f"--deep:{palette['deep']};--cream:{palette['cream']};--paper:{palette['paper']};"
        f"--line:rgba({palette['ink_rgb']},.14);--muted:rgba({palette['ink_rgb']},.62);"
        "}"
    )

    site_data = {
        "slug": cafe["slug"],
        "name": name_fr,
        "nameAr": name_ar,
        "opens": cafe["opens"],
        "closes": cafe["closes"],
        "rating": rating,
        "reviews": reviews,
        "whatsapp": wa,
        "maps": maps,
        "titleFr": title_fr,
        "titleAr": title_ar,
        "descFr": desc_fr,
        "descAr": desc_ar,
    }
    site_json = json.dumps(site_data, ensure_ascii=False).replace("</", "<\\/")

    html_doc = f"""<!DOCTYPE html>
<html lang="fr" dir="ltr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(title_fr)}</title>
<meta name="description" content="{esc(desc_fr)}">
<meta property="og:type" content="website">
<meta property="og:title" content="{esc(title_fr)}">
<meta property="og:description" content="{esc(desc_fr)}">
<meta property="og:locale" content="fr_FR">
<meta name="theme-color" content="{palette['brand']}">
<link rel="icon" href="{favicon(name_fr, palette)}">
<script type="application/ld+json">
{schema_json}
</script>
<style>
{css_vars}
{SITE_CSS}
</style>
<!-- PROMO-BAR:CSS -->
<link rel="stylesheet" href="../assets/promo-bar.css">
<!-- /PROMO-BAR:CSS -->
</head>
<body class="has-promo-bar">
<a class="skip-link" href="#accueil" data-fr="Aller au contenu" data-ar="انتقل إلى المحتوى">Aller au contenu</a>
<!-- PROMO-BAR START -->
{PROMO_HTML}
<!-- PROMO-BAR END -->

<header class="site-header" id="siteHeader">
  <div class="wrap header-inner">
    <a class="brand" href="#accueil" aria-label="{esc(name_fr)}">
      <span class="brand-mark">{initials(name_fr)}</span>
      <span class="brand-text">
        <span class="brand-name" data-fr="{esc(name_fr)}" data-ar="{esc(name_ar)}">{esc(name_fr)}</span>
        <span class="brand-sub" data-fr="{category_fr} · Alger" data-ar="{category_ar} · الجزائر">{category_fr} · Alger</span>
      </span>
    </a>
    <nav class="nav" aria-label="Navigation">
      {nav_html}
    </nav>
    <div class="header-actions">
      <div class="lang-switch" role="group" aria-label="Langue / اللغة">
        <button type="button" data-lang-btn="fr" class="active" aria-pressed="true">FR</button>
        <button type="button" data-lang-btn="ar" aria-pressed="false">AR</button>
      </div>
      <a class="btn btn-primary btn-sm" href="{esc(maps)}" target="_blank" rel="noopener">{ICONS['pin']}<span data-fr="Itinéraire" data-ar="الاتجاهات">Itinéraire</span></a>
      <button class="menu-btn" id="menuBtn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mobileNav"><span></span></button>
    </div>
  </div>
  <div class="mobile-nav" id="mobileNav">
    {mobile_nav_html}
  </div>
</header>

<main id="accueil">
  <section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <span class="hero-kicker">
          <span id="statusWrap" style="display:inline-flex;align-items:center;gap:7px;">
            <span class="status-dot" id="statusDot"></span>
            <span id="statusText" data-fr="Ouvert maintenant" data-ar="مفتوح الآن">Ouvert maintenant</span>
            <span aria-hidden="true">·</span>
          </span>
          <span data-fr="Alger Centre" data-ar="الجزائر العاصمة">Alger Centre</span>
        </span>
        <h1>{h1}</h1>
        <p class="hero-tagline" data-fr="{esc(tagline_fr)}" data-ar="{esc(tagline_ar)}">{esc(tagline_fr)}</p>
        <div class="hero-actions">
          {hero_cta}
          {hero_secondary}
          {wa_button}
        </div>
        <div class="hero-proof">
          {''.join(proof)}
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="blob"></div>
        {RING}
        {HERO_CUP}
        <div class="float-card one">
          <span class="fc-icon">{ICONS['star']}</span>
          <span>{fc1_strong_html}<small data-fr="{esc(fc1_small_fr)}" data-ar="{esc(fc1_small_ar)}">{esc(fc1_small_fr)}</small></span>
        </div>
        <div class="float-card two">
          <span class="fc-icon">{fc2_icon}</span>
          <span>{fc2_strong_html}<small data-fr="{esc(fc2_label_fr)}" data-ar="{esc(fc2_label_ar)}">{esc(fc2_label_fr)}</small></span>
        </div>
        <div class="float-card three">
          <span class="fc-icon">{ICONS['pin']}</span>
          <span><strong>Alger</strong><small data-fr="Algérie" data-ar="الجزائر">Algérie</small></span>
        </div>
      </div>
    </div>
  </section>

  <div class="marquee" aria-hidden="true">
    <div class="marquee-track">
      <div class="marquee-group">
        <span class="marquee-item" data-fr="Café de spécialité" data-ar="قهوة مختصة">Café de spécialité</span>
        <span class="marquee-item" data-fr="Pâtisseries maison" data-ar="حلويات منزلية">Pâtisseries maison</span>
        <span class="marquee-item" data-fr="Terrasse" data-ar="تراس">Terrasse</span>
        <span class="marquee-item" data-fr="Wi-Fi" data-ar="واي فاي">Wi-Fi</span>
        <span class="marquee-item" data-fr="Petit-déjeuner" data-ar="فطور">Petit-déjeuner</span>
        <span class="marquee-item" data-fr="À emporter" data-ar="للأخذ">À emporter</span>
      </div>
      <div class="marquee-group">
        <span class="marquee-item" data-fr="Café de spécialité" data-ar="قهوة مختصة">Café de spécialité</span>
        <span class="marquee-item" data-fr="Pâtisseries maison" data-ar="حلويات منزلية">Pâtisseries maison</span>
        <span class="marquee-item" data-fr="Terrasse" data-ar="تراس">Terrasse</span>
        <span class="marquee-item" data-fr="Wi-Fi" data-ar="واي فاي">Wi-Fi</span>
        <span class="marquee-item" data-fr="Petit-déjeuner" data-ar="فطور">Petit-déjeuner</span>
        <span class="marquee-item" data-fr="À emporter" data-ar="للأخذ">À emporter</span>
      </div>
    </div>
  </div>

  <section class="section" id="maison">
    <div class="wrap about-grid">
      <div class="about-visual reveal">
        <div class="about-frame">
          {ICONS['cup']}
        </div>
        <div class="about-seal"><span data-fr="Café de quartier" data-ar="مقهى الحي">Café de quartier</span></div>
      </div>
      <div class="about-copy reveal" data-delay="1">
        <span class="eyebrow" data-fr="Notre maison" data-ar="بيتنا">Notre maison</span>
        <h2 data-fr="Une pause café, au rythme d'Alger." data-ar="استراحة قهوة على إيقاع الجزائر.">Une pause café, au rythme d'Alger.</h2>
        <p data-fr="{esc(about_fr)}" data-ar="{esc(about_ar)}">{esc(about_fr)}</p>
        <p data-fr="Sur place ou à emporter, chaque tasse est préparée à la commande et servie avec attention." data-ar="في المكان أو للأخذ، كل فنجان يُحضّر عند الطلب ويُقدّم بعناية.">Sur place ou à emporter, chaque tasse est préparée à la commande et servie avec attention.</p>
        <div class="stat-row">
          {stats_html}
        </div>
        <div class="about-sign">
          <span class="sig" data-fr="L'équipe {esc(name_fr)}" data-ar="فريق {esc(name_ar)}">L'équipe {esc(name_fr)}</span>
          <small data-fr="À très vite autour d'un café." data-ar="نراكم قريباً حول فنجان قهوة.">À très vite autour d'un café.</small>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-cream" id="carte">
    <div class="wrap">
      <div class="section-head reveal">
        <div>
          <span class="eyebrow" data-fr="La carte" data-ar="القائمة">La carte</span>
          <h2 data-fr="Nos favoris" data-ar="المفضّلة لدينا">Nos favoris</h2>
        </div>
        <p data-fr="Une carte courte et soignée : les classiques du café, quelques douceurs et les incontournables de la maison." data-ar="قائمة قصيرة ومنتقاة: كلاسيكيات القهوة، بعض الحلويات وأطباق البيت التي لا تُفوّت.">Une carte courte et soignée : les classiques du café, quelques douceurs et les incontournables de la maison.</p>
      </div>
      <div class="menu-tabs reveal" role="tablist">
        {tabs_html}
      </div>
      <div class="menu-grid reveal" data-delay="1">
        {menu_html}
      </div>
      <p class="menu-note" data-fr="Prix indicatifs en dinars algériens (DA) — la carte peut évoluer selon la saison." data-ar="أسعار إرشادية بالدينار الجزائري (DA) — قد تتغير القائمة حسب الموسم.">Prix indicatifs en dinars algériens (DA) — la carte peut évoluer selon la saison.</p>
    </div>
  </section>

  <section class="{quote_section_class}" id="avis">
    <div class="wrap quote-inner reveal">
      <span class="eyebrow" data-fr="{esc(quote_eyebrow_fr)}" data-ar="{esc(quote_eyebrow_ar)}">{esc(quote_eyebrow_fr)}</span>
      {quote_html}
      <div class="quote-meta">{quote_meta}</div>
    </div>
  </section>

  <section class="section" id="galerie">
    <div class="wrap">
      <div class="section-head reveal">
        <div>
          <span class="eyebrow" data-fr="En images" data-ar="بالصور">En images</span>
          <h2 data-fr="L'ambiance" data-ar="الأجواء">L'ambiance</h2>
        </div>
        <p data-fr="Quelques instants de la maison : la tasse du matin, les douceurs du comptoir et la terrasse aux heures douces." data-ar="لحظات من البيت: فنجان الصباح، حلويات الواجهة والتراس في الساعات الهادئة.">Quelques instants de la maison : la tasse du matin, les douceurs du comptoir et la terrasse aux heures douces.</p>
      </div>
      <div class="gallery-grid reveal" data-delay="1">
        {build_gallery()}
      </div>
    </div>
  </section>

  <section class="section section-cream" id="visite">
    <div class="wrap visit-grid">
      <div class="visit-info reveal">
        <span class="eyebrow" data-fr="Nous trouver" data-ar="موقعنا">Nous trouver</span>
        <h2 data-fr="Venez nous voir" data-ar="مرحباً بكم">Venez nous voir</h2>
        <div class="info-list">
          {contact_rows}
        </div>
        <div class="hero-actions" style="margin-top:26px;margin-bottom:0;">
          <a class="btn btn-primary" href="{esc(maps)}" target="_blank" rel="noopener">{ICONS['map']}<span data-fr="Ouvrir dans Google Maps" data-ar="افتح في خرائط Google">Ouvrir dans Google Maps</span></a>
          {wa_button}
          {call_button}
        </div>
      </div>
      <div class="map-card reveal" data-delay="1">
        <div class="map-art">
          {build_map_art(palette)}
        </div>
        <span class="map-pin"></span>
        <div class="map-label">
          <span>
            <strong data-fr="{esc(name_fr)}" data-ar="{esc(name_ar)}">{esc(name_fr)}</strong>
            <small dir="auto" data-fr="{esc(address_fr)}" data-ar="{esc(address_ar)}">{esc(address_fr)}</small>
          </span>
          <a class="btn btn-primary btn-sm" href="{esc(maps)}" target="_blank" rel="noopener">{ICONS['arrow']}<span data-fr="Itinéraire" data-ar="الاتجاهات">Itinéraire</span></a>
        </div>
      </div>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-about">
        <a class="brand" href="#accueil">
          <span class="brand-mark">{initials(name_fr)}</span>
          <span class="brand-text">
            <span class="brand-name" data-fr="{esc(name_fr)}" data-ar="{esc(name_ar)}">{esc(name_fr)}</span>
            <span class="brand-sub" data-fr="{category_fr} · Alger" data-ar="{category_ar} · الجزائر">{category_fr} · Alger</span>
          </span>
        </a>
        <p data-fr="{esc(tagline_fr)}" data-ar="{esc(tagline_ar)}">{esc(tagline_fr)}</p>
      </div>
      <div class="footer-col">
        <h4 data-fr="Navigation" data-ar="التنقل">Navigation</h4>
        {nav_html}
      </div>
      <div class="footer-col">
        <h4 data-fr="Contact" data-ar="التواصل">Contact</h4>
        {footer_contact}
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span id="year">2026</span> {esc(name_fr)} — <span data-fr="Tous droits réservés." data-ar="جميع الحقوق محفوظة.">Tous droits réservés.</span></span>
      <span data-fr="Site vitrine réalisé par iComputer Urban Tech DZ" data-ar="موقع تعريفي من إنجاز iComputer Urban Tech DZ">Site vitrine réalisé par iComputer Urban Tech DZ</span>
    </div>
  </div>
</footer>

<script>
window.SITE_DATA = {site_json};
</script>
<script>
{SITE_JS}
</script>
<!-- PROMO-BAR:JS -->
<script src="../assets/promo-bar.js" defer></script>
<!-- /PROMO-BAR:JS -->
</body>
</html>
"""
    return html_doc


def build_card(cafe):
    palette = PALETTES[cafe["palette"] % len(PALETTES)]
    name = cafe["name"]
    name_fr = cafe.get("name_fr") or name
    is_resto = cafe["category"] == "restaurant"
    cat_ar = "مطعم" if is_resto else "مقهى"
    addr = cafe["address_fr"]
    reviews = cafe["reviews"]
    rating = cafe["rating"]
    price = cafe["price_range"]

    meta = []
    if rating is not None:
        meta.append(f'<span class="pill gold">★ {str(rating).replace(".", ",")}</span>')
    if reviews:
        meta.append(f'<span class="pill">{money(reviews)} مراجعة</span>')
    if price:
        meta.append(f'<span class="pill" dir="ltr">{esc(price)}</span>')

    return f"""<article class="card" data-cat="{esc(cafe['category'])}" data-name="{esc(name)} {esc(name_fr)}" data-address="{esc(addr)}">
  <a class="card-cover" href="{esc(cafe['slug'])}/index.html" target="_blank" rel="noopener" style="--brand:{palette['brand']};--deep:{palette['deep']};--accent:{palette['accent']};" aria-label="{esc(name)}">
    <span class="cover-top">
      <span class="mono">{initials(name_fr)}</span>
      <span class="cover-badge">{cat_ar}</span>
    </span>
    <span class="cover-name">{esc(name)}</span>
    <span class="cup">{ICONS['cup']}</span>
  </a>
  <div class="card-body">
    <span class="addr">{ICONS['pin']}<span dir="auto">{esc(addr)}</span></span>
    <div class="meta">{''.join(meta)}</div>
    <div class="card-foot">
      <span>موقع جاهز</span>
      <a class="go" href="{esc(cafe['slug'])}/index.html" target="_blank" rel="noopener">زيارة الموقع {ICONS['arrow']}</a>
    </div>
  </div>
</article>"""


def build_index():
    cards = "\n".join(build_card(c) for c in CAFES)
    cafe_count = sum(1 for c in CAFES if c["category"] != "restaurant")
    resto_count = len(CAFES) - cafe_count
    total = len(CAFES)

    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>مكتبة مواقع المقاهي — iComputer Urban Tech DZ</title>
<meta name="description" content="32 موقعاً جاهزاً لمقاهي الجزائر العاصمة — قابلة للتخصيص والنشر، من إنجاز iComputer Urban Tech DZ.">
<meta name="theme-color" content="#3a241c">
<style>
{INDEX_CSS}
</style>
<!-- PROMO-BAR:CSS -->
<link rel="stylesheet" href="assets/promo-bar.css">
<!-- /PROMO-BAR:CSS -->
</head>
<body class="has-promo-bar" data-promo-generic>
<!-- PROMO-BAR START -->
{PROMO_HTML}
<!-- PROMO-BAR END -->

<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="#top">
      <span class="brand-mark">iC</span>
      <span>
        <span class="brand-name">iComputer Site Maker</span>
        <span class="brand-sub">Café vitrines · Alger</span>
      </span>
    </a>
    <span class="top-badge">☕ <b>{total}</b> موقعاً جاهزاً</span>
  </div>
</header>

<main id="top">
  <section class="hero">
    <div class="wrap hero-grid">
      <div>
        <span class="eyebrow">مكتبة المواقع</span>
        <h1>{total} موقعاً جاهزاً <em>لمقاهي الجزائر</em></h1>
        <p>نسخة كاملة لكل مقهى من ملف Leads Google: هوية بصرية، قائمة، أوقات العمل، آراء الزبائن وزر الاتجاهات إلى Google Maps. كل موقع مستقل، يعمل دون إنترنت وجاهز للنشر.</p>
        <div class="hero-stats">
          <span class="stat-pill"><b>{cafe_count}</b> مقهى</span>
          <span class="stat-pill"><b>{resto_count}</b> مطعم</span>
          <span class="stat-pill"><b>6</b> هويات بصرية</span>
          <span class="stat-pill"><b>FR / AR</b> لغتان</span>
          <a class="stat-pill" href="cafes-sites.zip" download>⬇ تحميل الحزمة الكاملة</a>
        </div>
      </div>
      <div class="hero-card">
        <small>جاهز للتسليم</small>
        <strong>موقع مستقل لكل زبون</strong>
        <p>صفحة واحدة مكتملة: Hero، قائمة، آراء Google، معرض، خريطة، أوقات العمل، واتساب وSEO. بدون قاعدة بيانات أو استضافة خاصة.</p>
        <span class="chip">100% HTML / CSS / JS</span>
      </div>
    </div>
  </section>

  <section class="toolbar">
    <div class="wrap toolbar-inner">
      <label class="search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="searchInput" type="search" placeholder="ابحث باسم المقهى أو الشارع…" autocomplete="off" aria-label="بحث">
      </label>
      <div class="filters" role="group" aria-label="تصفية">
        <button class="filter active" data-filter="all" aria-pressed="true">الكل <b>{total}</b></button>
        <button class="filter" data-filter="cafe" aria-pressed="false">مقاهي <b>{cafe_count}</b></button>
        <button class="filter" data-filter="restaurant" aria-pressed="false">مطاعم <b>{resto_count}</b></button>
      </div>
    </div>
  </section>

  <div class="wrap">
    <div class="result-line">
      <span><b id="resultCount">{total}</b> موقعاً معروضاً</span>
      <span>انقر على البطاقة لفتح الموقع</span>
    </div>
    <div class="grid" id="grid">
      {cards}
    </div>
    <div class="empty" id="emptyState">لا توجد نتائج مطابقة. جرّب اسماً آخر أو أزل التصفية.</div>
  </div>

  <section class="guide">
    <div class="wrap">
      <div class="guide-head">
        <span class="eyebrow">طريقة العمل</span>
        <h2>من الملف إلى موقع جاهز في ثلاث خطوات</h2>
        <p>كل مجلد يحتوي على ملف <code>index.html</code> واحد فقط: افتحه، خصّصه، ثم انشره.</p>
      </div>
      <div class="steps">
        <div class="step">
          <span class="step-num">1</span>
          <h3>اختر المقهى</h3>
          <p>افتح الموقع من البطاقة وتأكد من الاسم، العنوان، الهاتف وأوقات العمل.</p>
        </div>
        <div class="step">
          <span class="step-num">2</span>
          <h3>خصّص المحتوى</h3>
          <p>عدّل النصوص الفرنسية والعربية، القائمة والأسعار والألوان داخل الملف مباشرة.</p>
        </div>
        <div class="step">
          <span class="step-num">3</span>
          <h3>انشر الموقع</h3>
          <p>اسحب المجلد إلى Netlify Drop أو ارفعه على أي استضافة ثابتة. لا حاجة لخادم.</p>
        </div>
      </div>
    </div>
  </section>
</main>

<footer class="footer">
  <div class="wrap footer-inner">
    <span>© <span id="year">2026</span> iComputer Urban Tech DZ — جميع الحقوق محفوظة.</span>
    <span>مواقع تجريبية قابلة للتخصيص — الأسعار والقوائم إرشادية.</span>
  </div>
</footer>

<script>
{INDEX_JS}
</script>
<!-- PROMO-BAR:JS -->
<script src="assets/promo-bar.js" defer></script>
<!-- /PROMO-BAR:JS -->
</body>
</html>
"""


def build_readme():
    rows = []
    for cafe in CAFES:
        kind = "مطعم" if cafe["category"] == "restaurant" else "مقهى"
        rows.append(f"| [{cafe['name']}]({cafe['slug']}/index.html) | {kind} | {cafe['address_fr']} | {cafe['reviews'] or '—'} |")
    table = "\n".join(rows)

    return f"""# مواقع المقاهي — iComputer Urban Tech DZ

تم توليد **{len(CAFES)} موقعاً مستقلاً** انطلاقاً من ملف `leads_google_nettoyes.xlsx`.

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
python tools/link_cafe_demos.py "C:\\Users\\PC\\Desktop\\iComputer - Copy - Copy"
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
{table}
"""


def main():
    OUT.mkdir(exist_ok=True)
    assets = OUT / "assets"
    assets.mkdir(exist_ok=True)
    shutil.copyfile(PROMO_CSS, assets / "promo-bar.css")
    shutil.copyfile(PROMO_JS, assets / "promo-bar.js")

    for cafe in CAFES:
        folder = OUT / cafe["slug"]
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "index.html").write_text(build_site(cafe), encoding="utf-8")

    (OUT / "index.html").write_text(build_index(), encoding="utf-8")
    (OUT / "cafes.json").write_text(json.dumps(CAFES, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "README.md").write_text(build_readme(), encoding="utf-8")

    zip_path = OUT / "cafes-sites.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for path in sorted(OUT.rglob("*")):
            if path.is_file() and path != zip_path:
                zf.write(path, path.relative_to(OUT).as_posix())

    print(f"Generated {len(CAFES)} cafe sites + index + ZIP in {OUT}")


if __name__ == "__main__":
    main()
