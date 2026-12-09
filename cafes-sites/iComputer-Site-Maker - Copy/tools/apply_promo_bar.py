"""Inject the shared demo promo marquee into every cafe page.

The CSS, JS and markup live once in tools/template/. This script copies the
shared assets to sites/assets/ and inserts the same three pieces into each
page (link, markup, script). It is idempotent: running it again replaces the
previous blocks instead of duplicating them.

Usage:
    python tools/apply_promo_bar.py
"""

from __future__ import annotations

import re
import shutil
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
SITES = ROOT / "sites"
TEMPLATE = ROOT / "tools" / "template"
ASSETS = SITES / "assets"

CSS_SRC = TEMPLATE / "promo-bar.css"
JS_SRC = TEMPLATE / "promo-bar.js"
HTML_SRC = TEMPLATE / "promo-bar.html"

START = "<!-- PROMO-BAR START -->"
END = "<!-- PROMO-BAR END -->"
CSS_START = "<!-- PROMO-BAR:CSS -->"
CSS_END = "<!-- /PROMO-BAR:CSS -->"
JS_START = "<!-- PROMO-BAR:JS -->"
JS_END = "<!-- /PROMO-BAR:JS -->"


def strip_block(text: str, start: str, end: str) -> str:
    pattern = re.compile(
        r"\n?[ \t]*" + re.escape(start) + r".*?" + re.escape(end) + r"[ \t]*\n?",
        re.S,
    )
    return pattern.sub("\n", text)


def add_body_class(text: str, class_name: str, generic: bool = False) -> str:
    def replace(match: re.Match[str]) -> str:
        attrs = match.group(1)
        class_match = re.search(r'class="([^"]*)"', attrs)
        if class_match:
            classes = class_match.group(1).split()
            if class_name not in classes:
                classes.append(class_name)
            attrs = (
                attrs[: class_match.start()]
                + 'class="' + " ".join(classes) + '"'
                + attrs[class_match.end():]
            )
        else:
            attrs = f' class="{class_name}"' + attrs
        if generic and "data-promo-generic" not in attrs:
            attrs = " data-promo-generic" + attrs
        return "<body" + attrs + ">"

    return re.sub(r"<body([^>]*)>", replace, text, count=1)


def inject(path: Path, prefix: str, generic: bool = False) -> bool:
    text = path.read_text(encoding="utf-8")
    original = text

    text = strip_block(text, START, END)
    text = strip_block(text, CSS_START, CSS_END)
    text = strip_block(text, JS_START, JS_END)
    text = add_body_class(text, "has-promo-bar", generic=generic)

    css_block = (
        f"{CSS_START}\n"
        f'<link rel="stylesheet" href="{prefix}assets/promo-bar.css">\n'
        f"{CSS_END}"
    )
    if "</head>" in text:
        text = text.replace("</head>", css_block + "\n</head>", 1)

    body_match = re.search(r"<body[^>]*>", text)
    if body_match:
        # Keep the skip link as the first tab stop; place the fixed bar after it.
        skip_match = re.search(r'<a class="skip-link"[^>]*>.*?</a>', text, re.S)
        insert_at = skip_match.end() if skip_match else body_match.end()
        markup = (
            "\n" + START + "\n"
            + HTML_SRC.read_text(encoding="utf-8").rstrip() + "\n"
            + END + "\n"
        )
        text = text[:insert_at] + markup + text[insert_at:]

    js_block = (
        f"{JS_START}\n"
        f'<script src="{prefix}assets/promo-bar.js" defer></script>\n'
        f"{JS_END}"
    )
    if "</body>" in text:
        text = text.replace("</body>", js_block + "\n</body>", 1)

    # Keep the source tidy after repeated idempotent runs.
    text = re.sub(r"(<body[^>]*>)\n{2,}", r"\1\n", text, count=1)

    if text != original:
        path.write_text(text, encoding="utf-8")
        return True
    return False


def main() -> None:
    if not (CSS_SRC.exists() and JS_SRC.exists() and HTML_SRC.exists()):
        raise SystemExit("Missing promo-bar template files in tools/template/")

    ASSETS.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(CSS_SRC, ASSETS / "promo-bar.css")
    shutil.copyfile(JS_SRC, ASSETS / "promo-bar.js")

    pages = sorted(SITES.glob("*/index.html"))
    changed = 0
    for page in pages:
        if inject(page, "../"):
            changed += 1

    index_page = SITES / "index.html"
    if index_page.exists() and inject(index_page, "", generic=True):
        changed += 1

    print(f"promo bar injected: {len(pages) + 1} pages checked, {changed} changed")
    print(f"shared assets: {ASSETS}")


if __name__ == "__main__":
    main()
