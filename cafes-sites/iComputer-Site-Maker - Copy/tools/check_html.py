import sys, pathlib
from html.parser import HTMLParser
sys.stdout.reconfigure(encoding="utf-8")

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}


class Checker(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append((tag, self.getpos()))

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append(f"extra </{tag}> at {self.getpos()}")
            return
        if self.stack[-1][0] == tag:
            self.stack.pop()
        else:
            # find nearest
            for i in range(len(self.stack) - 1, -1, -1):
                if self.stack[i][0] == tag:
                    self.errors.append(f"misnested </{tag}> at {self.getpos()} (open {self.stack[i][0]} at {self.stack[i][1]}), unclosed {self.stack[-1]}")
                    del self.stack[i:]
                    return
            self.errors.append(f"stray </{tag}> at {self.getpos()}")


bad = 0
for f in sorted(pathlib.Path("sites").glob("*/index.html")) + [pathlib.Path("sites/index.html")]:
    c = Checker()
    c.feed(f.read_text(encoding="utf-8"))
    errs = c.errors + [f"unclosed <{t}> at {p}" for t, p in c.stack]
    if errs:
        bad += 1
        print(f.parent.name, errs[:5])
print("files with errors:", bad)
