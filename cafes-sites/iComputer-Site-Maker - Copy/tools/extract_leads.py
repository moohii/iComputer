import sys, json, re, datetime, openpyxl
sys.stdout.reconfigure(encoding="utf-8")

SRC = r"C:\Users\PC\Downloads\leads_google_nettoyes.xlsx"
wb = openpyxl.load_workbook(SRC)
ws = wb.active
rows = list(ws.iter_rows(min_row=2, values_only=True))

SLUGS = {
    "Café Gold": "cafe-gold",
    "Café Tantonville": "cafe-tantonville",
    "Noor El Hani Alger-centre": "noor-el-hani",
    "Café Eddy": "cafe-eddy",
    "Cafétéria - Champs Élysées": "cafeteria-champs-elysees",
    "Happy Space": "happy-space",
    "Milk-bar": "milk-bar",
    "Frenchy": "frenchy",
    "Librosia Coffee": "librosia-coffee",
    "Salon de Thé Bouchaib": "salon-de-the-bouchaib",
    "Kingston Coffee House, café Alger": "kingston-coffee-house",
    "Kopi Luwak Coffee": "kopi-luwak-coffee",
    "Fémoka coffee": "femoka-coffee",
    "Café malakoff": "cafe-malakoff",
    "Salon de Thé Senorita": "salon-de-the-senorita",
    "Cedrus café and resto": "cedrus-cafe-and-resto",
    "Café La Rotonde chez Dadda.": "cafe-la-rotonde",
    "قهوة باب البحر": "qahwa-bab-el-bahr",
    "Moon light café": "moon-light-cafe",
    "VERDE COFFEE LOUNGE": "verde-coffee-lounge",
    "Cafétéria Le Jardin": "cafeteria-le-jardin",
    "Café historique Tlemçani": "cafe-historique-tlemcani",
    "Café casbah": "cafe-casbah",
    "Café Auber": "cafe-auber",
    "Tabaryss Café": "tabaryss-cafe",
    "Cafeteria bd bougara": "cafeteria-bd-bougara",
    "Classico Café": "classico-cafe",
    "Café Via Del Mare": "cafe-via-del-mare",
    "Grain de café": "grain-de-cafe",
    "Tonton cafe": "tonton-cafe",
    "Le Pas Sage": "le-pas-sage",
    "Café": "cafe-didouche",
}

NAMES = {
    "Kingston Coffee House, café Alger": "Kingston Coffee House",
    "Noor El Hani Alger-centre": "Noor El Hani",
    "Café La Rotonde chez Dadda.": "Café La Rotonde",
    "Cafeteria bd bougara": "Cafétéria Bd Bougara",
    "Café historique Tlemçani": "Café Historique Tlemçani",
    "Café casbah": "Café Casbah",
    "Grain de café": "Grain de Café",
    "Tonton cafe": "Tonton Café",
    "Milk-bar": "Milk Bar",
    "Fémoka coffee": "Fémoka Coffee",
    "Moon light café": "Moon Light Café",
    "VERDE COFFEE LOUNGE": "Verde Coffee Lounge",
    "Cedrus café and resto": "Cedrus Café & Resto",
    "Café": "Café Didouche",
}


def fmt_time(t):
    if isinstance(t, datetime.time):
        return t.strftime("%H:%M")
    if isinstance(t, datetime.datetime):
        return t.strftime("%H:%M")
    return None


def clean(v):
    if v is None:
        return None
    if isinstance(v, float) and v != v:
        return None
    if isinstance(v, str):
        v = v.strip()
        return v or None
    return v


out = []
for i, r in enumerate(rows):
    raw_name = clean(r[0]) or f"Café {i+1}"
    name = NAMES.get(raw_name, raw_name)
    category = (clean(r[1]) or "cafe").lower()
    phone = clean(r[3])
    wa = clean(r[4])
    address = clean(r[5])
    maps = clean(r[6]) or ""
    rating = None
    if isinstance(r[7], (int, float)):
        rating = float(r[7])
    elif isinstance(r[7], str):
        try:
            rating = float(r[7].replace(",", "."))
        except ValueError:
            rating = None
    if rating is not None and (rating < 0 or rating > 5):
        rating = None
    reviews = int(r[8]) if isinstance(r[8], (int, float)) else None
    price = clean(r[9])
    opens = fmt_time(r[10])
    closes = fmt_time(r[11])
    quote = clean(r[12])

    if opens == "00:00" and closes == "23:59":
        hours_fr, hours_ar = "Ouvert 24h/24", "مفتوح 24 ساعة"
    elif opens and closes:
        hours_fr = f"{opens} – {closes}"
        hours_ar = f"من {opens} إلى {closes}"
    elif opens:
        hours_fr, hours_ar = f"Dès {opens}", f"ابتداءً من {opens}"
    elif closes:
        hours_fr, hours_ar = f"Jusqu’à {closes}", f"حتى {closes}"
    else:
        hours_fr, hours_ar = "Horaires variables", "مواعيد متغيرة"

    addr_fr = address or "Alger Centre, Alger"
    addr_ar = address or "وسط الجزائر العاصمة"

    if raw_name == "قهوة باب البحر":
        name_fr, name_ar = "Qahwa Bab El Bahr", "قهوة باب البحر"
    else:
        name_fr, name_ar = name, name

    out.append({
        "slug": SLUGS.get(raw_name, f"cafe-{i+1}"),
        "name": name,
        "name_fr": name_fr,
        "name_ar": name_ar,
        "raw_name": raw_name,
        "category": category,
        "phone": phone,
        "whatsapp": wa or (f"https://wa.me/{re.sub(r'[^0-9]', '', phone)}" if phone else None),
        "address": address,
        "address_fr": addr_fr,
        "address_ar": addr_ar,
        "maps": maps,
        "rating": float(rating) if rating is not None else None,
        "reviews": reviews,
        "price_range": price,
        "opens": opens,
        "closes": closes,
        "hours_fr": hours_fr,
        "hours_ar": hours_ar,
        "quote": quote,
        "palette": i % 6,
    })

with open("tools/cafes.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)

print(len(out), "cafes")
for c in out[:3]:
    print(json.dumps(c, ensure_ascii=False))
print("missing quote:", [c["slug"] for c in out if not c["quote"]])
print("ratings:", [(c["slug"], c["rating"], c["reviews"]) for c in out if c["rating"] is not None])
