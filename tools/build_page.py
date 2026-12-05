"""Build the artifact page.

  python3 tools/build_page.py          -> dist/index.html + dist/foods.json        (what is published)
  python3 tools/build_page.py --mock   -> also dist-mock/ with the clearly labelled MOCK of sample/db/assets, for tests only

The page is one HTML document with all code inline. The food list (about 400 KB) sits beside it as foods.json and is
fetched by relative path, as the artifact guide recommends for data of that size.
"""
import json, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")


def read(*p):
    with open(os.path.join(ROOT, *p), encoding="utf-8") as fh:
        return fh.read()


def slim_foods():
    d = json.load(open(os.path.join(ROOT, "data", "foods.json"), encoding="utf-8"))
    keep = ["id", "name", "nl", "short", "cat", "store", "status", "reason", "meal", "syn", "note", "cap", "unit", "season", "icon"]
    foods = []
    for f in d["foods"]:
        g = {k: f[k] for k in keep if f.get(k) not in (None, "", [])}
        g["meal"] = f["meal"]
        g["src"] = [[s["line"], s["source"], s.get("brand", "")] for s in f["source"]]
        foods.append(g)
    return {"file": d["file"], "counts": d["counts"], "foods": foods, "blocklist": d["blocklist"]}


FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,650&family=Nunito+Sans:opsz,wght@6..12,400;6..12,650;6..12,800&display=swap">')


def page(mock_js=None):
    scripts = [read("src", "catalog.js"), read("src", "validator.js"), read("src", "art.js"), read("src", "kitchenart.js"), read("src", "ai.js"), read("src", "app.js")]
    for s in scripts:
        assert "</script" not in s.lower(), "a script contains </script"
    parts = [
        "<!DOCTYPE html>",
        '<html lang="en">',
        "<head>",
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
        '<meta name="color-scheme" content="light dark">',
        "<title>FODMAP Meals</title>",
        FONTS,
        "<style>\n" + read("src", "app.css") + "\n</style>",
        "</head>",
        "<body>",
        '<div id="app"></div>',
    ]
    if mock_js:
        parts.append('<style>html.mock body{padding-top:22px}html.mock .topbar{top:22px}</style>')
        parts.append('<div class="mock-banner" aria-hidden="true"><span>MOCK MODE: fake Claude, fake storage. For testing only.</span></div>')
        parts.append('<script>document.documentElement.classList.add("mock")</script>')
        parts.append("<script>\n" + mock_js + "\n</script>")
    for s in scripts:
        parts.append("<script>\n" + s + "\n</script>")
    parts += ["</body>", "</html>", ""]
    return "\n".join(parts)


def write(dirname, html, foods):
    out = os.path.join(ROOT, dirname)
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "index.html"), "w", encoding="utf-8") as fh:
        fh.write(html)
    with open(os.path.join(out, "foods.json"), "w", encoding="utf-8") as fh:
        json.dump(foods, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"{dirname}/index.html {len(html.encode())} bytes, foods.json {os.path.getsize(os.path.join(out, 'foods.json'))} bytes")


if __name__ == "__main__":
    foods = slim_foods()
    write("dist", page(), foods)
    if "--mock" in sys.argv:
        write("dist-mock", page(read("tests", "mock-claude.js")), foods)
