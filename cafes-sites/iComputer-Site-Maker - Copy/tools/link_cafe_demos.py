"""Link the 32 café demo sites from the marketing page.

What it does
------------
1. Copies every generated café site (plus ``sites/index.html`` and
   ``sites/assets``) into the marketing project, so the links work offline
   and on any static host.
2. Injects a responsive "café demos" section into
   ``website-creation-alger.html`` between two markers. Running the script
   again replaces the section instead of duplicating it.
3. Injects the section styles at the end of ``css/website-creation.css``
   between two markers.

Usage
-----
    python tools/link_cafe_demos.py
    python tools/link_cafe_demos.py "D:\\path\\to\\marketing-project"
"""

from __future__ import annotations

import html
import json
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import quote

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
SITES = ROOT / "sites"
CAFES = json.loads((ROOT / "tools" / "cafes.json").read_text(encoding="utf-8"))

DEFAULT_TARGET = Path(r"C:\Users\PC\Desktop\iComputer - Copy - Copy")
TARGET = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_TARGET

PAGE = TARGET / "website-creation-alger.html"
CSS_FILE = TARGET / "css" / "website-creation.css"
TARGET_SITES = TARGET / "sites"

SECTION_START = "<!-- CAFE-DEMOS START -->"
SECTION_END = "<!-- CAFE-DEMOS END -->"
CSS_START = "/* CAFE-DEMOS:CSS START */"
CSS_END = "/* CAFE-DEMOS:CSS END */"

# Same palettes as tools/generate_sites.py (brand + accent only).
PALETTES = [
    ("#4A2C2A", "#C8963E"),  # Espresso
    ("#14532D", "#C9A227"),  # Émeraude
    ("#9A3412", "#E0A458"),  # Terracotta
    ("#1E293B", "#D4A373"),  # Nuit
    ("#3F4A2E", "#D9A441"),  # Olive
    ("#6B1D2F", "#D9A05B"),  # Bordeaux
]

STOP_WORDS = {
    "cafe", "café", "cafeteria", "cafétéria", "salon", "de", "des", "du",
    "la", "le", "les", "el", "the", "and", "et",
}


def initials(name: str) -> str:
    words = re.findall(r"[A-Za-zÀ-ÿ]+", name)
    words = [w for w in words if w.lower() not in STOP_WORDS]
    if not words:
        words = re.findall(r"[A-Za-zÀ-ÿ]+", name)
    if not words:
        return "CA"
    if len(words) == 1:
        return words[0][:2].upper()
    return (words[0][0] + words[1][0]).upper()


def esc(value: str) -> str:
    return html.escape(value or "", quote=False)


def build_card(cafe: dict) -> str:
    brand, accent = PALETTES[cafe["palette"] % len(PALETTES)]
    name_fr = cafe.get("name_fr") or cafe["name"]
    name_ar = cafe.get("name_ar") or name_fr
    reviews = cafe.get("reviews") or 0
    kind_key = "wc.cafe.restaurant" if cafe["category"] == "restaurant" else "wc.cafe.cafe"
    kind_ar = "مطعم" if cafe["category"] == "restaurant" else "مقهى"
    address = cafe.get("address_fr") or cafe.get("address") or ""

    return f"""          <a class="wc-cafe-card" href="sites/{cafe['slug']}/index.html" target="_blank" rel="noopener"
            style="--cafe-brand:{brand};--cafe-accent:{accent}">
            <span class="wc-cafe-card__mark" aria-hidden="true">{initials(name_fr)}</span>
            <span class="wc-cafe-card__body">
              <span class="wc-cafe-card__name">
                <span lang="fr" dir="ltr">{esc(name_fr)}</span>
                <span lang="ar" dir="rtl">{esc(name_ar)}</span>
              </span>
              <span class="wc-cafe-card__meta">
                <span data-i18n="{kind_key}">{kind_ar}</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr">{reviews}</span>
                <span data-i18n="wc.cafe.reviews">مراجعة</span>
              </span>
              <span class="wc-cafe-card__addr" dir="ltr">{esc(address)}</span>
            </span>
            <svg class="icon wc-cafe-card__arrow" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>
          </a>"""


def build_section() -> str:
    ordered = sorted(CAFES, key=lambda c: (-(c.get("reviews") or 0), c["slug"]))
    cards = "\n".join(build_card(c) for c in ordered)

    wa_message = (
        "السلام عليكم، رأيت نماذج مواقع المقاهي في موقعكم وأريد موقعاً "
        "احترافياً لمقهاي."
    )
    wa_href = "https://wa.me/rai.med.elamine?text=" + quote(wa_message)

    return f"""    <!-- Café demo sites -->
    <section class="section" id="cafe-demos">
      <div class="container">
        <div class="section-head section-head--center">
          <span class="eyebrow" data-i18n="wc.cafe.eyebrow">نماذج المقاهي</span>
          <h2 class="section-title" data-i18n="wc.cafe.title">32 موقعاً تجريبياً لمقاهي الجزائر العاصمة</h2>
          <p class="section-sub" data-i18n="wc.cafe.sub">كل مقهى له موقع مستقل بتصميم وألوان وقائمة خاصة. اضغط على أي بطاقة لفتح الموقع التجريبي.</p>
        </div>

        <p class="wc-note">
          <svg class="icon" aria-hidden="true"><use href="#i-info"></use></svg>
          <span data-i18n="wc.cafe.note">مواقع تجريبية للعرض فقط — الأسعار والقوائم إرشادية وليست معلومات رسمية.</span>
        </p>

        <div class="wc-cafes">
{cards}
        </div>

        <div class="wc-cafes__actions">
          <a class="btn btn-primary" href="sites/index.html" target="_blank" rel="noopener">
            <span class="btn-icon" aria-hidden="true"><svg class="icon"><use href="#i-arrow-up-right"></use></svg></span>
            <span data-i18n="wc.cafe.all">تصفح كل النماذج في الفهرس</span>
          </a>
          <a class="btn btn-whatsapp" href="{wa_href}" target="_blank" rel="noopener">
            <span class="btn-icon" aria-hidden="true"><svg class="icon"><use href="#i-whatsapp"></use></svg></span>
            <span data-i18n="wc.cafe.cta">اطلب موقعاً لمقهاك</span>
          </a>
        </div>
      </div>
    </section>"""


CSS_BLOCK = """/* CAFE-DEMOS:CSS START */
/* Café demo directory — 32 standalone demo sites linked from this page. */

#cafe-demos {
  border-block-start: 1px solid var(--line);
}

#cafe-demos .wc-note {
  margin-inline: auto;
}

.wc-cafes {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.wc-cafe-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: inherit;
  text-decoration: none;
  transition: border-color 180ms var(--ease), background 180ms var(--ease), transform 180ms var(--ease);
}

.wc-cafe-card:hover,
.wc-cafe-card:focus-visible {
  border-color: var(--cafe-accent, var(--accent));
  background: var(--surface-2);
  transform: translateY(-2px);
}

.wc-cafe-card__mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border: 2px solid var(--cafe-accent, var(--line-strong));
  border-radius: 50%;
  background: var(--cafe-brand, var(--surface-3));
  color: #fff;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  direction: ltr;
}

.wc-cafe-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wc-cafe-card__name {
  display: -webkit-box;
  overflow: hidden;
  color: var(--text-strong);
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.wc-cafe-card__name [lang="ar"] {
  font-family: "Cairo", "Segoe UI", Tahoma, sans-serif;
}

html[lang="ar"] .wc-cafe-card__name [lang="fr"],
html:not([lang="ar"]) .wc-cafe-card__name [lang="ar"] {
  display: none;
}

.wc-cafe-card__meta {
  color: var(--muted);
  font-size: 0.72rem;
  line-height: 1.4;
}

.wc-cafe-card__addr {
  overflow: hidden;
  color: var(--faint);
  font-size: 0.7rem;
  line-height: 1.4;
  text-align: start;
  text-overflow: ellipsis;
  white-space: nowrap;
}

html[dir="rtl"] .wc-cafe-card__addr { text-align: right; }
html[dir="ltr"] .wc-cafe-card__addr { text-align: left; }

.wc-cafe-card__arrow {
  flex: none;
  width: 16px;
  height: 16px;
  color: var(--faint);
  transition: color 180ms var(--ease), transform 180ms var(--ease);
}

.wc-cafe-card:hover .wc-cafe-card__arrow,
.wc-cafe-card:focus-visible .wc-cafe-card__arrow {
  color: var(--cafe-accent, var(--accent));
  transform: translate(2px, -2px);
}

html[dir="rtl"] .wc-cafe-card:hover .wc-cafe-card__arrow,
html[dir="rtl"] .wc-cafe-card:focus-visible .wc-cafe-card__arrow {
  transform: translate(-2px, -2px);
}

.wc-cafes__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

@media (max-width: 1100px) {
  .wc-cafes {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .wc-cafes {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .wc-cafes {
    grid-template-columns: minmax(0, 1fr);
  }

  .wc-cafes__actions .btn {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wc-cafe-card,
  .wc-cafe-card__arrow {
    transition: none;
  }

  .wc-cafe-card:hover,
  .wc-cafe-card:focus-visible {
    transform: none;
  }
}
/* CAFE-DEMOS:CSS END */
"""


def sync_sites() -> int:
    if not SITES.exists():
        raise SystemExit(f"Missing generated sites folder: {SITES}")

    TARGET_SITES.mkdir(parents=True, exist_ok=True)
    copied = 0

    for cafe in CAFES:
        src = SITES / cafe["slug"]
        if not src.is_dir():
            raise SystemExit(f"Missing site folder: {src}")
        dst = TARGET_SITES / cafe["slug"]
        if dst.exists():
            shutil.rmtree(dst)  # prune stale files, keep the copy exact
        shutil.copytree(src, dst)
        copied += 1

    assets_dst = TARGET_SITES / "assets"
    if assets_dst.exists():
        shutil.rmtree(assets_dst)
    shutil.copytree(SITES / "assets", assets_dst)
    shutil.copyfile(SITES / "index.html", TARGET_SITES / "index.html")
    return copied


def inject_section() -> bool:
    text = PAGE.read_text(encoding="utf-8")
    original = text

    pattern = re.compile(
        r"\n?[ \t]*" + re.escape(SECTION_START) + r".*?" + re.escape(SECTION_END)
        + r"[ \t]*\n?",
        re.S,
    )
    text = pattern.sub("\n", text)

    anchor = "    <!-- Process -->"
    if anchor not in text:
        raise SystemExit("Could not find the Process section anchor in the page.")

    block = SECTION_START + "\n" + build_section() + "\n" + SECTION_END + "\n\n"
    text = text.replace(anchor, block + anchor, 1)

    if text != original:
        PAGE.write_text(text, encoding="utf-8")
        return True
    return False


def inject_css() -> bool:
    text = CSS_FILE.read_text(encoding="utf-8")
    original = text

    pattern = re.compile(
        r"\n?[ \t]*" + re.escape(CSS_START) + r".*?" + re.escape(CSS_END)
        + r"[ \t]*\n?",
        re.S,
    )
    text = pattern.sub("\n", text).rstrip() + "\n\n" + CSS_BLOCK

    if text != original:
        CSS_FILE.write_text(text, encoding="utf-8")
        return True
    return False


def main() -> None:
    if not PAGE.exists():
        raise SystemExit(f"Marketing page not found: {PAGE}")
    if not CSS_FILE.exists():
        raise SystemExit(f"Stylesheet not found: {CSS_FILE}")

    copied = sync_sites()
    page_changed = inject_section()
    css_changed = inject_css()

    print(f"café sites copied: {copied} + index + assets -> {TARGET_SITES}")
    print(f"page updated: {page_changed} ({PAGE})")
    print(f"css updated: {css_changed} ({CSS_FILE})")


if __name__ == "__main__":
    main()
