"""Write FODMAP-REVIEW.md from data/foods.json. Run after tools/build_foods.py."""
import json, collections

d = json.load(open("data/foods.json"))
F = d["foods"]
by = collections.defaultdict(list)
for f in F:
    by[f["reason"]].append(f)


def dutch(f):
    names = sorted({s["nl"] for s in f["source"] if "nl" in s})
    if not names:
        return f["nl"]
    if len(names) > 4:
        return "; ".join(names[:4]) + f"; … ({len(names)} lines)"
    return "; ".join(names)


def lines(f):
    ids = [s["line"] for s in f["source"]]
    if not ids:
        return "—"
    pages = sorted({int(s["source"].split("·")[0].strip()[2:]) for s in f["source"]})
    return f"{ids[0]}" + (f"–{ids[-1]}" if len(ids) > 1 else "") + " (p." + ", ".join(map(str, pages)) + ")"


def table(rows, cols):
    out = ["| " + " | ".join(cols) + " |", "|" + "---|" * len(cols)]
    for r in rows:
        out.append("| " + " | ".join(str(c).replace("|", "/") for c in r) + " |")
    return "\n".join(out)


md = []
w = md.append
c = d["counts"]
w("# FODMAP review\n")
w("This file lists every food I was unsure about. **Unsure means not allowed**: none of the foods below with status *not allowed* "
  "can appear in a meal until you approve it. It is generated from `data/foods.json` by `tools/review.py`.\n")
w("## 1. What I read\n")
w(f"- Source: `{d['file']}` (81 pages). I read every page, including all tables.")
w(f"- {c['source_lines']} product lines, 3 footnotes and the introduction text of each chapter were extracted (`data/source-lines.json`, made by `tools/parse_pdf.py` from the PDF; both stay out of the public repository). "
  "Every product line is linked to exactly one food entry; the build stops if a line has no entry, so nothing was dropped.")
w(f"- Result: **{c['entries']} food entries**, of which **{c['allowed']} allowed** and **{c['not_allowed']} not allowed**.")
w("- **Parts I could not read:** none. The chapter divider pages (p.6, 9, 13, …) contain only the chapter title and a decorative drawing; "
  "the drawings hold no list content. The file uses no colours or strike-through to mark status: every product in the tables is a "
  "*suitable* product. The file has **no list of unsuitable foods**, so every food it does not list is *not allowed* (your rule).")
w("- I did not use any other source. Where I added a note from general knowledge, it only ever makes a food *not allowed* "
  "(a candidate you can approve), never allowed.\n")

w("## 2. How to approve a food\n")
w("There are two ways. Both only change what *you* approve; nothing else is loosened.\n")
w("**A. In the app (recommended, no rebuild):** open the app → tap **Foods** (bottom bar, list icon) → search the food → open it → "
  "tap **Approve for my meals** and confirm. The approval is saved in your private app data (`db`), so it survives a new phone. "
  "Tap **Remove approval** to undo. Approved foods are shown with an *approved by you* label, are offered to Claude from then on, "
  "and the validator accepts them. Saved meals are re-checked every time you open them, so removing an approval hides meals "
  "that use the food again.\n")
w("**B. In the food list file:** open `data/foods.json`, find the entry by its `id` (listed in the tables below), change "
  "`\"status\": \"not_allowed\"` to `\"status\": \"allowed\"`, then run `python3 tools/build_page.py` and republish the page "
  "(ask Claude Code to do this for you). Use this only if you want the change to be part of the app itself.\n")

w("## 3. Low FODMAP only in small amounts — stated by the file itself (not allowed)\n")
w("The file says these are only low FODMAP up to a limit. Your rule: *a food that is low FODMAP only in small amounts is not allowed*.\n")
w("- p.2: pure chocolate up to 30 g → all chocolate and chocolate products.")
w("- p.54: nuts and seeds about 1–2 tablespoons, peanuts 30 g per time → all nuts, seeds and products made mainly of them "
  "(nut and seed butters, tahini, almond flour, nut and seed protein powders, seed crackers). "
  "Nut **oils** and almond, rice or soy **drinks** are not made mainly of nuts and stay allowed as the file lists them.\n")
w(table([(f["id"], f["name"], dutch(f), lines(f)) for f in by["small_amount_file"]], ["id", "English", "Dutch (file)", "Source lines"]))
w("")

w("## 4. Normal-portion limits from the file (allowed, with a cap per serving)\n")
w("The file gives these limits as normal portions (\"bij normale porties laag\"), not as small amounts, so they stay allowed. "
  "The validator rejects any meal that goes over the cap per serving.\n")
rows = []
for f in F:
    if f.get("cap"):
        rows.append((f["id"], f["name"], f"{f['cap']['qty']} {f['cap']['unit']}", f["cap"]["why"]))
w(table(rows, ["id", "English", "Max per serving", "Why"]))
w("\nAlso from the file (p.66): sugar at most one portion per meal. The app asks Claude to keep sugar to one portion and caps sugars "
  "and syrups at 2 tablespoons per serving in total.\n")

w("## 5. Small-amount candidates — the file is silent, flagged by me (not allowed until you approve)\n")
w("The file lists these as suitable without a limit, but they are commonly listed elsewhere as low FODMAP only in small servings. "
  "I did not guess silently: they are **not allowed** until you approve them.\n")
w(table([(f["id"], f["name"], dutch(f), lines(f), f["note"]) for f in by["small_amount_candidate"]],
        ["id", "English", "Dutch (file)", "Source lines", "Why flagged"]))
w("\nNot flagged (kept allowed as the file lists them): canned tomatoes and passata, condiments such as soy sauce and mustard, "
  "gluten-free pasta, rice noodles, quinoa, packaged potatoes, cornflakes.\n")

w("## 6. Doubtful translations — not allowed\n")
w("I could not tell for sure what these products are, so the English name may be wrong.\n")
w(table([(f["id"], f["name"], dutch(f), lines(f), f["note"]) for f in by["unclear"]], ["id", "My best guess", "Dutch (file)", "Source lines", "Doubt"]))
w("")

w("## 7. Basics and safe variants the file does not mention (not allowed)\n")
w("**Salt, pepper and oil are in the file** (p.50 and p.57) and are allowed. Water is not in the file; it is allowed only because your "
  "prompt says the kitchen always has water.\n")
w("These common basics are **not in the file**, so they are not allowed. I did not add them; approve them if you want them:\n")
w(table([(f["id"], f["name"], f["nl"]) for f in by["not_in_file"]], ["id", "English", "Dutch"]))
w("\nNotable gaps: the file lists **no eggs** (only AH egg salad), **no plain rice grains** (only rice *flour*, rice noodles, rice cakes and rice drinks: "
  "line L0124 \"Rijstmeel, alle soorten (paella, pandan, risotto, wit, zilvervlies …)\" is about flour, so I did not read it as rice grains), "
  "**no fresh vegetables or fruit** except fresh herbs, chili, ginger and lemongrass, and **no regular milk, yoghurt or cream** (only lactose-free and plant-based).\n")
w("**Safe packaged variants the file does not mention** (not added; only the brands in the file are allowed):\n")
w("- Onion- and garlic-free stock from other brands than the ones listed (Maggi, Knorr, Struik, Jumbo, Kania, De Hete Ketel, Vetara, Honig).")
w("- Garlic-infused oil from other brands than Monini, AH Excellent and Bio Today.")
w("- Pesto from other brands (most contain garlic); only the two pestos from Compagnia Specialità Alimentari Liguri are listed.")
w("- Gluten-free bread, pasta, crackers or flour from brands that are not listed.")
w("- Lactose-free yoghurt, cream or milk from other brands, and lactose-free hard cheese labelled as such (the file allows the hard cheeses by name).")
w("- Fresh meat or fish that is marinated, breaded or seasoned (the file allows only unprocessed, unseasoned meat and fish, p.70 and p.73).\n")

w("## 8. Kept exactly as the file says, but worth a look\n")
w("The file lists these as suitable, so they are allowed. I mention them only because they surprised me; I did not change them.\n")
for fid in ["pickled_onions", "apricots_canned", "soy_drink", "soy_yoghurt", "soffritto", "cornflakes", "protein_quark", "carrot_almond_pate", "tomatoes_herbs_canned", "garlic_oil"]:
    f = next(x for x in F if x["id"] == fid)
    w(f"- `{fid}` — {f['name']} ({dutch(f)}; {lines(f)}). {f['note']}")
w("\nThe validator still rejects the bare words *onion* and *garlic*: pickled onions pass only under their own name (\"pickled silverskin onions\"), "
  "and garlic-infused oil only as \"garlic-infused oil\".\n")

w("## 9. Are there enough foods to make meals?\n")
meal_allowed = [f for f in F if f["status"] == "allowed" and f["meal"]]
cats = collections.Counter(f["cat"] for f in meal_allowed)
w(f"Yes, but the variety is limited. {len(meal_allowed)} allowed foods can be used in meals. By group: " +
  ", ".join(f"{k} {v}" for k, v in sorted(cats.items())) + ".\n")
w("- **Enough:** meat, poultry and fish (all fresh and frozen unseasoned kinds), cheese, lactose-free and plant-based dairy, "
  "gluten-free and spelt bread, gluten-free pasta and rice noodles, packaged potatoes, quinoa, buckwheat, millet, polenta, herbs and spices, sauces and oils.")
w("- **Thin:** vegetables are only canned or frozen spinach, kale, carrots, tomatoes and passata, bamboo shoots, baby corn, olives, capers, gherkins, jalapeños and pickled onions. "
  "Fruit is only canned pineapple, mandarins, apricots, strawberries in juice and rhubarb compote. There are no eggs and no plain rice.")
w("- Meals will therefore lean on protein + starch + canned or frozen vegetables. If you approve some basics from section 7 (for example eggs, plain rice, "
  "cucumber, lettuce, zucchini, carrots, blueberries, banana), the variety grows a lot. I did not loosen any rule to make up for this.\n")

w("## 10. Seasons\n")
w("Seasons are not about FODMAP. Pantry, canned and frozen foods fit all seasons. Fresh mackerel is marked summer–autumn, fresh mussels and scallops "
  "autumn–spring, and venison autumn–winter (Dutch seasons). A meal's seasons are the overlap of its ingredients' seasons and the seasons Claude suggests.\n")

w("## Appendix: the full food list\n")
w("Every entry, with its status and reason. Reasons: `file` listed by name; `file_rule` covered by a sentence in the file (all unseasoned meat/fish); "
  "`file_limit_normal` listed with a normal-portion cap; `small_amount_file` / `small_amount_candidate` see sections 3 and 5; `unclear` see section 6; "
  "`not_in_file` see section 7; `prompt` water.\n")
w(table([(f["id"], f["name"], dutch(f), "✅ allowed" if f["status"] == "allowed" else "⛔ not allowed", f["reason"], lines(f)) for f in F],
        ["id", "English", "Dutch (file)", "Status", "Reason", "Source lines"]))
open("FODMAP-REVIEW.md", "w").write("\n".join(md) + "\n")
print("FODMAP-REVIEW.md written,", len(md), "blocks")
