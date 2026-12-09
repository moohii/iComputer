import sys, re, json, pathlib
sys.stdout.reconfigure(encoding="utf-8")
base = pathlib.Path("sites")
files = sorted(base.glob("*/index.html"))
print("sites:", len(files))
problems = []
for f in files:
    s = f.read_text(encoding="utf-8")
    if re.search(r">None<|>nan<|>undefined<|>NaN<", s):
        problems.append((f.parent.name, "bad literal"))
    for m in re.finditer(r"<[^>]+>", s):
        tag = m.group(0)
        if "data-fr=" in tag and "data-ar=" not in tag:
            problems.append((f.parent.name, "missing data-ar: " + tag[:90]))
    ids = re.findall(r'\sid="([^"]+)"', s)
    if len(ids) != len(set(ids)):
        problems.append((f.parent.name, "duplicate ids"))
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try:
            json.loads(m.group(1))
        except Exception as e:
            problems.append((f.parent.name, "jsonld " + str(e)))
    if '<html lang="fr" dir="ltr">' not in s:
        problems.append((f.parent.name, "html attrs"))
    if len(s) < 20000:
        problems.append((f.parent.name, "small " + str(len(s))))
print("problems:", len(problems))
for p in problems[:40]:
    print(p)
idx = (base / "index.html").read_text(encoding="utf-8")
links = re.findall(r'href="([^"]+)/index.html"', idx)
missing = [l for l in set(links) if not (base / l / "index.html").exists()]
print("index links:", len(links), "unique", len(set(links)), "missing", missing)
print("cards:", idx.count('class="card"'))
