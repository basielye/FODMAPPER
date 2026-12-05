"""Parse 'Boodschappenboek FODMAP-2022-0.1.pdf' into one row per product line.

Output: data/source-lines.json  (every product line, verbatim, with page and section)
Run:    python3 tools/parse_pdf.py
"""
import json, re, sys, collections
import pdfplumber

PDF = "source/Boodschappenboek FODMAP-2022-0.1.pdf"
OUT = "data/source-lines.json"

# Section title per divider page (read from the page images and the table of contents, page 3).
SECTIONS = [
    (7, "Aardappelen"), (10, "Bakmiddelen"), (14, "Bouillon en soep"),
    (16, "Brood en broodvervangers"), (21, "Broodbeleg"), (25, "Chips en snacks"),
    (28, "Chocolade"), (31, "Dranken, koffie en thee"), (36, "Fruit- en groenteconserven en diepvries"),
    (40, "IJs"), (42, "Kaas"), (45, "Koek, snoep en repen"), (49, "Kruiden en specerijen"),
    (53, "Noten, pitten en zaden"), (55, "Oliën en vetten"), (58, "Pasta en deegwaren"),
    (61, "Sauzen en smaakmakers"), (65, "Suiker en zoetstoffen"), (67, "Vegetarische producten"),
    (69, "Vis, schaal- en schelpdieren"), (72, "Vlees(waren)"), (76, "(Plantaardige) zuivel"),
]
DIVIDERS = {p for p, _ in SECTIONS}

def section_for(page):
    cur = None
    for p, name in SECTIONS:
        if page >= p:
            cur = name
    return cur

def lines_of(page):
    words = page.extract_words(extra_attrs=["fontname", "size"], keep_blank_chars=False, use_text_flow=False)
    rows = collections.defaultdict(list)
    for w in words:
        if w["top"] > 780:  # footer
            continue
        rows[round(w["top"] / 2)].append(w)
    out = []
    for k in sorted(rows):
        ws = sorted(rows[k], key=lambda w: w["x0"])
        out.append(ws)
    return out

def join(ws):
    return " ".join(w["text"] for w in ws).strip()

def main():
    pdf = pdfplumber.open(PDF)
    records = []
    notes = []
    prose = []
    in_table = False
    subsection = None
    prev_sec = None
    for pno in range(7, len(pdf.pages) + 1):
        if pno in DIVIDERS:
            continue
        page = pdf.pages[pno - 1]
        sec = section_for(pno)
        if sec != prev_sec:
            in_table, subsection, prev_sec = False, None, sec
        lines = lines_of(page)
        # Column boundaries: brand column starts at the x of 'Merk' header or of 'Alle' (Alle merken/soorten).
        brand_x = None
        shop_x = None
        for ws in lines:
            for i, w in enumerate(ws):
                if w["text"] == "Merk" and "Bold" in w["fontname"]:
                    brand_x = w["x0"] - 2
                if w["text"] == "Waar" and "Bold" in w["fontname"]:
                    shop_x = w["x0"] - 2
        if brand_x is None:
            xs = [w["x0"] for ws in lines for w in ws if w["text"] in ("Alle", "Meeste") and w["x0"] > 200]
            if xs:
                brand_x = min(xs) - 2
        if brand_x is None:
            # infer from the most common x0 > 200 among non-prose words
            c = collections.Counter(round(w["x0"]) for ws in lines for w in ws if 230 < w["x0"] < 380)
            brand_x = (c.most_common(1)[0][0] - 2) if c else 300
        if shop_x is None:
            c = collections.Counter(round(w["x0"]) for ws in lines for w in ws if w["x0"] > brand_x + 60)
            shop_x = (c.most_common(1)[0][0] - 2) if c else 10_000
        pending_product = None  # product text waiting for its brand row
        for ws in lines:
            text = join(ws)
            if not text or text.startswith("……") or text.startswith("Aantekeningen"):
                continue
            bold = all("Bold" in w["fontname"] for w in ws if w["x0"] < brand_x)
            if text.startswith("*"):
                notes.append({"page": pno, "section": sec, "text": text})
                continue
            if text.startswith("Zie voor"):
                notes.append({"page": pno, "section": sec, "text": text})
                continue
            prod = [w for w in ws if w["x0"] < brand_x]
            brand = [w for w in ws if brand_x <= w["x0"] < shop_x]
            shop = [w for w in ws if w["x0"] >= shop_x]
            if bold and prod:
                in_table = True
                subsection = join(prod)
                pending_product = None
                continue
            if not in_table:
                prose.append({"page": pno, "section": sec, "text": text})
                continue
            # A line whose words run across the column gaps without a gap is prose (none expected inside tables).
            p_txt, b_txt, s_txt = join(prod), join(brand), join(shop)
            if p_txt and (b_txt or s_txt):
                name = p_txt if pending_product is None else pending_product + " " + p_txt
                pending_product = None
                records.append({"page": pno, "section": sec, "subsection": subsection,
                                "product": name, "brand": b_txt, "shop": s_txt})
            elif p_txt and not (b_txt or s_txt):
                # continuation of the previous product, or the first half of a product whose brand row follows
                nxt_idx = lines.index(ws) + 1
                nxt = lines[nxt_idx] if nxt_idx < len(lines) else []
                nxt_has_prod = any(w["x0"] < brand_x for w in nxt)
                nxt_has_brand = any(w["x0"] >= brand_x for w in nxt)
                if nxt and not nxt_has_prod and nxt_has_brand:
                    pending_product = p_txt
                elif records and records[-1]["page"] == pno:
                    records[-1]["product"] += " " + p_txt
                    records[-1]["wrapped"] = True
                else:
                    records.append({"page": pno, "section": sec, "subsection": subsection,
                                    "product": p_txt, "brand": "", "shop": ""})
            elif not p_txt and (b_txt or s_txt):
                if pending_product is not None:
                    records.append({"page": pno, "section": sec, "subsection": subsection,
                                    "product": pending_product, "brand": b_txt, "shop": s_txt, "wrapped": True})
                    pending_product = None
                elif records:
                    r = records[-1]
                    if b_txt:
                        r["brand"] = (r["brand"] + " " + b_txt).strip()
                    if s_txt:
                        r["shop"] = (r["shop"] + s_txt if r["shop"].endswith("/") else r["shop"] + " " + s_txt).strip()
                    r["wrapped"] = True
    # Manual fixes for two rows the column parser cannot split on its own (checked against the page image text).
    fixed = []
    for r in records:
        if r["page"] == 51 and r["product"].startswith("Tamarindepasta hier voor"):
            r["product"] = "Tamarindepasta"
            next(n for n in notes if n["page"] == 51)["text"] += " hier voor FODMAP arme groenten."
        if r["page"] == 70 and r["product"].startswith("Escargots, groot Haringfilets"):
            r["product"] = "Escargots, groot"
            fixed.append(r)
            continue
        if r["page"] == 70 and r["product"] == "zonnebloemolie" and r["brand"] == "Princes":
            r["product"] = "Haringfilets, Kippers, gerookt, in zonnebloemolie"
        fixed.append(r)
    records = fixed
    for i, r in enumerate(records, 1):
        r["line"] = f"L{i:04d}"
        r["source"] = f"p.{r['page']} · {r['section']} › {r['subsection']} · {r['product']}" + (f" — {r['brand']}" if r['brand'] else "")
    json.dump({"file": "Boodschappenboek FODMAP-2022-0.1.pdf", "records": records, "notes": notes, "prose": prose},
              open(OUT, "w"), ensure_ascii=False, indent=1)
    print(len(records), "records;", len(notes), "notes;", len(prose), "prose lines")

if __name__ == "__main__":
    main()
