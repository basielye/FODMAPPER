"""Build data/foods.json from data/source-lines.json.

Every product line of the FODMAP file is mapped to exactly one food entry by the rules below.
The build fails if a line matches no rule, so nothing in the file can be silently dropped.

Status vocabulary
  allowed                 the food may appear in meals
  not_allowed             the food never appears in meals

Reason vocabulary
  file                    listed by name in the file -> allowed
  file_rule               covered by a general sentence in the file ("all fish ...") -> allowed
  file_limit_normal       listed, and the file gives a per-time limit that is a normal portion -> allowed with a cap
  small_amount_file       the file itself says it is low FODMAP only in small amounts -> not allowed
  small_amount_candidate  the file is silent; flagged by Claude as a likely small-amount food -> not allowed
  unclear                 Claude could not tell for sure what the product is -> not allowed
  not_in_file             a common basic the file does not list -> not allowed until you approve it
  prompt                  allowed because your prompt says so (water) -> allowed

Run: python3 tools/build_foods.py
"""
import json, re, sys, collections

SRC = "data/source-lines.json"
OUT = "data/foods.json"

ALL_SEASONS = ["spring", "summer", "autumn", "winter"]
FOODS = collections.OrderedDict()
RULES = []


def food(id, en, nl, cat, store="pantry", status="allowed", reason="file", meal=True, syn=(), note="",
         cap=None, unit="g", season=None, icon=None):
    assert id not in FOODS, id
    FOODS[id] = {
        "id": id, "name": en, "nl": nl, "cat": cat, "store": store, "status": status, "reason": reason,
        "meal": meal, "syn": list(syn), "note": note, "cap": cap, "unit": unit,
        "season": season or ALL_SEASONS, "icon": icon or cat, "source": [],
    }


def rule(id, section, product, sub=None, brand=None, prio=0):
    RULES.append((prio, len(RULES), id, section, re.compile(product, re.I), re.compile(sub, re.I) if sub else None,
                  re.compile(brand, re.I) if brand else None))


SA = dict(status="not_allowed", reason="small_amount_candidate")
SAF = dict(status="not_allowed", reason="small_amount_file")
UNC = dict(status="not_allowed", reason="unclear")
NIF = dict(status="not_allowed", reason="not_in_file")
NUT_NOTE = "The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time."
CHOC_NOTE = "The file (p.2) says pure chocolate is low FODMAP only up to 30 g."
OAT_NOTE = "Flagged by Claude: oats are commonly listed as low FODMAP only up to about half a cup."
COCO_NOTE = "Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings."

# ---------------------------------------------------------------- Aardappelen
S = "Aardappelen"
food("baby_potatoes", "Baby potatoes (chilled, plain)", "Krieltjes", "potato", "fridge", syn=["baby potatoes", "new potatoes", "krieltjes"], unit="g")
rule("baby_potatoes", S, r"^Krieltjes")
food("potato_wedges", "Potato wedges (chilled or frozen)", "Aardappelpartjes", "potato", "freezer", syn=["potato wedges", "wedges"])
rule("potato_wedges", S, r"^Aardappelpartjes")
food("potato_slices", "Sliced potatoes (chilled or frozen)", "Aardappelschijfjes", "potato", "fridge", syn=["sliced potatoes", "potato slices"])
rule("potato_slices", S, r"^Aardappelschijfjes")
food("roasting_potatoes", "Small roasting potatoes (chilled)", "Bakaardappeltjes", "potato", "fridge", syn=["roasting potatoes", "roast potatoes"])
rule("roasting_potatoes", S, r"^Bakaardappeltjes")
food("gnocchi", "Gnocchi (AH fresh, Schär, Farabella)", "Gnocchi", "pasta", "fridge", syn=["gnocchi", "potato gnocchi"])
rule("gnocchi", S, r"^Gnocchi")
rule("gnocchi", "Pasta en deegwaren", r"^Gnocchi")
food("sweet_potato_fries", "Sweet potato fries and cubes", "Zoete aardappel frites / blokjes / ovenfriet", "potato", "freezer",
     syn=["sweet potato", "sweet potato fries", "sweet potatoes", "zoete aardappel"],
     note="Flagged by Claude: sweet potato is commonly listed as low FODMAP only up to about 75 g.", **SA)
rule("sweet_potato_fries", S, r"zoete aardappel")
food("potato_cubes", "Potato cubes (frozen)", "Aardappeldobbelsteentjes", "potato", "freezer", syn=["potato cubes", "diced potatoes"])
rule("potato_cubes", S, r"^Aardappeldobbelsteentjes")
food("potato_bites", "Airfryer potato bites (Aviko)", "Airfryer aardappelkrokantjes", "potato", "freezer", syn=["potato bites"])
rule("potato_bites", S, r"aardappelkrokantjes")
food("rosti", "Rösti (Aviko)", "Rösti original", "potato", "freezer", syn=["rosti", "rösti", "hash browns"])
rule("rosti", S, r"^Rösti")
food("aviko_ras", "Aviko 'Ras original' (product type unclear)", "Ras original", "potato", "freezer", meal=False,
     note="Not sure what kind of potato product this is.", **UNC)
rule("aviko_ras", S, r"^Ras original")
food("fries", "Fries (chilled or frozen, listed brands)", "Friet / frites / patat", "fries", "freezer",
     syn=["fries", "french fries", "chips", "oven fries", "frites", "patat", "friet"])
rule("fries", S, r"fri(e)?t|frites|fries")
food("instant_mash", "Instant mashed potato (listed brands)", "Aardappelpuree (gedroogd)", "potato", "pantry",
     syn=["mashed potato", "mash", "instant mash", "aardappelpuree", "puree"])
rule("instant_mash", S, r"puree|mash")

# ---------------------------------------------------------------- Bakmiddelen
S = "Bakmiddelen"
food("gf_flour", "Gluten-free plain flour or flour mix (listed brands)", "Glutenvrije bloem / meelmix", "flour",
     syn=["gluten-free flour", "gluten free flour", "plain flour", "flour mix"])
rule("gf_flour", S, r"^(All purpose|Basic flour|Bloem, glutenvrij|Mehl - Farine|Vrij van gluten meelmix|White flour|4 Corn)", sub="Bakmixen")
food("gf_self_raising_flour", "Gluten-free self-raising flour", "Glutenvrij zelfrijzend bakmeel", "flour",
     syn=["gluten-free self-raising flour", "self-raising flour"])
rule("gf_self_raising_flour", S, r"self raising|zelfrijzend", sub="Bakmixen")
food("biobim", "Biobim Baby / Babyplus (product type unclear)", "Biobim Baby / Babyplus", "flour", meal=False,
     note="Not sure what this product is (a baking aid or a baby cereal).", **UNC)
rule("biobim", S, r"^Biobim")
food("semper_fin_mix", "Semper 'Fin mix' (product type unclear)", "Fin mix", "flour", meal=False,
     note="Probably a gluten-free flour mix, but the file does not say.", **UNC)
rule("semper_fin_mix", S, r"^Fin mix")
food("buckwheat", "Buckwheat (grains, grits or flour)", "Boekweit(meel) / boekweitgrutten", "grain",
     syn=["buckwheat", "buckwheat flour", "buckwheat groats", "buckwheat grits", "boekweit"])
rule("buckwheat", S, r"buckwheat flour|^Boekweit")
rule("buckwheat", "Brood en broodvervangers", r"Buckwheat grits")
food("agar_agar", "Agar-agar", "Agar-Agar", "baking", syn=["agar", "agar-agar"])
rule("agar_agar", S, r"^Agar")
food("arrowroot", "Arrowroot", "Arrowroot", "baking", syn=["arrowroot"])
rule("arrowroot", S, r"^Arrowroot")
food("baking_powder", "Baking powder", "Bakpoeder / wijnsteenbakpoeder", "baking", syn=["baking powder", "bakpoeder"], unit="tsp")
rule("baking_powder", S, r"^(Bakpoeder|Baking powder|Wijnsteenbakpoeder)")
food("baking_soda", "Baking soda", "Baksoda", "baking", syn=["baking soda", "bicarbonate of soda", "baksoda"], unit="tsp")
rule("baking_soda", S, r"^Baksoda")
food("gelatine", "Gelatine sheets", "Gelatineblaadjes", "baking", syn=["gelatine", "gelatin", "gelatine sheets"], unit="pcs")
rule("gelatine", S, r"^Gelatine")
food("xanthan_gum", "Xanthan gum", "Xanthaangom", "baking", syn=["xanthan gum", "xanthan"], unit="tsp")
rule("xanthan_gum", S, r"^Xanthaan")
food("gf_bread_mix", "Gluten-free bread mix (listed brands)", "Broodmix (glutenvrij)", "flour",
     syn=["gluten-free bread mix", "bread mix"])
rule("gf_bread_mix", S, r".", sub="Broodmixen")
food("gf_cake_mix", "Gluten-free cake or baking mix (listed brands, no chocolate)", "Cakemix / bakmix (glutenvrij)", "flour",
     syn=["gluten-free cake mix", "cake mix", "baking mix"])
rule("gf_chocolate_baking_mix", S, r"choc|brownie|schoko|cacao|cocoa", sub="(Cake|Bakmixen)")
rule("gf_cake_mix", S, r"cake|cakemix|kuchen|margherita|pondan|taartbodem|baking mix|donut", sub="(Cake|Bakmixen)")
food("gf_chocolate_baking_mix", "Gluten-free chocolate or brownie baking mix", "Brownie- / chocolademix", "flour", meal=False,
     note=CHOC_NOTE + " Mixes based on chocolate or cocoa are treated the same way.", **SA)
food("lassie_rice_base", "Lassie 'Rijstbodem zoet' (product type unclear)", "Rijstbodem zoet", "grain", meal=False,
     note="Not sure what this rice product is.", **UNC)
rule("lassie_rice_base", S, r"^Rijstbodem")
food("potato_starch", "Potato starch", "Aardappelzetmeel", "flour", syn=["potato starch", "potato flour"])
rule("potato_starch", S, r"^Aardappelzetmeel")
food("almond_flour", "Almond flour (ground almonds)", "Amandelmeel", "nut", syn=["almond flour", "ground almonds", "almond meal", "amandelmeel"],
     note=NUT_NOTE + " Almond flour is ground almonds.", **SA)
rule("almond_flour", S, r"^Amandelmeel")
food("millet", "Millet", "Gierst", "grain", syn=["millet", "gierst"])
rule("millet", S, r"^Gierst")
food("oats", "Oats, oat flakes, oat bran (any form)", "Havermout / havervlokken / haverzemelen", "grain",
     syn=["oats", "oat", "oatmeal", "porridge oats", "rolled oats", "oat bran", "oat flakes", "porridge", "havermout", "granola", "muesli", "flapjack"],
     note=OAT_NOTE, **SA)
rule("oats", S, r"^Haver")
food("polenta", "Polenta (cornmeal)", "Maisgriesmeel / maïsmeel (polenta)", "grain", syn=["polenta", "cornmeal", "maize meal", "corn semolina"])
rule("polenta", S, r"^Ma[iï]sgriesmeel|^Maïsmeel")
food("cornflour", "Cornflour (cornstarch, Maïzena)", "Maïzena (maïszetmeel)", "flour", syn=["cornflour", "cornstarch", "corn starch", "maizena"], unit="tbsp")
rule("cornflour", S, r"^Maïzena")
food("rice_flour", "Rice flour (all kinds)", "Rijstmeel, alle soorten", "flour", syn=["rice flour", "rijstmeel", "brown rice flour"],
     note="The file lists rice FLOUR of all kinds (paella, pandan, risotto, white, brown...). Plain rice grains are a separate entry.")
rule("rice_flour", S, r"^Rijstmeel")
food("spelt_flour", "Spelt flour (100% spelt)", "Speltbloem, 100% spelt", "flour", syn=["spelt flour", "speltbloem"])
rule("spelt_flour", S, r"^Speltbloem")
food("glutinous_rice_flour", "Glutinous (sticky) rice flour", "Kleefrijstmeel", "flour", syn=["glutinous rice flour", "sticky rice flour"])
rule("glutinous_rice_flour", S, r"^Sticky rice flour")
food("teff", "Teff (grain or flour)", "Teff", "grain", syn=["teff", "teff flour"])
rule("teff", S, r"^Teff")
food("tapioca_starch", "Tapioca starch", "Tapiocazetmeel", "flour", syn=["tapioca", "tapioca starch", "tapioca flour"])
rule("tapioca_starch", S, r"^Tapioca")
food("quinoa", "Quinoa", "Quinoa", "grain", syn=["quinoa"])
rule("quinoa", S, r"^Quinoa")
food("gf_breadcrumbs", "Gluten-free breadcrumbs (listed brands)", "Paneermeel (glutenvrij)", "flour",
     syn=["gluten-free breadcrumbs", "breadcrumbs", "panko", "crumbs", "paneermeel"])
rule("gf_fish_batter", S, r"^Visbakmeel")
rule("gf_breadcrumbs", S, r".", sub="Paneermeel")
food("gf_fish_batter", "Gluten-free fish batter mix (Smedes)", "Visbakmeel, glutenvrij", "flour", syn=["fish batter mix", "batter mix"])
food("gf_pancake_mix", "Gluten-free pancake mix (listed brands)", "Pannenkoekmix (glutenvrij)", "flour",
     syn=["gluten-free pancake mix", "pancake mix", "waffle mix"])
rule("gf_pancake_mix", S, r".", sub="Pannenkoek")
food("vanilla_dessert_powder", "Vanilla dessert powder (Joannusmolen Biodessert)", "Biodessert vanille (poeder)", "dessert", syn=["vanilla dessert powder"])
rule("vanilla_dessert_powder", S, r"^Biodessert")
rule("vanilla_dessert_powder", "(Plantaardige) zuivel", r"^Biodessert")
food("cocoa_powder", "Cocoa powder", "Cacaopoeder", "chocolate", syn=["cocoa", "cocoa powder", "cacao", "cacao powder"],
     note=CHOC_NOTE + " Flagged by Claude: cocoa powder is commonly listed as low FODMAP only in small amounts.", **SA)
rule("cocoa_powder", S, r"^Cacaopoeder")
food("custard_powder", "Custard powder (Koopmans)", "Custardpoeder", "dessert", syn=["custard powder", "custard"])
rule("custard_powder", S, r"^Custard")
food("white_icing", "White icing (dr. Oetker)", "Glazuur, wit", "baking", meal=False, syn=["icing", "white icing", "glaze"])
rule("white_icing", S, r"^Glazuur")
food("strawberry_jelly_pudding", "Strawberry jelly pudding powder (dr. Oetker)", "Jellypudding, aardbeiensmaak", "dessert", syn=["jelly pudding", "strawberry jelly"])
rule("strawberry_jelly_pudding", S, r"^Jellypudding")
food("desiccated_coconut", "Desiccated coconut", "Kokosrasp", "nut", syn=["desiccated coconut", "shredded coconut", "coconut flakes", "grated coconut", "kokosrasp"],
     note=COCO_NOTE, **SA)
rule("desiccated_coconut", S, r"^Kokosrasp")
food("chocolate", "Chocolate and chocolate products (any)", "Chocolade (alle)", "chocolate",
     syn=["chocolate", "dark chocolate", "milk chocolate", "white chocolate", "chocolate chips", "chocolade", "pure chocolade", "hagelslag", "chocolate sprinkles", "chocolate spread", "nutella"],
     note=CHOC_NOTE, **SAF)
rule("chocolate", S, r"^Schoko")
food("candied_peel", "Candied lemon or orange peel (Lecker's)", "Snippers, citroen/sinaasappel", "baking", syn=["candied peel", "candied orange peel", "candied lemon peel"])
rule("candied_peel", S, r"^Snippers")
food("taartina", "dr. Oetker 'Taartina' (product type unclear)", "Taartina", "baking", meal=False,
     note="Probably a cake glaze or filling powder; not sure.", **UNC)
rule("taartina", S, r"^Taartina")
food("vanilla_extract", "Vanilla extract (Cook)", "Vanille bourbon extract", "spice", syn=["vanilla extract", "vanilla essence"], unit="tsp")
rule("vanilla_extract", S, r"^Vanille bourbon")
food("instant_vanilla_pudding", "Instant vanilla pudding mix (Arche)", "Vanille pudding (instant pudding mix)", "dessert", syn=["vanilla pudding mix", "instant vanilla pudding"])
rule("instant_vanilla_pudding", S, r"^Vanille pudding")
food("rice_cereal_flour", "Rice cereal flour (Bambix, plain or vanilla)", "Rijstebloem naturel / vanille", "flour", syn=["rice cereal", "rijstebloem"])
rule("rice_cereal_flour", S, r"^Rijstebloem")

# ---------------------------------------------------------------- Bouillon en soep
S = "Bouillon en soep"
food("stock_chicken", "Chicken stock (listed: Maggi low-salt or natural cubes, Struik, Jumbo jar)", "Kippenbouillon (genoemde merken)", "stock",
     syn=["chicken stock", "chicken broth", "chicken stock cube", "kippenbouillon"], unit="pcs")
rule("stock_chicken", S, r"kip|Kippen", sub="Bouillon")
food("stock_beef", "Beef stock (listed: Knorr, Struik, Jumbo, Kania, De Hete Ketel)", "Runderbouillon (genoemde merken)", "stock",
     syn=["beef stock", "beef broth", "beef stock cube", "runderbouillon"], unit="pcs")
rule("stock_beef", S, r"rund|Runder", sub="Bouillon")
food("stock_vegetable", "Vegetable or herb stock powder (Vetara vegetarian base, Maggi garden herbs)", "Bouillonpoeder (Vetara, Maggi tuinkruiden)", "stock",
     syn=["vegetable stock", "vegetable broth", "herb stock", "stock powder", "groentebouillon"], unit="tsp")
rule("stock_vegetable", S, r"bouillonpoeder", sub="Bouillon")
food("stock_cube_maggi", "Maggi stock cubes (plain)", "Bouillonblokjes (Maggi)", "stock", syn=["maggi stock cube", "stock cube", "bouillon cube"], unit="pcs")
rule("stock_cube_maggi", S, r"^Bouillonblokjes$", brand=r"Maggi")
food("drinking_broth", "Instant drinking broth (Knorr tomato, Maggi Opkikker)", "Drinkbouillon", "stock", meal=False, syn=["drinking broth", "cup soup"])
rule("drinking_broth", S, r"drinkbouillon", sub="Bouillon")
food("broth_soup_mix", "Clear broth soup mix (Honig Bouillonsoep)", "Bouillonsoep (Honig)", "stock", syn=["broth soup mix", "bouillon soup"], unit="g")
rule("broth_soup_mix", S, r"^Bouillonsoep")
food("chicken_soup_herbs", "Chicken soup herb mix (Maggi)", "Smaakmaker kippensoep kruidenmix", "spice", syn=["chicken soup herb mix", "soup herbs"], unit="tsp")
rule("chicken_soup_herbs", S, r"^Smaakmaker")

# ---------------------------------------------------------------- Brood en broodvervangers
S = "Brood en broodvervangers"
BREAD_CAP = {"qty": 2, "unit": "slice", "why": "The file (p.17) says preferably no more than 2 to 3 slices of bread or bread replacements per time; the app uses the lower number."}
CRACKER_CAP = {"qty": 2, "unit": "pcs", "why": "The file (p.17) says preferably no more than 2 to 3 slices of bread or pieces of bread replacement per time; the app uses the lower number."}
food("spelt_sourdough_bread", "100% spelt sourdough bread (listed)", "100% zuurdesem speltbrood", "bread", "pantry", reason="file_limit_normal",
     syn=["spelt sourdough bread", "spelt sourdough", "spelt bread", "sourdough spelt bread", "speltbrood"], cap=BREAD_CAP, unit="slice")
rule("spelt_sourdough_bread", S, r"Zuurdesem spelt|spelt desem|Desembol|Desembrood|Oberlander|Pain epeautre|Speltbol|^Speltbrood|Camusettes")
food("gf_fruit_bread", "Gluten-free fruit bread (Bakker Leo)", "Vruchtenbrood, glutenvrij", "bread", reason="file_limit_normal",
     syn=["gluten-free fruit bread", "fruit bread"], cap=BREAD_CAP, unit="slice")
rule("gf_fruit_bread", S, r"^Vruchtenbrood")
food("gf_rolls", "Gluten-free rolls, baguettes or ciabatta (listed brands)", "Glutenvrije broodjes / baguette / ciabatta", "bread", reason="file_limit_normal",
     syn=["gluten-free roll", "gluten-free rolls", "gluten-free baguette", "gluten-free ciabatta", "gluten-free bun", "gluten-free panini", "gluten-free bread roll"],
     cap={"qty": 2, "unit": "pcs", "why": BREAD_CAP["why"]}, unit="pcs")
rule("gf_rolls", S, r"broodjes|bolletjes|baguette|bagquette|Ciabatta|Panini|Bon Matin|Mehrkornbr", sub="^Brood$")
food("gf_croissant", "Gluten-free croissant (Proceli)", "Croissant (glutenvrij)", "bread", reason="file_limit_normal",
     syn=["gluten-free croissant", "croissant"], cap={"qty": 2, "unit": "pcs", "why": BREAD_CAP["why"]}, unit="pcs")
rule("gf_croissant", S, r"^Croissant")
food("gf_pita", "Gluten-free pita (Genius)", "Pittabroodjes, glutenvrij", "bread", reason="file_limit_normal",
     syn=["gluten-free pita", "gluten-free pitta", "pita", "pitta"], cap={"qty": 2, "unit": "pcs", "why": BREAD_CAP["why"]}, unit="pcs")
rule("gf_pita", S, r"^Pittabroodjes", prio=1)
food("gf_bread", "Gluten-free sliced bread (listed brands)", "Glutenvrij brood (genoemde merken)", "bread", reason="file_limit_normal",
     syn=["gluten-free bread", "gluten free bread", "gluten-free toast", "gluten-free sandwich bread", "glutenvrij brood"], cap=BREAD_CAP, unit="slice")
rule("gf_bread", S, r"brood|Meisterb|Busbrood|^Yam biologisch desem", sub="^Brood$")
food("spelt_wraps", "Spelt wraps and spelt pitas (La Bio Idea, TerraSana, AH)", "Piadina wrap spelt / pitabroodjes spelt", "bread", reason="file_limit_normal",
     syn=["spelt wrap", "spelt wraps", "spelt pita", "piadina"], cap={"qty": 2, "unit": "pcs", "why": BREAD_CAP["why"]}, unit="pcs")
rule("spelt_wraps", S, r"Piadina|Pitabroodjes, spelt")
food("spelt_crackers", "Spelt crackers and spelt wafers (listed)", "Speltwafels / matze crackers spelt", "cracker", reason="file_limit_normal",
     syn=["spelt crackers", "spelt wafers", "spelt crispbread"], cap=CRACKER_CAP, unit="pcs")
rule("chocolate", S, r"choc|chocolate|cacao|cocoa|Coco Pops|Choco")
rule("spelt_crackers", S, r"Matze|Speltwafel|Oerrr wafels")
food("seed_crackers", "Flaxseed, sesame or walnut crackers (Emile Noel)", "Lijnzaad- / sesam- / walnootcrackers", "cracker",
     syn=["flaxseed crackers", "sesame crackers", "walnut crackers", "seed crackers"], note=NUT_NOTE + " These crackers are made mainly of seeds or nuts.", **SA)
rule("seed_crackers", S, r"^(Lijnzaadcrackers|Sesamcrackers|Walnootcrackers)")
food("rice_cakes", "Rice cakes and rice crispbread (listed)", "Rijstwafels / rice thins / ricetoast", "cracker", reason="file_limit_normal",
     syn=["rice cakes", "rice cake", "rice wafers", "rice thins", "rice crispbread", "rijstwafels"], cap=CRACKER_CAP, unit="pcs")
rule("rice_cakes", S, r"^(Rice|Rijstwafel|Rijstrepen|Brown Rice Thins|Ricetoast)", sub="Broodvervangers")
food("corn_cakes", "Corn cakes and corn thins (listed)", "Maiswafels / corn thins", "cracker", reason="file_limit_normal",
     syn=["corn cakes", "corn thins", "corn crispbread", "maiswafels"], cap=CRACKER_CAP, unit="pcs")
rule("corn_cakes", S, r"^(Corn 100%|Corn flax|Corn Thins|Maïswafels)", sub="Broodvervangers")
food("gf_rusks", "Gluten-free rusks (beschuit)", "Beschuit (glutenvrij)", "cracker", reason="file_limit_normal",
     syn=["gluten-free rusks", "rusks", "beschuit"], cap=CRACKER_CAP, unit="pcs")
rule("gf_rusks", S, r"beschuit|Biscotes|Crisp rolls")
food("gf_crackers", "Gluten-free crackers and crispbread (listed brands)", "Crackers / knäckebröd (glutenvrij)", "cracker", reason="file_limit_normal",
     syn=["gluten-free crackers", "gluten-free crispbread", "crackers", "crispbread", "knäckebröd", "crostini"], cap=CRACKER_CAP, unit="pcs")
rule("gf_crackers", S, r".", sub="Broodvervangers")
rule("gf_crackers", "Chips en snacks", r"^Crostini")
food("cornflakes", "Cornflakes (listed brands, incl. corn-buckwheat flakes)", "Cornflakes", "cereal", syn=["cornflakes", "corn flakes"])
rule("cornflakes", S, r"cornflakes|Mais boekweit flakes")
food("puffed_rice", "Puffed rice cereal (Rice Krispies, Rude Health)", "Rice Krispies / puffed brown rice", "cereal", syn=["puffed rice", "rice krispies", "rice puffs"])
rule("puffed_rice", S, r"Rice Krispies|Puffed Brown Rice")
food("teff_cereal", "Teff breakfast cereal (Zonnatura)", "Teff oergranenontbijt", "cereal", syn=["teff cereal"])
rule("teff_cereal", S, r"^Teff")
food("multigrain_porridge", "Gluten-free multigrain porridge (Consenza)", "Ontbijtpap meergranen", "cereal", syn=["multigrain porridge", "breakfast porridge mix"])
rule("multigrain_porridge", S, r"^Ontbijtpap")
food("corn_rice_crispibread", "Corn/rice crispibread (Orgran)", "Corn/Rice crispibread", "cracker", reason="file_limit_normal", syn=["corn rice crispibread"], cap=CRACKER_CAP, unit="pcs")
rule("corn_rice_crispibread", S, r"^Corn/Rice")
food("nut_granola", "Nut crunch cereal (I am)", "Notencrunchy", "cereal", note=NUT_NOTE, syn=["nut granola", "nut crunch"], **SA)
rule("nut_granola", S, r"^Notencrunchy")
rule("oats", S, r"oat|haver|granola|Crunch, Gluten|Muesli|Shake awake", sub="Ontbijtgranen")

# ---------------------------------------------------------------- Broodbeleg
S = "Broodbeleg"
rule("chocolate", S, r"choc|hagel|Duopasta|cacao")
food("jam_strawberry", "Strawberry jam or fruit spread (listed)", "Aardbeienjam / fruitspread aardbei", "spread", syn=["strawberry jam", "strawberry spread"], unit="tbsp")
rule("jam_strawberry", S, r"aardbei", sub="Zoet")
food("jam_raspberry", "Raspberry jam or fruit spread (listed)", "Frambozenjam / fruitspread frambozen", "spread", syn=["raspberry jam", "raspberry spread"], unit="tbsp")
rule("jam_raspberry", S, r"framboz", sub="Zoet")
food("jam_other", "Other listed jams (cranberry, cranberry-pomegranate, four fruits, ginger)", "Cranberryjam / gemberjam / vier vruchten", "spread",
     syn=["cranberry jam", "ginger jam", "cranberry compote"], unit="tbsp")
rule("jam_other", S, r"Cranberry|Gember|vier vruchten", sub="Zoet")
food("marmalade", "Orange marmalade (listed)", "Sinaasappelmarmelade", "spread", syn=["marmalade", "orange marmalade"], unit="tbsp")
rule("marmalade", S, r"marmelade", sub="Zoet")
food("lemon_curd", "Lemon curd (Mariënwaerdt)", "Lemon curd", "spread", syn=["lemon curd"], unit="tbsp")
rule("lemon_curd", S, r"^Lemon curd")
food("sweet_sprinkles", "Dutch sweet sprinkles without chocolate (anise, forest fruit, muisjes)", "Anijshagel / bosvruchtenhagel / muisjes", "spread",
     syn=["anise sprinkles", "muisjes", "fruit sprinkles"], unit="tbsp")
rule("sweet_sprinkles", S, r"Anijshagel|Bosvruchtenhagel|muisjes", sub="Zoet", prio=1)
food("vlokfeest", "De Ruijter 'Vlokfeest' (flavour unclear)", "Vlokfeest", "spread", meal=False, note="Sweet flakes; the flavour is not stated, it may contain chocolate.", **UNC)
rule("vlokfeest", S, r"^Vlokfeest")
food("coconut_bread_slices", "Coconut bread slices (kokosbrood)", "Kokosbrood", "spread", syn=["kokosbrood", "coconut bread"], note=COCO_NOTE, **SA)
rule("coconut_bread_slices", S, r"^Kokosbrood")
food("coconut_paste", "White coconut paste (So Vegan So Fine)", "Witte kokospasta", "spread", syn=["coconut paste", "coconut butter"], note=COCO_NOTE, **SA)
rule("coconut_paste", S, r"kokospasta")
food("corn_malt_syrup", "Corn malt syrup (Horizon)", "Maïsmoutstroop", "sugar", syn=["corn malt syrup"], unit="tbsp")
rule("corn_malt_syrup", S, r"^Maïsmoutstroop")
food("speculoos_spread", "Speculoos spread (Bio Today)", "Speculoos butter", "spread", syn=["speculoos spread", "biscoff spread", "cookie butter"], unit="tbsp")
rule("speculoos_spread", S, r"^Speculoos")
food("peanut_butter", "Peanut butter (any)", "Pindakaas", "nut", syn=["peanut butter", "pindakaas", "peanut paste"], note=NUT_NOTE + " Peanut butter is made of peanuts.", unit="tbsp", **SA)
rule("peanut_butter", S, r"pindakaas|peanut")
food("nut_butter", "Nut butters (almond, hazelnut, mixed nut)", "Notenpasta (amandel, hazelnoot, gemengd)", "nut",
     syn=["almond butter", "hazelnut butter", "nut butter", "almond paste", "hazelnut paste", "amandelpasta", "hazelnootpasta"], note=NUT_NOTE, unit="tbsp", **SA)
rule("nut_butter", S, r"Almond butter|Amandelpasta|notenpasta|Hazelnootpasta")
food("seed_butter", "Seed butters and tahini (sesame, sunflower, pumpkin seed)", "Tahin / zonnebloempasta / pompoenpittenpasta", "nut",
     syn=["tahini", "tahina", "tahin", "sesame paste", "sunflower seed butter", "pumpkin seed butter"], note=NUT_NOTE + " These pastes are ground seeds.", unit="tbsp", **SA)
rule("seed_butter", S, r"Tahin|Sunflower seed|Zonnebloempasta|Pompoenpittenpasta")
food("egg_salad", "Egg salad with chives (AH, chilled)", "Eiersalade met bieslook (versafdeling)", "spread", "fridge", syn=["egg salad"], unit="g")
rule("egg_salad", S, r"^Eiersalade")
food("cucumber_salad", "Cucumber salad (AH, chilled)", "Komkommersalade", "spread", "fridge", syn=["cucumber salad"], unit="g")
rule("cucumber_salad", S, r"^Komkommersalade")
food("veg_pate", "Vegetarian pâté (Tartex, Zonnatura)", "Vegetarische paté", "spread", "fridge", syn=["vegetarian pate", "vegetarian pâté", "veggie pate"], unit="g")
rule("veg_pate", S, r"^Vegetarische paté")
food("carrot_almond_pate", "Carrot-almond pâté (BioToday)", "Wortel-amandel paté", "spread", syn=["carrot almond pate", "carrot-almond pâté"], unit="g")
rule("carrot_almond_pate", S, r"^Wortel-amandel")

# ---------------------------------------------------------------- Chips en snacks
S = "Chips en snacks"
food("peanut_flips", "Peanut flips (AH)", "Pinda flips", "snack", meal=False, syn=["peanut flips"], note=NUT_NOTE, **SA)
rule("peanut_flips", S, r"^Pinda flips")
food("tortilla_chips", "Tortilla or nacho chips, plain (listed)", "Tortilla chips / nacho chips / corn chips", "snack",
     syn=["tortilla chips", "nacho chips", "nachos", "corn chips"])
rule("tortilla_chips", S, r"tortilla|nacho|corn chips")
food("popcorn", "Popcorn (listed)", "Popcorn", "snack", syn=["popcorn"])
rule("popcorn", S, r"^Popcorn")
food("prawn_crackers", "Prawn crackers (kroepoek, listed)", "Kroepoek", "snack", syn=["prawn crackers", "kroepoek", "krupuk"])
rule("prawn_crackers", S, r"^Kroepoek")
food("rice_snacks", "Rice and quinoa snacks (AH Japanse blaadjes, Koh Thai, Simply7)", "Rijstcrackers / rice snacks / quinoa chips", "snack",
     syn=["rice crackers", "rice snacks", "japanese rice crackers", "quinoa chips"])
rule("rice_snacks", S, r"Japanse blaadjes|Rice snacks|Quinoa chips")
food("chilli_crackers", "Spicy chilli crackers (Snacks of the World)", "Chilli crackers, spicy", "snack", meal=False, syn=["chilli crackers"])
rule("chilli_crackers", S, r"^Chilli crackers")
food("roasted_corn_snack", "Roasted salted corn (AH)", "Geroosterde mais, gezouten", "snack", syn=["roasted corn", "corn nuts"])
rule("roasted_corn_snack", S, r"^Geroosterde mais")
food("gf_breadsticks", "Gluten-free breadsticks and crackers (Schär Salinis, soepstengels)", "Soepstengels / Salinis", "snack", reason="file_limit_normal",
     syn=["gluten-free breadsticks", "breadsticks", "grissini", "soepstengels"], cap=CRACKER_CAP, unit="pcs")
rule("gf_breadsticks", S, r"Soepstengels|Salinis")
food("corn_pretzels", "Corn pretzels and pretzel sticks (3Pauly)", "Zoute krakelingen / zoute stokjes (mais)", "snack", syn=["corn pretzels", "pretzels", "pretzel sticks"])
rule("corn_pretzels", S, r"^Zoute (krakelingen|stokjes)")
food("shin_mix", "Terrasana 'Shin mix' (contents unclear)", "Shin mix", "snack", meal=False, note="A snack mix; the file does not say what is in it.", **UNC)
rule("shin_mix", S, r"^Shin mix")
food("crispy_bacon_snack", "Crispy bacon snack (AH Zeeuws knabbelspek)", "Zeeuws knabbelspek", "snack", syn=["crispy bacon bits", "bacon crisps"])
rule("crispy_bacon_snack", S, r"knabbelspek")
food("potato_chips", "Potato crisps, plain, salted or pepper (listed)", "Chips (naturel / zeezout / peper)", "snack",
     syn=["potato chips", "crisps", "potato crisps", "pringles"])
rule("potato_chips", S, r".")

# ---------------------------------------------------------------- Chocolade
rule("chocolate", "Chocolade", r".")

# ---------------------------------------------------------------- Dranken
S = "Dranken, koffie en thee"
food("fruit_juice", "Fruit and vegetable juices (orange, cranberry, berry, carrot)", "Vruchtensap (sinaasappel, cranberry, bes, wortel)", "drink", "fridge", meal=False,
     syn=["orange juice", "cranberry juice", "fruit juice", "carrot juice", "juice"],
     note="Flagged by Claude: fruit juices are commonly listed as low FODMAP only in a small glass.", unit="ml", **SA)
rule("fruit_juice", S, r"sap|^(Acai Berry|Blueberry|Cranberry)$|Cranberry (blueberry|classic|light)|Cranberry, fris", sub="Zonder")
food("cocoa_drinks", "Cocoa drinks and mocha (Nesquik, Nescafé Mocca, chocolate milks)", "Chocolademelk / Nesquik / Nescafé Mocca", "drink", meal=False,
     syn=["hot chocolate", "chocolate milk", "cocoa drink", "mocha"], note=CHOC_NOTE + " Cocoa drinks are treated the same way.", unit="ml", **SA)
rule("cocoa_drinks", S, r"Mocca|Nesquick")
food("soft_drinks", "Soft drinks and flavoured waters (listed)", "Frisdrank (genoemde soorten)", "drink", meal=False, syn=["soft drink", "cola", "soda", "lemonade"], unit="ml")
rule("soft_drinks", S, r"^(7-up|Coca|Cola|Dr\. Pepper|Finley|Fernandes|Orangina|Pepsi|Schwepp|Sprite|Tonic|Sparkling|Spa Fruit)")
rule("soft_drinks", S, r"Crystal Clear|^(Cranberry lime|Lemon passionfruit|Orange mandarin|Raspberry blueberry)$")
food("mineral_water", "Mineral water, still or sparkling (Spa, AH)", "Mineraalwater", "drink", meal=False, syn=["mineral water", "sparkling water"], unit="ml")
rule("mineral_water", S, r"mineraalwater|Spa Subtile")
food("iced_tea", "Iced tea (listed)", "Ice tea", "drink", meal=False, syn=["iced tea", "ice tea"], unit="ml")
rule("iced_tea", S, r"ice tea|Ice tea|Black tea sparkling|Green tea mango")
food("lemonade_syrup", "Lemonade syrups and cordials (listed)", "Limonadesiroop", "drink", meal=False, syn=["cordial", "lemonade syrup", "syrup drink"], unit="ml")
rule("lemonade_syrup", S, r".", sub="Limonadesiropen")
food("sports_drinks", "Sports drinks (listed)", "Sportdrank", "drink", meal=False, syn=["sports drink"], unit="ml")
rule("sports_drinks", S, r".", sub="Sportdranken")
food("tea", "Tea and herbal tea (listed)", "Thee / kruidenthee", "tea", meal=False, syn=["tea", "green tea", "black tea", "rooibos", "mint tea", "herbal tea"], unit="pcs")
rule("tea", S, r".", sub="Thee")
food("coffee", "Coffee and espresso (any brand)", "Koffie / espresso / oploskoffie", "coffee", meal=False, syn=["coffee", "espresso", "instant coffee"], unit="ml")
rule("coffee", S, r"Espresso|Koffie")

# ---------------------------------------------------------------- Fruit- en groenteconserven
S = "Fruit- en groenteconserven"
food("strawberries_canned", "Strawberries in juice (AH, jar)", "Aardbeien, hele, op sap", "fruit", syn=["canned strawberries", "strawberries in juice"])
rule("strawberries_canned", S, r"^Aardbeien")
food("apricots_canned", "Apricots in jar or light syrup (AH, Del Monte)", "Abrikozen in glas / op lichte siroop", "fruit", syn=["canned apricots", "apricots", "apricot"])
rule("apricots_canned", S, r"^Abrikozen")
food("ackee", "Ackee, canned (Tropical Sun)", "Ackee (Aki) uit blik", "fruit", syn=["ackee"])
rule("ackee", S, r"^Ackee")
food("pineapple_canned", "Pineapple, canned (in juice or syrup)", "Ananas (blik)", "fruit", syn=["canned pineapple", "pineapple", "pineapple chunks", "pineapple rings"])
rule("pineapple_canned", S, r"^Ananas")
food("artichoke_hearts", "Artichoke hearts (jar or can)", "Artisjokharten", "veg", syn=["artichoke", "artichokes", "artichoke hearts"],
     note="Flagged by Claude: artichoke hearts are commonly listed as low FODMAP only in small servings.", **SA)
rule("artichoke_hearts", S, r"^Artisjok")
food("baby_corn", "Baby corn (jar)", "Babymaïskolfjes", "veg", syn=["baby corn"])
rule("baby_corn", S, r"^Babyma")
food("bamboo_shoots", "Bamboo shoots (can)", "Bamboescheuten", "veg", syn=["bamboo shoots", "bamboo"])
rule("bamboo_shoots", S, r"^Bamboe")
food("spinach", "Spinach, frozen or canned", "Spinazie / bladspinazie (diepvries of blik)", "veg", "freezer", syn=["spinach", "leaf spinach", "chopped spinach", "spinazie"])
rule("spinach", S, r"spinazie", )
food("kale", "Kale, frozen or jarred (boerenkool)", "Boerenkool (diepvries of pot)", "veg", "freezer", syn=["kale", "curly kale", "boerenkool"])
rule("kale", S, r"^Boerenkool")
food("mushrooms_canned", "Mushrooms, canned (champignons)", "Champignons (blik/pot)", "veg", syn=["mushrooms", "mushroom", "champignons", "button mushrooms"],
     note="Flagged by Claude: canned mushrooms are commonly listed as low FODMAP only in small servings.", **SA)
rule("mushrooms_canned", S, r"^Champignon")
food("capers", "Capers", "Kappertjes", "pickle", syn=["capers", "caper"], unit="tsp")
rule("capers", S, r"^Kappertjes")
food("chestnut_puree", "Chestnut purée (Faugier)", "Kastanjepuree", "fruit", syn=["chestnut puree", "chestnut purée", "chestnuts", "chestnut"],
     note="Flagged by Claude: not sure whether chestnut purée is low FODMAP in a normal serving.", **SA)
rule("chestnut_puree", S, r"^Kastanje")
food("chickpeas", "Chickpeas, canned", "Kikkererwten, in blik", "legume", syn=["chickpeas", "chickpea", "garbanzo", "kikkererwten", "hummus"],
     note="Flagged by Claude: canned chickpeas are commonly listed as low FODMAP only up to about 40 g.", **SA)
rule("chickpeas", S, r"^Kikkererwten")
food("lima_beans", "Lima beans, canned", "Lima bonen", "legume", syn=["lima beans", "butter beans"],
     note="Flagged by Claude: canned beans are commonly listed as low FODMAP only in small servings.", **SA)
rule("lima_beans", S, r"^Lima bonen")
food("lentils", "Lentils, canned", "Linzen", "legume", syn=["lentils", "lentil", "linzen"],
     note="Flagged by Claude: canned lentils are commonly listed as low FODMAP only up to about 45 g.", **SA)
rule("lentils", S, r"^Linzen")
food("sweetcorn", "Sweetcorn, canned", "Maiskorrels, uit blik", "veg", syn=["sweetcorn", "sweet corn", "corn kernels", "maiskorrels"],
     note="Flagged by Claude: sweetcorn is commonly listed as low FODMAP only up to about 40 g.", **SA)
rule("sweetcorn", S, r"^Maiskorrels")
food("mandarins_canned", "Mandarin segments in syrup (Jumbo)", "Mandarijnenpartjes, op siroop", "fruit", syn=["mandarin segments", "mandarins", "canned mandarins"])
rule("mandarins_canned", S, r"^Mandarijn")
food("mung_beans", "Mung beans, canned (Smaakt)", "Mungbonen", "legume", syn=["mung beans"],
     note="Flagged by Claude: canned beans are commonly listed as low FODMAP only in small servings.", **SA)
rule("mung_beans", S, r"^Mungbonen")
food("tomatoes_canned", "Canned tomatoes: peeled, chopped, sieved or pulp (unseasoned)", "Tomaten gepeld / tomatenblokjes / polpa (ongekruid)", "veg",
     syn=["canned tomatoes", "chopped tomatoes", "peeled tomatoes", "diced tomatoes", "tomato pulp", "polpa", "tomatenblokjes"])
rule("tomato_paste", S, r"Tomatenconcentraat|Tomatenpuree")
rule("sundried_tomatoes", S, r"zongedroogd")
rule("tomatoes_herbs_canned", S, r"basilicum & oregano")
rule("tomatoes_canned", S, r"^(Polpa|Tomaten|Tomatenblokjes)")
food("tomato_paste", "Tomato paste / purée (concentrate)", "Tomatenpuree / tomatenconcentraat", "veg", syn=["tomato paste", "tomato puree", "tomato purée", "tomato concentrate", "tomatenpuree"],
     note="Flagged by Claude: tomato paste is commonly listed as low FODMAP only up to about 2 tablespoons.", unit="tbsp", **SA)
food("sundried_tomatoes", "Sun-dried tomatoes (Royal, Castelliono)", "Tomaten, zongedroogd", "veg", syn=["sun-dried tomatoes", "sundried tomatoes", "sun dried tomatoes"],
     note="Flagged by Claude: sun-dried tomatoes are commonly listed as low FODMAP only in small amounts.", **SA)
food("tomatoes_herbs_canned", "Chopped tomatoes with basil and oregano (Heinz)", "Tomato blokjes, basilicum & oregano", "veg", syn=["chopped tomatoes with herbs"])
food("rhubarb_compote", "Rhubarb compote (Hak, Jumbo)", "Rabarbercompote", "fruit", syn=["rhubarb compote", "rhubarb"])
rule("rhubarb_compote", S, r"^Rabarber")
food("beetroot", "Beetroot, cooked (jar or pack)", "Rode bieten", "veg", syn=["beetroot", "beetroots", "beet", "beets", "rode bieten"],
     note="Flagged by Claude: beetroot is commonly listed as low FODMAP only in a small serving.", **SA)
rule("beetroot", S, r"^Rode biet")
food("green_beans", "Green beans, canned or jarred", "Sperziebonen (pot/blik)", "veg", syn=["green beans", "french beans", "string beans", "sperziebonen"],
     note="Flagged by Claude: green beans are commonly listed as low FODMAP only up to about 75 g.", **SA)
rule("green_beans", S, r"^Sperzie")
food("carrots_canned", "Carrots, canned or jarred", "Wortelen / worteltjes (pot)", "veg", syn=["carrots", "carrot", "baby carrots", "wortelen"])
rule("carrots_canned", S, r"^Wortel(en|tjes)")
food("gherkins", "Gherkins, sweet-sour or sour (listed)", "Augurken (zoetzuur / zuur)", "pickle", syn=["gherkins", "gherkin", "pickles", "pickled cucumber", "augurken", "cornichons"])
rule("gherkins", S, r"^Augurk")
food("jalapenos", "Jalapeños (jar)", "Jalapeño", "pickle", syn=["jalapeno", "jalapeño", "jalapenos", "jalapeños"])
rule("jalapenos", S, r"^Jalape")
food("olives", "Olives, green or black (listed; some stuffed)", "Olijven", "pickle", syn=["olives", "olive", "kalamata olives", "green olives", "black olives"])
rule("olives", S, r"^Olijven")
food("roasted_red_pepper", "Roasted red pepper and sweet-sour pepper strips (jar)", "Paprika, rood, geroosterd / paprikareepjes", "veg",
     syn=["roasted red pepper", "roasted peppers", "red pepper strips", "bell pepper", "paprika strips"],
     note="Flagged by Claude: red bell pepper is commonly listed as low FODMAP only in a small serving.", **SA)
rule("roasted_red_pepper", S, r"^Paprika")
food("pickled_mixed_sticks", "Sweet-sour party sticks (AH Basic)", "Partysticks, zoetzuur", "pickle", meal=False, syn=["party sticks"])
rule("pickled_mixed_sticks", S, r"^Partysticks")
food("pickled_onions", "Pickled silverskin onions, sweet-sour (listed)", "Zilveruitjes / Amsterdamse uien, zoetzuur", "pickle",
     syn=["pickled onions", "silverskin onions", "cocktail onions", "pickled silverskin onions", "zilveruitjes", "amsterdamse uien"],
     note="Listed as suitable in the file (p.39). Kept as the file says.")
rule("pickled_onions", S, r"^Uien|^Zilveruitjes")
food("pickled_carrot_salad", "Sweet-sour carrot salad (Kühne)", "Wortelsalade, zoetzuur", "pickle", syn=["pickled carrot salad", "carrot salad"])
rule("pickled_carrot_salad", S, r"^Wortelsalade")

# ---------------------------------------------------------------- IJs
S = "IJs"
rule("chocolate", S, r"chocola|choco")
food("coconut_sorbet", "Coconut sorbet (Jumbo)", "Sorbetijs, kokos", "icecream", "freezer", meal=False, syn=["coconut sorbet"], note=COCO_NOTE, **SA)
rule("coconut_sorbet", S, r"Sorbetijs, kokos")
food("sorbet", "Sorbet: lemon, raspberry or mango-passionfruit (AH, Jumbo)", "Sorbetijs (citroen / framboos / mango passievrucht)", "icecream", "freezer",
     syn=["sorbet", "lemon sorbet", "raspberry sorbet", "mango passion fruit sorbet", "mango sorbet"])
rule("sorbet", S, r"^Sorbetijs")
food("gf_ice_cones", "Gluten-free ice cream cones", "IJshoorntjes glutenvrij", "icecream", meal=False, syn=["ice cream cones"])
rule("gf_ice_cones", S, r"hoorntjes")
food("ice_cream_choc_coco", "Listed ice creams that likely have a chocolate or coconut part (Magnum vegan, Cornetto vegan, Chunky Monkey, Siam horapa coco)", "IJs met waarschijnlijk chocolade of kokos", "icecream", "freezer", meal=False,
     note=CHOC_NOTE + " " + COCO_NOTE + " The names do not say chocolate, but these products are usually coated or filled with it.", **SA)
rule("ice_cream_choc_coco", S, r"Magnum|Cornetto|Chunky monkey|horapa coco", prio=1)
food("ice_cream_listed", "Ice creams and ice lollies (listed, no chocolate)", "IJs (genoemde soorten)", "icecream", "freezer", meal=False,
     syn=["ice cream", "ice lolly", "popsicle", "magnum"], unit="pcs")
rule("ice_cream_listed", S, r".")

# ---------------------------------------------------------------- Kaas
S = "Kaas"
CHEESES = [
    ("brie", "Brie", "Brie", ["brie"]), ("camembert", "Camembert", "Camembert", ["camembert"]),
    ("cheddar", "Cheddar", "Cheddar", ["cheddar"]), ("comte", "Comté", "Comté", ["comte", "comté"]),
    ("edam", "Edam cheese", "Edammer", ["edam", "edammer"]), ("emmental", "Emmental", "Emmentaler", ["emmental", "emmentaler"]),
    ("feta", "Feta", "Feta", ["feta"]), ("goat_cheese", "Goat's cheese", "Geitenkaas", ["goat cheese", "goat's cheese", "chevre", "chèvre", "geitenkaas"]),
    ("gorgonzola", "Gorgonzola", "Gorgonzola", ["gorgonzola"]), ("gouda", "Gouda cheese", "Goudse kaas", ["gouda", "goudse kaas", "dutch cheese"]),
    ("gruyere", "Gruyère", "Gruyere", ["gruyere", "gruyère"]), ("manchego", "Manchego", "Manchego", ["manchego"]),
    ("mozzarella", "Mozzarella", "Mozzarella", ["mozzarella", "buffalo mozzarella"]), ("paneer", "Paneer", "Paneer", ["paneer"]),
    ("parmesan", "Parmesan", "Parmezaan", ["parmesan", "parmigiano", "parmigiano reggiano", "parmezaan"]),
    ("pecorino", "Pecorino", "Pecorino", ["pecorino"]), ("swiss_cheese", "Swiss cheese", "Zwitserse kaas", ["swiss cheese"]),
]
for cid, en, nl, syn in CHEESES:
    food(cid, en, nl, "cheese", "fridge", syn=syn)
    rule(cid, S, r"^" + re.escape(nl) + r"$", sub="^Kaas$")
food("ricotta", "Ricotta", "Ricotta", "cheese", "fridge", syn=["ricotta"], note="Flagged by Claude: ricotta is commonly listed as low FODMAP only up to about 2 tablespoons.", **SA)
rule("ricotta", S, r"^Ricotta$")
food("cottage_cheese", "Cottage cheese", "Cottage cheese / Hüttenkäse", "cheese", "fridge", syn=["cottage cheese"], note="Flagged by Claude: cottage cheese is commonly listed as low FODMAP only in a small serving.", **SA)
rule("cottage_cheese", S, r"^Cottage")
food("cream_cheese", "Cream cheese, plain (regular, not lactose-free)", "Roomkaas, naturel", "cheese", "fridge", syn=["cream cheese", "roomkaas"], note="Flagged by Claude: regular cream cheese is commonly listed as low FODMAP only up to about 2 tablespoons.", **SA)
rule("cream_cheese", S, r"^Roomkaas, naturel")
food("cheese_spread", "Spreadable cheese, plain (smeerkaas)", "Smeerkaas, naturel", "cheese", "fridge", syn=["cheese spread", "spreadable cheese", "smeerkaas"], note="Flagged by Claude: soft spreadable cheese is commonly listed as low FODMAP only in a small serving.", **SA)
rule("cheese_spread", S, r"^Smeerkaas")
food("halloumi", "Halloumi", "Halloumi", "cheese", "fridge", syn=["halloumi"], note="Flagged by Claude: halloumi is commonly listed as low FODMAP only up to about 50 g.", **SA)
rule("halloumi", S, r"^Halloumi")
food("lf_cream_cheese", "Lactose-free cream cheese (Arla, MinusL)", "Roomkaas lactofree / Frischkäse laktosefrei", "cheese", "fridge", syn=["lactose-free cream cheese"], unit="g")
rule("lf_cream_cheese", S, r".", sub="^Roomkaas$")
food("oat_spread", "Oat-based spread (Oatly)", "Romige haverspread", "cheese", "fridge", syn=["oat spread"], note=OAT_NOTE, **SA)
rule("oat_spread", S, r"haverspread")
food("vegan_cream_cheese", "Vegan cream cheese (Violife Creamy, Simply V)", "Roomkaas, vegan", "cheese", "fridge", syn=["vegan cream cheese"])
rule("vegan_cream_cheese", S, r".", sub="Roomkaas, vegan")
food("vegan_feta", "Vegan feta-style block (Violife Greek White)", "Greek white, block", "cheese", "fridge", syn=["vegan feta"])
rule("vegan_feta", S, r"^Greek white")
food("vegan_halloumi", "Vegan grilling cheese (Violife Grill me!)", "Grill me!", "cheese", "fridge", syn=["vegan halloumi", "vegan grilling cheese"])
rule("vegan_halloumi", S, r"^Grill me")
food("vegan_mozzarella", "Vegan mozzarella (Veggi Filata, Vegan Deli)", "Mozzarella, vegan", "cheese", "fridge", syn=["vegan mozzarella"])
rule("vegan_mozzarella", S, r"^Mozzarella", sub="vegan")
food("vegan_grated_cheese", "Vegan grated or hard cheese (Gondino, Violife, Wilmersburger)", "Vegan geraspt / stuk", "cheese", "fridge", syn=["vegan grated cheese", "vegan parmesan"])
rule("vegan_grated_cheese", S, r"Gondino|Grated|Pizzaschmelz|Prosociano", sub="vegan")
food("vegan_cheese_slices", "Vegan cheese slices (Bedda, Violife, Wilmersburger)", "Vegan kaasplakjes", "cheese", "fridge", syn=["vegan cheese", "vegan cheese slices"])
rule("vegan_cheese_slices", S, r".", sub="vegan")

# ---------------------------------------------------------------- Koek, snoep en repen
S = "Koek, snoep en repen"
food("sweets", "Sweets, liquorice, mints and lozenges (listed)", "Drop en snoep (genoemde soorten)", "sweets", meal=False, syn=["sweets", "candy", "liquorice", "gummies", "mints"], unit="pcs")
rule("sweets", S, r".", sub="Drop en snoep")
food("gf_pancakes_ready", "Ready-made gluten-free pancakes (Genius)", "6 pannenkoeken glutenvrij", "bread", syn=["gluten-free pancakes", "ready-made pancakes"], unit="pcs")
rule("gf_pancakes_ready", S, r"pannenkoeken")
food("cookies_choc_nut_coconut", "Cookies and bars with chocolate, nuts, coconut or oats (listed)", "Koek / repen met chocolade, noten, kokos of haver", "cookie", meal=False,
     syn=["chocolate cookies", "macaroons", "coconut macaroons", "flapjacks"], note=CHOC_NOTE + " " + NUT_NOTE + " Products made mainly of these are treated the same way.", unit="pcs", **SA)
rule("cookies_choc_nut_coconut", S, r"choc|chip|Kokos|almond|mandel|hazelnoot|Noten|Doppelkeks|Haver|Havr|Oat", sub="Koek")
rule("cookies_choc_nut_coconut", S, r".", sub="Repen")
food("savoiardi", "Gluten-free ladyfingers (Schär Savoiardi, Ekoplaza spelt)", "Savoiardi / lange vingers", "cookie", syn=["ladyfingers", "savoiardi", "sponge fingers"], unit="pcs")
rule("savoiardi", S, r"Savoiardi|lange vingers")
food("gf_cookies", "Gluten-free cookies, waffles and small cakes (listed, no chocolate)", "Koekjes / wafels / cakejes (genoemde soorten)", "cookie", meal=False,
     syn=["gluten-free cookies", "cookies", "biscuits", "madeleines", "muffins", "speculaas"], unit="pcs")
rule("gf_cookies", S, r".", sub="Koek")

# ---------------------------------------------------------------- Kruiden en specerijen
S = "Kruiden en specerijen"
HERB_SEASON_SUMMER = ["summer"]
HERBS = [
    # id, en, nl, syn, unit, fresh-season (None = all year)
    ("asafoetida", "Asafoetida", "Asafoetida", ["asafoetida", "hing"], "pinch"),
    ("basil", "Basil (fresh or dried)", "Basilicum", ["basil", "basilicum", "basil leaves"], "tbsp"),
    ("chives", "Chives (fresh or dried)", "Bieslook", ["chives", "bieslook"], "tbsp"),
    ("chili", "Chili pepper, green or red (fresh or dried)", "Chilipeper, groen en rood", ["chili", "chilli", "chile", "red chili", "green chili", "chili pepper", "chilli flakes", "chili flakes", "chilipeper"], "pcs"),
    ("lemongrass", "Lemongrass", "Citroengras", ["lemongrass", "lemon grass", "citroengras"], "pcs"),
    ("dill", "Dill", "Dille", ["dill", "dille"], "tbsp"),
    ("tarragon", "Tarragon", "Dragon", ["tarragon", "dragon"], "tsp"),
    ("fenugreek", "Fenugreek", "Fenegriek", ["fenugreek", "fenegriek"], "tsp"),
    ("mace", "Mace, ground", "Foelie gemalen", ["mace", "foelie"], "pinch"),
    ("ginger", "Ginger (fresh or ground)", "Gember", ["ginger", "fresh ginger", "ground ginger", "gember"], "tsp"),
    ("lime_leaves", "Makrut (kaffir) lime leaves", "Kaffir limoenblaadjes", ["lime leaves", "kaffir lime leaves", "makrut lime leaves"], "pcs"),
    ("cinnamon", "Cinnamon", "Kaneel", ["cinnamon", "kaneel"], "tsp"),
    ("cardamom", "Cardamom", "Kardemon", ["cardamom", "kardemom", "kardemon"], "pcs"),
    ("cumin", "Cumin", "Komijn", ["cumin", "komijn"], "tsp"),
    ("coriander", "Coriander leaf (cilantro)", "Koriander", ["coriander", "cilantro", "coriander leaves", "koriander"], "tbsp"),
    ("coriander_seed", "Ground coriander seed", "Korianderzaad (gemalen)", ["ground coriander", "coriander seed", "korianderzaad"], "tsp"),
    ("cloves", "Cloves", "Kruidnagel", ["cloves", "clove", "kruidnagel"], "pcs"),
    ("turmeric", "Turmeric (koenjit)", "Kurkuma (koenjit)", ["turmeric", "kurkuma", "koenjit"], "tsp"),
    ("galangal", "Galangal (laos)", "Laos", ["galangal", "laos"], "tsp"),
    ("bay_leaf", "Bay leaf", "Laurier", ["bay leaf", "bay leaves", "laurier"], "pcs"),
    ("mustard_seed", "Mustard seed", "Mosterdzaad", ["mustard seed", "mustard seeds", "mosterdzaad"], "tsp"),
    ("mint", "Mint (fresh or dried)", "Munt", ["mint", "mint leaves", "munt"], "tbsp"),
    ("nutmeg", "Nutmeg", "Nootmuskaat", ["nutmeg", "nootmuskaat"], "pinch"),
    ("oregano", "Oregano", "Oregano", ["oregano"], "tsp"),
    ("paprika", "Paprika powder (spice)", "Paprikapoeder", ["paprika", "paprika powder", "smoked paprika", "paprikapoeder", "sweet paprika"], "tsp"),
    ("black_pepper", "Pepper (white, black, mixed)", "Peper (wit, zwart, gemengd)", ["pepper", "black pepper", "white pepper", "ground pepper", "peppercorns", "peper"], "pinch"),
    ("parsley", "Parsley (fresh or dried)", "Peterselie", ["parsley", "flat-leaf parsley", "peterselie"], "tbsp"),
    ("allspice", "Allspice", "Piment", ["allspice", "piment"], "pinch"),
    ("rosemary", "Rosemary", "Rozemarijn", ["rosemary", "rozemarijn"], "tsp"),
    ("saffron", "Saffron", "Saffraan", ["saffron", "saffraan"], "pinch"),
    ("sage", "Sage", "Salie", ["sage", "salie"], "tsp"),
    ("star_anise", "Star anise", "Steranijs", ["star anise", "steranijs"], "pcs"),
    ("sumac", "Sumac", "Sumak", ["sumac", "sumak"], "tsp"),
    ("thai_basil", "Thai basil", "Thaise basillicum", ["thai basil"], "tbsp"),
    ("thyme", "Thyme", "Tijm", ["thyme", "tijm"], "tsp"),
    ("vanilla", "Vanilla (pod or powder)", "Vanille", ["vanilla", "vanilla pod", "vanilla bean", "vanille"], "pcs"),
    ("fennel_seed", "Fennel fronds and fennel seeds", "Venkel, bladeren en zaden", ["fennel seed", "fennel seeds", "fennel fronds", "fennel leaves"], "tsp"),
    ("wasabi", "Wasabi powder", "Wasabipoeder", ["wasabi", "wasabi powder"], "tsp"),
    ("salt", "Salt (sea salt)", "(Zee)zout", ["salt", "sea salt", "zout", "zeezout", "flaky salt"], "pinch"),
]
for hid, en, nl, syn, unit in HERBS:
    food(hid, en, nl, "herb" if hid in ("basil", "chives", "dill", "mint", "parsley", "coriander", "thai_basil", "tarragon", "lemongrass", "lime_leaves", "rosemary", "sage", "thyme") else "spice",
         syn=syn, unit=unit, icon="salt" if hid == "salt" else None)
    rule(hid, S, r"^" + re.escape(nl) + r"$", sub="Vers en gedroogd")
SPICE_MIXES = [
    ("mix_al_andalus", "Al-Andalus spice mix (Jonnie Boer)", "Al-Andalus", r"^Al-Andalus", ["al-andalus spice mix"]),
    ("five_spice", "Chinese five-spice", "Chinese Five Spices", r"^Chinese Five", ["five spice", "five-spice", "chinese five spice"]),
    ("garam_masala", "Garam masala (Jonnie Boer)", "Garam masala", r"^Garam masala", ["garam masala"]),
    ("mix_minced_meat", "Minced-meat seasoning (Plus low-salt, Verstegen)", "Gehaktkruiden", r"^Gehakt", ["minced meat seasoning", "meatball seasoning"]),
    ("mix_goulash", "Goulash seasoning (Verstegen)", "Goulash", r"^Goulash", ["goulash seasoning"]),
    ("mix_hachee", "Hachee stew seasoning (Verstegen)", "Hachee", r"^Hachee", ["hachee seasoning", "stew seasoning"]),
    ("hot_curry", "Hot curry powder (Verstegen)", "Hot curry", r"^Hot curry", ["hot curry powder"]),
    ("pickling_spice", "Pickling spice (Verstegen)", "Inmaakkruiden", r"^Inmaakkruiden", ["pickling spice"]),
    ("italian_herbs", "Italian herbs (Euroma, Silvo, Verstegen)", "Italiaanse kruiden", r"^Italiaanse", ["italian herbs", "italian seasoning"]),
    ("curry_powder", "Curry powder (kerrie: AH, G'woon, Verstegen, Jumbo)", "Kerrie", r"^Kerrie", ["curry powder", "kerrie"]),
    ("mix_chicken_curry", "Chicken curry seasoning (Verstegen)", "Kip Kerrie", r"^Kip Kerrie", ["chicken curry seasoning"]),
    ("mix_tandoori", "Chicken tandoori spice mix (Honig)", "Kip Tandoori", r"^Kip Tandoori", ["tandoori spice", "tandoori seasoning", "tandoori"]),
    ("speculaas_spice", "Speculaas / gingerbread spice (Silvo, Verstegen, Jonnie Boer)", "Koek en speculaas / speculaaskruiden", r"speculaas|Speculaas", ["speculaas spice", "gingerbread spice", "mixed spice"]),
    ("madras_curry", "Madras curry powder (Vitasia)", "Madras Curry", r"^Madras", ["madras curry", "madras curry powder"]),
    ("herbes_de_provence", "Herbes de Provence (Euroma, Verstegen)", "Provençaalse kruiden", r"^Proven", ["herbes de provence", "provencal herbs"]),
    ("ras_el_hanout", "Ras el hanout (Jonnie Boer)", "Ras el hanout", r"^Ras el hanout", ["ras el hanout"]),
    ("mix_beef", "Beef seasoning (Verstegen)", "Rundvlees, bus", r"^Rundvlees", ["beef seasoning"]),
    ("mix_shawarma", "Shawarma seasoning (Verstegen)", "Shoarma, bus", r"^Shoarma", ["shawarma seasoning", "shoarma seasoning", "shawarma spice"]),
    ("mix_pork", "Pork seasoning (Simply Spices, Verstegen)", "Varkensvlees", r"^Varkensvlees", ["pork seasoning"]),
    ("zaatar", "Za'atar (Jonnie Boer)", "Za'atar", r"^Za'atar", ["zaatar", "za'atar"]),
]
for mid, en, nl, pat, syn in SPICE_MIXES:
    food(mid, en, nl, "spice", syn=syn, unit="tsp",
         note="The file (p.51) adds: only the spices are low FODMAP, not the vegetables the pack suggests adding." if mid == "mix_tandoori" else "")
    rule(mid, S, pat, sub="Kruidenmixen")
OTHER = [
    ("basil_paste", "Basil paste (Santa Maria)", "Basilicumpasta", r"^Basillicumpasta", ["basil paste"], "tsp"),
    ("chili_paste", "Chili paste (Santa Maria)", "Chilipasta", r"^Chilipasta", ["chili paste", "chilli paste"], "tsp"),
    ("lemon_juice", "Lemon juice (squeeze bottle)", "Citroensap (knijpfles)", r"^Citroensap", ["lemon juice", "citroensap"], "tbsp"),
    ("chopped_lemongrass", "Chopped lemongrass (Go Tan)", "Gehakte citroengras", r"^Gehakte citroengras", ["chopped lemongrass"], "tsp"),
    ("chopped_ginger", "Chopped ginger (Go Tan)", "Gehakte gember", r"^Gehakte gember", ["chopped ginger", "minced ginger"], "tsp"),
    ("ginger_paste", "Ginger paste (Santa Maria)", "Gemberpasta", r"^Gemberpasta", ["ginger paste"], "tsp"),
    ("lime_juice", "Lime juice (squeeze bottle)", "Limoensap (knijpfles)", r"^Limoensap", ["lime juice", "limoensap"], "tbsp"),
    ("pesto_genovese", "Pesto alla genovese, organic (Compagnia Specialità Alimentari Liguri, from Xenos)", "Pesto, bio, alla genovese", r"^Pesto, bio", ["pesto", "basil pesto", "pesto genovese", "pesto alla genovese"], "tbsp"),
    ("pesto_lemon_ginger", "Pesto limone & zenzero (Compagnia Specialità Alimentari Liguri, from Xenos)", "Pesto, limone & zenzero", r"^Pesto, limone", ["lemon ginger pesto", "lemon pesto"], "tbsp"),
    ("tamarind_paste", "Tamarind paste (Flowerbrand, Kokki Djawa)", "Tamarindepasta", r"^Tamarinde", ["tamarind", "tamarind paste"], "tsp"),
]
for oid, en, nl, pat, syn, unit in OTHER:
    food(oid, en, nl, "sauce", "fridge" if "paste" in oid or "pesto" in oid or "chopped" in oid else "pantry", syn=syn, unit=unit,
         note="Only this brand is listed; other pestos usually contain garlic." if oid.startswith("pesto") else "")
    rule(oid, S, pat, sub="Overige")

# ---------------------------------------------------------------- Noten, pitten en zaden
S = "Noten, pitten en zaden"
NUTS = [
    ("almonds", "Almonds", "Amandelen", ["almond", "almonds", "amandelen"]),
    ("hazelnuts", "Hazelnuts", "Hazelnoten", ["hazelnut", "hazelnuts", "hazelnoten"]),
    ("macadamias", "Macadamia nuts", "Macademia's", ["macadamia", "macadamias", "macadamia nuts"]),
    ("brazil_nuts", "Brazil nuts", "Paranoten", ["brazil nut", "brazil nuts", "paranoten"]),
    ("pecans", "Pecan nuts", "Pecannoten", ["pecan", "pecans", "pecan nuts"]),
    ("peanuts", "Peanuts", "Pinda's", ["peanut", "peanuts", "pinda", "pindas", "groundnuts"]),
    ("tiger_nuts", "Tiger nuts", "Tijgernoten", ["tiger nuts", "tigernuts"]),
    ("walnuts", "Walnuts", "Walnoten", ["walnut", "walnuts", "walnoten"]),
    ("chia_seeds", "Chia seeds", "Chiazaad", ["chia", "chia seeds", "chiazaad"]),
    ("hemp_seeds", "Hemp seeds", "Hennepzaad", ["hemp seeds", "hemp hearts"]),
    ("linseed", "Linseed (flaxseed)", "Lijnzaad", ["linseed", "flaxseed", "flax seed", "flaxseeds", "lijnzaad"]),
    ("lotus_seeds", "Lotus seeds, soaked", "Lotuszaad, geweekt", ["lotus seeds"]),
    ("poppy_seeds", "Poppy seeds", "Maanzaad (of papaverzaad)", ["poppy seed", "poppy seeds", "maanzaad"]),
    ("pine_nuts", "Pine nuts", "Pijnboompitten", ["pine nut", "pine nuts", "pijnboompitten"]),
    ("sesame_seeds", "Sesame seeds", "Sesamzaad", ["sesame", "sesame seeds", "sesamzaad"]),
    ("pumpkin_seeds", "Pumpkin seeds", "Pompoenpitten", ["pumpkin seeds", "pepitas", "pompoenpitten"]),
    ("sunflower_seeds", "Sunflower seeds", "Zonnebloempitten", ["sunflower seeds", "zonnebloempitten"]),
]
for nid, en, nl, syn in NUTS:
    food(nid, en, nl, "nut", syn=syn, note=NUT_NOTE, unit="tbsp", **SAF)
    rule(nid, S, r"^" + re.escape(nl.split(" (")[0]))

# ---------------------------------------------------------------- Oliën en vetten
S = "Oliën en vetten"
food("butter", "Butter, salted or unsalted (any brand)", "Roomboter", "fat", "fridge", syn=["butter", "roomboter", "unsalted butter", "salted butter"], unit="g")
rule("butter", S, r"^Roomboter")
food("butter_spreadable", "Spreadable butter (Lurpak)", "Lurpak smeerbaar", "fat", "fridge", syn=["spreadable butter"], unit="g")
rule("butter_spreadable", S, r"^Smeerbaar", brand=r"Lurpak")
food("margarine", "Margarine or low-fat spread (listed brands)", "Margarine / halvarine (genoemde merken)", "fat", "fridge", syn=["margarine", "spread", "halvarine", "low-fat spread"], unit="g")
rule("margarine", S, r".", sub="Voor op brood")
food("coconut_cooking_cream", "Coconut cooking cream (Royal Green, all flavours incl. garlic)", "Coconut cooking cream", "fat", meal=False, syn=["coconut cooking cream"], note=COCO_NOTE, **SA)
rule("coconut_cooking_cream", S, r"^Coconut cooking cream")
food("garlic_oil", "Garlic-infused oil (Monini garlic & chili, AH Excellent garlic-chili olive oil, Bio Today garlic coconut oil)", "Knoflookolie (genoemde merken)", "oil",
     syn=["garlic oil", "garlic-infused oil", "garlic infused oil", "garlic-flavoured oil", "garlic flavoured oil", "garlic-flavored oil", "garlic chili oil", "garlic-chili oil", "knoflookolie"],
     note="Safe variant: only the oil is used, not garlic itself. Listed by these brands in the file (p.57).", unit="tbsp")
rule("garlic_oil", S, r"knoflook")
food("lemon_olive_oil", "Lemon-flavoured olive oil (Monini)", "Olijfolie, extra vergine met citroen", "oil", syn=["lemon olive oil", "lemon-infused olive oil"], unit="tbsp")
rule("lemon_olive_oil", S, r"met citroen")
food("pesto_olive_oil", "Pesto-flavoured olive oil (Monini)", "Olijfolie, extra vierge met pesto", "oil", syn=["pesto olive oil"], unit="tbsp")
rule("pesto_olive_oil", S, r"met pesto")
food("frying_oil", "Frying oil or liquid frying fat (AH, Diamant)", "Frituurolie / frituurvet", "oil", syn=["frying oil", "deep-frying oil", "frying fat"], unit="ml")
rule("frying_oil", S, r"^Frituur")
OILS = [
    ("olive_oil", "Olive oil", r"olijf-|^Olijf$", ["olive oil", "extra virgin olive oil", "olijfolie"]),
    ("peanut_oil", "Peanut (groundnut) oil", r"arachide|pinda-", ["peanut oil", "groundnut oil"]),
    ("avocado_oil", "Avocado oil", r"avocado", ["avocado oil"]),
    ("coconut_oil", "Coconut oil", r"kokos-", ["coconut oil"]),
    ("rapeseed_oil", "Rapeseed (canola) oil", r"koolzaad", ["rapeseed oil", "canola oil"]),
    ("corn_oil", "Corn oil", r"mais-", ["corn oil"]),
    ("sesame_oil", "Sesame oil", r"sesam", ["sesame oil", "toasted sesame oil"]),
    ("salad_oil", "Salad oil", r"sla-", ["salad oil"]),
    ("truffle_oil", "Truffle oil", r"truffel", ["truffle oil"]),
    ("walnut_oil", "Walnut oil", r"walnoot", ["walnut oil"]),
    ("wok_oil", "Wok oil", r"wok", ["wok oil"]),
    ("sunflower_oil", "Sunflower oil", r"zonnebloem", ["sunflower oil"]),
    ("oil_any", "Vegetable oil (any pure oil)", r"puur", ["vegetable oil", "cooking oil", "oil", "neutral oil"]),
]
for oid, en, pat, syn in OILS:
    food(oid, en, "Olie, " + en.lower(), "oil", syn=syn, unit="tbsp")
    rule(oid, S, r"^Olie,.*(" + pat + ")")
rule("olive_oil", S, r"^Olijf$")
food("cooking_fat", "Liquid cooking margarine / cooking fat (listed brands)", "Bakken en braden (vloeibaar)", "fat", syn=["cooking fat", "liquid margarine", "baking margarine"], unit="tbsp")
rule("cooking_fat", S, r".", sub="Voor koken")

# ---------------------------------------------------------------- Pasta en deegwaren
S = "Pasta en deegwaren"
PASTA_SHAPES = ["spaghetti", "penne", "fusilli", "macaroni", "tagliatelle", "linguine", "farfalle", "rigatoni", "conchiglie", "lasagne", "lasagna", "fettuccine", "orzo", "pasta"]
food("spelt_pasta", "Spelt pasta and spelt noodles (100% spelt, listed)", "100% speltpasta / speltnoedels", "pasta", syn=["spelt pasta", "spelt noodles", "spelt spaghetti"],
     note="Flagged by Claude: spelt pasta is commonly listed as low FODMAP only up to about half a cup cooked.", **SA)
rule("spelt_pasta", S, r"spelt")
food("gf_pasta", "Gluten-free pasta, any shape (listed brands)", "Glutenvrije pasta (genoemde merken)", "pasta",
     syn=["gluten-free " + s for s in PASTA_SHAPES] + ["gluten free pasta", "gf pasta"])
rule("gf_pasta", S, r"^(Glutenvrije pasta|Gluten Free pasta|Gluten & Wheat|Pasta|Tagliatelle|Vrij van gluten pasta)")
food("rice_pasta", "Rice pasta, incl. brown rice (listed)", "Rijstpasta / brown rice pasta", "pasta",
     syn=["rice pasta", "brown rice pasta", "rice spirals", "rice macaroni", "brown rice spaghetti", "rice spaghetti"])
rule("rice_pasta", S, r"^(Brown rice pasta|Rice pasta|Rice spirals|Volkorenrijst)")
food("corn_pasta", "Corn pasta (listed)", "Maïspasta", "pasta", syn=["corn pasta", "corn macaroni", "corn spirals"])
rule("corn_pasta", S, r"^(Corn Pasta|Pasta d'Oro|Volkoren maïs)")
food("corn_rice_pasta", "Corn and rice pasta (listed)", "Mais-rijstpasta", "pasta", syn=["corn and rice pasta", "maize and rice pasta"])
rule("corn_rice_pasta", S, r"Corn & Rice|Maize & Rice|Rice & Corn")
food("buckwheat_pasta", "Buckwheat pasta (listed)", "Boekweitpasta", "pasta", syn=["buckwheat pasta", "buckwheat spaghetti"])
rule("buckwheat_pasta", S, r"^(Boekweitpasta|Buckwheat pasta)")
food("quinoa_pasta", "Quinoa penne (Orgran)", "Quinoa penne", "pasta", syn=["quinoa pasta", "quinoa penne"])
rule("quinoa_pasta", S, r"^Quinoa penne")
food("gf_lasagne", "Gluten-free lasagne sheets (Orgran)", "Lasagne mini sheets", "pasta", syn=["gluten-free lasagne sheets", "gluten-free lasagna sheets"])
rule("gf_lasagne", S, r"^Lasagne")
food("buckwheat_noodles", "Buckwheat noodles / soba (100% buckwheat, listed)", "Boekweitnoedels", "noodle",
     syn=["buckwheat noodles", "soba", "soba noodles", "buckwheat ramen"])
rule("buckwheat_noodles", S, r"^(100% buckwheat|Buckwheat|Sweet potato & buckwheat)")
food("rice_noodles", "Rice noodles and rice vermicelli (listed)", "Rijstnoedels / mihoen / bifun", "noodle",
     syn=["rice noodles", "rice vermicelli", "vermicelli", "mihoen", "bifun", "pad thai noodles", "rice ramen", "brown rice noodles", "glass noodles", "rice stick noodles"])
rule("rice_noodles", S, r"rice|Mihoen|Bifun|rijst|Pad Thai|Vermicelli|Millet", sub="Noedels")
food("gf_couscous", "Gluten-free couscous (AH) or corn couscous (Peak's)", "Couscous (glutenvrij / mais)", "grain", syn=["gluten-free couscous", "corn couscous"])
rule("gf_couscous", S, r"couscous|Couscous")
food("corn_tortillas", "Corn tortillas (Consenza)", "Corn Tortilla", "bread", reason="file_limit_normal", syn=["corn tortilla", "corn tortillas"],
     cap={"qty": 2, "unit": "pcs", "why": BREAD_CAP["why"]}, unit="pcs")
rule("corn_tortillas", S, r"^Corn Tortilla")
food("taco_shells", "Taco shells (AH, Amaizin, Santa Maria)", "Taco shells / taco schelpen", "bread", reason="file_limit_normal", syn=["taco shells", "taco shell", "taco tubs", "tacos"],
     cap={"qty": 3, "unit": "pcs", "why": "The file (p.17) says no more than 2 to 3 pieces of bread replacement per time."}, unit="pcs")
rule("taco_shells", S, r"[Tt]aco")
food("gf_pizza_base", "Gluten-free pizza base (Proceli, Schär)", "Pizza base (glutenvrij)", "bread", syn=["gluten-free pizza base", "pizza base"], unit="pcs")
rule("gf_pizza_base", S, r"^Pizza base")
food("gf_pizza_mix", "Gluten-free pizza dough mix (listed)", "Pizzamix (glutenvrij)", "flour", syn=["gluten-free pizza dough mix", "pizza dough mix"])
rule("gf_pizza_mix", S, r"Pizza|pizza", sub="Tortilla")
food("gf_puff_pastry", "Gluten-free puff pastry (Consenza)", "Bladerdeeg (glutenvrij)", "bread", "freezer", syn=["gluten-free puff pastry", "puff pastry"])
rule("gf_puff_pastry", S, r"^Bladerdeeg")
food("rice_paper", "Rice paper sheets", "Rice paper", "bread", syn=["rice paper", "rice paper sheets", "spring roll wrappers"], unit="pcs")
rule("rice_paper", S, r"^Rice paper")

# ---------------------------------------------------------------- Sauzen en smaakmakers
S = "Sauzen en smaakmakers"
food("ketchup", "Ketchup and curry ketchup (listed)", "Ketchup / curry", "sauce", syn=["ketchup", "tomato ketchup", "curry ketchup", "curry sauce"],
     note="Flagged by Claude: ketchup is commonly listed as low FODMAP only up to about 1 tablespoon.", unit="tbsp", **SA)
rule("ketchup", S, r"^Ketchup|^Curry")
food("balsamic", "Balsamic vinegar and cremaceto (listed)", "Balsamico azijn / cremaceto", "sauce", syn=["balsamic", "balsamic vinegar", "balsamic glaze", "cremaceto"], unit="tbsp")
rule("balsamic", S, r"balsamico|Balsamico|Cremaceto")
food("salad_dressing", "Salad dressings and vinaigrettes (listed brands)", "Dressing / vinaigrette (genoemde merken)", "sauce", syn=["salad dressing", "vinaigrette", "dressing", "lemon pepper dressing", "mustard dill dressing"], unit="tbsp")
rule("salad_dressing", S, r".", sub="Dressing")
food("hot_chili_sauce", "Hot chili sauce (Go Tan)", "Chillisauce, hot", "sauce", syn=["hot chili sauce", "hot sauce"], unit="tsp")
rule("hot_chili_sauce", S, r"hot, extra spicy")
food("sweet_chili_sauce", "Sweet chili sauce (Go Tan, Fortune Express)", "Sweet chillisaus", "sauce", syn=["sweet chili sauce", "sweet chilli sauce"], unit="tbsp")
rule("sweet_chili_sauce", S, r"sweet")
food("cranberry_sauce", "Cranberry sauce (Ocean Spray)", "Cranberry saus", "sauce", syn=["cranberry sauce"], unit="tbsp")
rule("cranberry_sauce", S, r"^Cranberry saus")
food("mustard", "Mustard (listed: Dijon, grainy, Zaanse, mild)", "Mosterd", "sauce", syn=["mustard", "dijon mustard", "wholegrain mustard", "grainy mustard", "mosterd"], unit="tsp")
rule("mustard", S, r"^Mosterd,|^Mosterd$")
food("mayonnaise", "Mayonnaise and fries sauce (listed, incl. wasabi, mustard and vegan mayo)", "Mayonaise / fritessaus", "sauce",
     syn=["mayonnaise", "mayo", "fries sauce", "wasabi mayo", "vegan mayo", "veganaise", "dijonnaise", "aioli"], unit="tbsp")
rule("mayonnaise", S, r"[Mm]ayo|Fritessaus|Halvanaise|Veganaise|Dijonnaise")
food("salad_cream", "Salad cream (AH organic slasaus)", "Slasaus, biologisch", "sauce", syn=["salad cream", "slasaus"], unit="tbsp")
rule("salad_cream", S, r"^Slasaus")
food("cocktail_sauce", "Whiskey cocktail sauce (AH, chilled)", "Whiskey cocktail saus", "sauce", "fridge", syn=["cocktail sauce", "whiskey cocktail sauce"], unit="tbsp")
rule("cocktail_sauce", S, r"cocktail saus")
food("basilico_sauce", "Tomato-basil pasta sauce (Bertolli Basilico)", "Basilico, fles", "sauce", syn=["tomato basil sauce", "basilico sauce", "tomato sauce", "pasta sauce"], unit="g")
rule("basilico_sauce", S, r"^Basilico")
food("soffritto", "Soffritto, tradizionale (Grand'Italia)", "Soffritto, tradizionale", "sauce", syn=["soffritto"], unit="tbsp",
     note="Only this brand is listed (p.63).")
rule("soffritto", S, r"^Soffritto")
food("passata", "Passata / sieved tomatoes (listed)", "Passata / gezeefde tomaten", "sauce", syn=["passata", "sieved tomatoes", "tomato passata", "strained tomatoes"], unit="g")
rule("passata", S, r".", sub="Pasta sauzen")
food("fish_sauce", "Fish sauce (Go-Tan, AH, Koh Thai, Jumbo)", "Vissaus", "sauce", syn=["fish sauce", "nam pla", "vissaus"], unit="tsp")
rule("fish_sauce", S, r"Fish sauce|Vissaus")
food("ketjap_manis", "Sweet soy sauce / ketjap manis (Conimex, Inproba, ABC)", "Ketjap manis", "sauce", syn=["ketjap manis", "kecap manis", "sweet soy sauce"], unit="tbsp")
rule("ketjap_manis", S, r"[Kk]etjap", prio=1)
food("maggi_seasoning", "Maggi seasoning (Aroma)", "Maggi Aroma", "sauce", syn=["maggi seasoning", "maggi"], unit="tsp")
rule("maggi_seasoning", S, r"^Maggi Aroma")
food("oyster_sauce", "Oyster sauce (Go-Tan)", "Oystersauce", "sauce", syn=["oyster sauce"], unit="tbsp")
rule("oyster_sauce", S, r"^Oyster")
food("sambal_oelek", "Sambal oelek (listed)", "Sambal oelek", "sauce", syn=["sambal", "sambal oelek"], unit="tsp")
rule("sambal_oelek", S, r"^Sambal")
food("soy_sauce", "Soy sauce (AH, Inproba, Kikkoman, Flowerbrand)", "Sojasaus", "sauce", syn=["soy sauce", "soya sauce", "shoyu", "sojasaus", "tamari"], unit="tbsp")
rule("soy_sauce", S, r"Sojasaus|Soy sauce")
food("tabasco", "Tabasco (red or green)", "Tabasco", "sauce", syn=["tabasco"], unit="tsp")
rule("tabasco", S, r"^Tabasco")
food("ginger_wok_sauce", "Ginger syrup wok sauce (Conimex)", "Woksaus, gembersiroop", "sauce", syn=["ginger wok sauce", "ginger syrup sauce"], unit="tbsp")
rule("ginger_wok_sauce", S, r"gembersiroop")
food("teriyaki_sauce", "Japanese teriyaki wok sauce (Fairtrade Original)", "Woksaus, Japanse teriyaki", "sauce", syn=["teriyaki", "teriyaki sauce"], unit="tbsp")
rule("teriyaki_sauce", S, r"teriyaki")
food("sweet_sour_sauce", "Sweet-sour stir-fry sauce (Secrets of Asia, Jumbo)", "Zoetzuur, roerbaksaus", "sauce", syn=["sweet and sour sauce", "sweet-sour sauce"], unit="tbsp")
rule("sweet_sour_sauce", S, r"^Zoetzuur")
food("chili_sauce_listed", "Other listed chili sauce", "Chillisaus", "sauce", syn=[], unit="tsp")

# ---------------------------------------------------------------- Suiker en zoetstoffen
S = "Suiker en zoetstoffen"
SUGAR_NOTE = "The file (p.66) advises at most one portion of sugar per meal."
SUGARS = [
    ("maple_syrup", "Maple syrup", r"^Ahornsiroop", ["maple syrup"], "tbsp"),
    ("brown_sugar", "Brown sugar (basterdsuiker, oersuiker)", r"^Basterdsuiker|^Bruine suiker", ["brown sugar", "basterdsuiker", "soft brown sugar"], "tbsp"),
    ("golden_syrup", "Golden syrup", r"^Golden syrup", ["golden syrup"], "tbsp"),
    ("rock_sugar", "Rock sugar (kandij)", r"^Kandijsuiker", ["rock sugar", "candy sugar", "kandijsuiker"], "tbsp"),
    ("dutch_syrup", "Dutch syrup (stroop: keuken-, schenk-, knijpstroop)", r"stroop$|^Knijpstroop|^Schenkstroop|^Stroopstift", ["stroop", "dutch syrup", "pancake syrup", "treacle"], "tbsp"),
    ("palm_sugar", "Palm sugar", r"^Palmsuiker", ["palm sugar", "coconut sugar"], "tbsp"),
    ("icing_sugar", "Icing sugar", r"^Poedersuiker", ["icing sugar", "powdered sugar", "poedersuiker"], "tbsp"),
    ("rice_syrup", "Rice syrup", r"^Rijststroop", ["rice syrup", "rice malt syrup"], "tbsp"),
    ("spelt_syrup", "Spelt syrup", r"^Speltstroop", ["spelt syrup"], "tbsp"),
    ("sugar", "Sugar (cane or granulated)", r"^Suiker", ["sugar", "caster sugar", "granulated sugar", "cane sugar", "suiker", "sugar cubes"], "tsp"),
    ("vanilla_sugar", "Vanilla sugar", r"^Vanillesuiker", ["vanilla sugar", "vanillesuiker"], "tsp"),
]
for sid, en, pat, syn, unit in SUGARS:
    food(sid, en, en, "sugar", syn=syn, unit=unit, note=SUGAR_NOTE)
    rule(sid, S, pat, sub="Suikerwaren", prio=1 if sid in ("rice_syrup", "spelt_syrup", "corn_malt_syrup") else 0)
food("oerzoet", "'Oerzoet' (Your Organic Nature; product type unclear)", "Oerzoet", "sugar", meal=False, note="Not sure what this sweetener is made of.", **UNC)
rule("oerzoet", S, r"^Oerzoet")
food("dextrose", "Dextrose (glucose) (Zonnatura)", "Druivensuiker, dextrose", "sugar", syn=["dextrose", "glucose", "druivensuiker"], unit="tsp")
rule("dextrose", S, r"^Druivensuiker")
food("sweetener", "Sweeteners: stevia, sucralose, cyclamate tablets, Canderel, Sukrin (listed)", "Zoetstoffen (genoemde)", "sugar", meal=False,
     syn=["sweetener", "stevia", "sucralose", "erythritol", "sukrin"], unit="tsp")
rule("sweetener", S, r".", sub="Zoetstoffen")

# ---------------------------------------------------------------- Vegetarische producten
S = "Vegetarische producten"
TOFU_CAP = {"qty": 170, "unit": "g", "why": "The file (p.68) says no more than 170 g of tofu per time."}
TEMPEH_CAP = {"qty": 100, "unit": "g", "why": "The file (p.68) says no more than 100 g of tempeh per time."}
food("tofu", "Tofu, plain or firm", "Tofu, naturel / stevige tofu", "tofu", "fridge", reason="file_limit_normal", syn=["tofu", "firm tofu", "plain tofu", "tahoe"], cap=TOFU_CAP)
rule("tofu", S, r"^(Tofu, naturel|Stevige tofu)")
food("smoked_tofu", "Smoked tofu (Taifun, ProLaTerre)", "Tofu, gerookt", "tofu", "fridge", reason="file_limit_normal", syn=["smoked tofu"], cap=TOFU_CAP)
rule("smoked_tofu", S, r"gerookt")
food("tempeh", "Tempeh, plain", "Tempeh, naturel", "tofu", "fridge", reason="file_limit_normal", syn=["tempeh", "tempe"], cap=TEMPEH_CAP)
rule("tempeh", S, r"^Tempeh, naturel")
food("tempeh_mince", "Tempeh mince (De Hobbit)", "Tempeh gehakt", "tofu", "fridge", reason="file_limit_normal", syn=["tempeh mince"], cap=TEMPEH_CAP)
rule("tempeh_mince", S, r"^Tempeh gehakt")
food("veg_bacon", "Vegetarian bacon pieces (Quorn, ProLaTerre, Vivera)", "Vegetarische bacon / spekjes", "tofu", "fridge", syn=["vegetarian bacon", "vegan bacon", "plant-based bacon"])
rule("veg_bacon", S, r"[Bb]acon|Spekjes")
food("veg_chicken", "Vegetarian chicken-style pieces (Quorn, AH)", "Vegetarische kipstukjes", "tofu", "fridge", syn=["vegetarian chicken", "vegan chicken", "quorn pieces", "chicken-free pieces"])
rule("veg_chicken", S, r"Chicken free|Kipstukjes|Stukjes dés")
food("veg_mince", "Vegetarian mince (Quorn, Vivera, ProLaTerre)", "Vegetarisch gehakt", "tofu", "fridge", syn=["vegetarian mince", "vegan mince", "plant-based mince", "quorn mince"])
rule("veg_mince", S, r"gehakt|hache")
food("veg_nuggets", "Vegetarian nuggets (De Vegetarische Slager)", "Vegetarische kipnuggets", "tofu", "freezer", syn=["vegetarian nuggets", "vegan nuggets"])
rule("veg_nuggets", S, r"nuggets")
food("vegan_ham", "Vegan ham slices (AH)", "Ham, vegan", "tofu", "fridge", syn=["vegan ham"])
rule("vegan_ham", S, r"^Ham, vegan")
food("veg_beef_pieces", "Vegan beef-style pieces (AH)", "Stukjes als van rund", "tofu", "fridge", syn=["vegan beef pieces"])
rule("veg_beef_pieces", S, r"als van rund")
food("vegan_tuna", "Fish-free tuna (De Vegetarische Slager)", "Visvrije tonyn", "tofu", syn=["vegan tuna", "fish-free tuna"])
rule("vegan_tuna", S, r"^Visvrije")

# ---------------------------------------------------------------- Vis
S = "Vis, schaal- en schelpdieren"
FISH_RULE_NOTE = "The file (p.70) allows all fish, shellfish and crustaceans, fresh or frozen, when unprocessed and unseasoned."
FRESH_FISH = [
    ("salmon_fillet", "Salmon fillet (fresh or frozen, unseasoned)", "Zalmfilet", ["salmon", "salmon fillet", "zalm"], None),
    ("cod_fillet", "Cod fillet (fresh or frozen, unseasoned)", "Kabeljauwfilet", ["cod", "cod fillet", "kabeljauw"], None),
    ("white_fish_fillet", "White fish fillet: pollock, hake, haddock or plaice (fresh or frozen, unseasoned)", "Witvis (koolvis, heek, schelvis, schol)", ["white fish", "pollock", "hake", "haddock", "plaice", "coley", "koolvis", "heek", "schol"], None),
    ("tuna_steak", "Tuna steak (fresh or frozen)", "Tonijnsteak", ["tuna steak", "fresh tuna"], None),
    ("trout_fillet", "Trout fillet (fresh or frozen)", "Forelfilet", ["trout", "trout fillet", "forel"], None),
    ("sea_bass_fillet", "Sea bass or sea bream fillet (fresh or frozen)", "Zeebaars / dorade", ["sea bass", "sea bream", "dorade", "zeebaars"], None),
    ("mackerel_fresh", "Mackerel, fresh", "Makreel, vers", ["fresh mackerel"], ["summer", "autumn"]),
    ("prawns_raw", "Raw prawns or shrimp (fresh or frozen, unseasoned)", "Garnalen, rauw", ["prawns", "prawn", "shrimp", "shrimps", "king prawns", "scampi", "garnalen"], None),
    ("squid", "Squid (fresh or frozen)", "Inktvis", ["squid", "calamari", "inktvis"], None),
    ("scallops", "Scallops (fresh or frozen)", "Sint-jakobsschelpen", ["scallops", "scallop"], ["autumn", "winter", "spring"]),
    ("mussels_fresh", "Mussels, fresh (Dutch season)", "Mosselen, vers", ["mussels", "mussel", "mosselen"], ["autumn", "winter", "spring"]),
]
for fid, en, nl, syn, season in FRESH_FISH:
    food(fid, en, nl, "fish", "freezer" if "frozen" in en else "fridge", reason="file_rule", syn=syn, note=FISH_RULE_NOTE, season=season)
food("smoked_trout", "Smoked trout fillets (AH)", "Forelhaasjes, gerookt", "fish", "fridge", syn=["smoked trout"])
rule("smoked_trout", S, r"^Forelhaasjes")
food("cooked_shrimp", "Cooked and peeled shrimp (AH: organic, cocktail, Dutch brown)", "Garnalen, gekookt en gepeld", "fish", "fridge", syn=["cooked shrimp", "cooked prawns", "brown shrimp", "cocktail shrimp", "hollandse garnalen"])
rule("cooked_shrimp", S, r"^Garnalen, (biologisch|cocktail|Hollandse)")
food("stir_fry_shrimp", "Stir-fry shrimp, plain (AH)", "Garnalen, roerbak, naturel", "fish", "fridge", syn=["stir-fry shrimp"])
rule("stir_fry_shrimp", S, r"^Garnalen, roerbak")
food("smoked_herring", "Smoked herring fillet (AH)", "Haringfilet, gerookt", "fish", "fridge", syn=["smoked herring"])
rule("smoked_herring", S, r"^Haringfilet, gerookt")
food("smoked_mackerel", "Smoked mackerel fillet, plain or peppered (AH)", "Makreelfilet, gerookt", "fish", "fridge", syn=["smoked mackerel"])
rule("smoked_mackerel", S, r"^Makreelfilet, gerookt")
food("mussels_cooked", "Cooked mussels (AH)", "Mosselen, gekookte", "fish", "fridge", syn=["cooked mussels"])
rule("mussels_cooked", S, r"^Mosselen")
food("pangasius_strips", "Pangasius stir-fry strips, salt & pepper (AH)", "Pangasiusreepjes, roerbak", "fish", "fridge", syn=["pangasius", "pangasius strips"])
rule("pangasius_strips", S, r"^Pangasius")
food("crayfish_tails", "Crayfish tails, cooked and peeled (AH)", "Rivierkreeftjes", "fish", "fridge", syn=["crayfish", "crayfish tails"])
rule("crayfish_tails", S, r"^Rivierkreeft")
food("smoked_salmon", "Smoked salmon, unseasoned (any brand)", "Zalm, gerookt, ongekruid", "fish", "fridge", syn=["smoked salmon", "lox"])
rule("smoked_salmon", S, r"^Zalm, gerookt")
food("gravad_lax", "Gravad lax with dill (AH)", "Zalm, gravad lachs met dille", "fish", "fridge", syn=["gravad lax", "gravlax"])
rule("gravad_lax", S, r"gravad")
food("hot_smoked_salmon", "Hot-smoked salmon fillet or flakes (AH)", "Zalm, warmgerookt", "fish", "fridge", syn=["hot-smoked salmon", "hot smoked salmon", "salmon flakes"])
rule("hot_smoked_salmon", S, r"warmgerookt")
food("seafood_mix", "Seafood mix (AH)", "Zeevruchten", "fish", "freezer", syn=["seafood mix", "mixed seafood", "frutti di mare"])
rule("seafood_mix", S, r"^Zeevruchten")
food("anchovies", "Anchovies in oil (any brand; Princes with capers)", "Ansjovis", "fish", syn=["anchovies", "anchovy", "ansjovis"], unit="pcs")
rule("anchovies", S, r"^Ansjovis", sub="Conserven")
food("snails", "Snails, large (Delby's)", "Escargots, groot", "fish", syn=["snails", "escargots"], unit="pcs")
rule("snails", S, r"^Escargots")
food("kippers", "Kippers, smoked herring in sunflower oil (Princes)", "Haringfilets, Kippers", "fish", syn=["kippers", "kipper"])
rule("kippers", S, r"Kippers")
food("herring_tomato", "Herring fillets in tomato sauce (John West, Statesman)", "Haringfilets in tomatensaus", "fish", syn=["herring in tomato sauce"])
rule("herring_tomato", S, r"^Haringfilets in tomatensaus")
food("cod_liver", "Cod liver in own oil (John West, Princes)", "Kabeljauwlever", "fish", syn=["cod liver"])
rule("cod_liver", S, r"^Kabeljauwlever")
food("canned_mackerel", "Canned mackerel, in oil, water or tomato sauce (listed)", "Makreel in blik", "fish", syn=["canned mackerel", "tinned mackerel", "mackerel"])
rule("canned_mackerel", S, r"^Makreel", sub="Conserven")
food("pilchards", "Pilchards in tomato sauce (Morjon)", "Pilchards, in tomatensaus", "fish", syn=["pilchards"])
rule("pilchards", S, r"^Pilchards")
food("sardines", "Sardines, in oil, water, lemon olive oil, tomato sauce or with hot peppers (listed)", "Sardines", "fish", syn=["sardines", "sardine"])
rule("sardines", S, r"^Sardines")
food("canned_tuna", "Canned tuna, in oil or water (any brand; listed flavoured ones)", "Tonijn in blik", "fish", syn=["canned tuna", "tinned tuna", "tuna"])
rule("canned_tuna", S, r"^(Tonijn|Tonno)", sub="Conserven")
food("canned_salmon", "Canned salmon, wild pink/red, or with lemon and thyme (listed)", "Zalm in blik", "fish", syn=["canned salmon", "tinned salmon"])
rule("canned_salmon", S, r"^Zalm", sub="Conserven")
food("anchovy_paste", "Anchovy paste (Fish Tales)", "Ansjovispasta", "fish", syn=["anchovy paste"], unit="tsp")
rule("anchovy_paste", S, r"^Ansjovispasta")
food("tuna_pate", "Tuna pâté (Rio Mare)", "Tonijnpaté", "fish", syn=["tuna pate", "tuna pâté"])
rule("tuna_pate", S, r"^Tonijnpat")
food("salmon_pate", "Salmon pâté (Rio Mare)", "Zalmpaté", "fish", syn=["salmon pate", "salmon pâté"])
rule("salmon_pate", S, r"^Zalmpat")

# ---------------------------------------------------------------- Vlees
S = "Vlees(waren)"
MEAT_RULE_NOTE = "The file (p.73) allows all meat, game and poultry, fresh or frozen, when unprocessed and unseasoned."
FRESH_MEAT = [
    ("chicken_breast", "Chicken breast (fresh or frozen, unseasoned)", "Kipfilet", ["chicken breast", "chicken fillet", "chicken", "kipfilet"], None),
    ("chicken_thigh", "Chicken thigh (fresh or frozen, unseasoned)", "Kippendij", ["chicken thigh", "chicken thighs", "kippendij"], None),
    ("chicken_drumsticks", "Chicken drumsticks or legs (unseasoned)", "Kippenpoten / drumsticks", ["drumsticks", "chicken legs", "chicken drumsticks"], None),
    ("turkey_breast", "Turkey breast (unseasoned)", "Kalkoenfilet (vers)", ["turkey breast", "turkey", "turkey fillet"], None),
    ("beef_steak", "Beef steak (unseasoned)", "Biefstuk", ["steak", "beef steak", "sirloin", "rump steak", "biefstuk"], None),
    ("beef_stewing", "Stewing beef (unseasoned)", "Runderstoofvlees", ["stewing beef", "braising steak", "beef chuck", "stoofvlees"], None),
    ("pork_chop", "Pork chop (unseasoned)", "Karbonade", ["pork chop", "pork chops", "karbonade"], None),
    ("pork_tenderloin", "Pork tenderloin (unseasoned, incl. AH culinair)", "Varkenshaas", ["pork tenderloin", "pork fillet", "varkenshaas"], None),
    ("pork_belly", "Pork belly (unseasoned)", "Buikspek", ["pork belly"], None),
    ("lamb_chops", "Lamb chops or lamb leg (unseasoned)", "Lamskotelet / lamsbout", ["lamb", "lamb chops", "lamb leg", "lamsvlees"], None),
    ("duck_breast", "Duck breast (unseasoned)", "Eendenborst", ["duck", "duck breast"], None),
    ("veal_escalope", "Veal escalope (unseasoned)", "Kalfsoester", ["veal", "veal escalope"], None),
    ("venison", "Venison or other game (unseasoned)", "Hertenvlees / wild", ["venison", "game", "deer", "hert", "wild boar"], ["autumn", "winter"]),
    ("rabbit", "Rabbit (unseasoned)", "Konijn", ["rabbit", "konijn"], None),
]
for mid, en, nl, syn, season in FRESH_MEAT:
    food(mid, en, nl, "meat", "fridge", reason="file_rule", syn=syn, note=MEAT_RULE_NOTE, season=season)
rule("pork_tenderloin", S, r"^Varkenshaas")
food("bacon", "Bacon and breakfast bacon (listed)", "Bacon / ontbijtspek", "meat", "fridge", syn=["bacon", "bacon strips", "streaky bacon", "back bacon", "ontbijtspek", "lardons"])
rule("bacon", S, r"[Bb]acon|Ontbijtspek")
food("ham_cubes", "Cooked ham cubes or strips (AH, Meester&Zn.)", "Hamblokjes / hamreepjes / beenhamreepjes", "meat", "fridge", syn=["ham cubes", "diced ham", "ham strips", "hamblokjes"])
rule("ham_cubes", S, r"Hamblokjes|Hamreepjes|Beenhamreepjes")
food("beef_burgers", "Beef burgers (AH Excellent, The Frozen Butcher)", "Hamburgers (rund)", "meat", "fridge", syn=["beef burger", "beef burgers", "burger", "burgers", "hamburger"], unit="pcs")
rule("beef_burgers", S, r"burger")
food("minced_beef", "Minced beef, plain (AH lean/organic, Wahid)", "Rundergehakt", "meat", "fridge", syn=["minced beef", "ground beef", "beef mince", "mince", "rundergehakt", "gehakt"])
rule("minced_beef", S, r"^Gehakt, rund")
food("mixed_mince", "Minced beef and pork, half-and-half, organic (AH)", "Gehakt, half om half", "meat", "fridge", syn=["mixed mince", "beef and pork mince", "half-om-half"])
rule("mixed_mince", S, r"half om half")
food("chicken_kebab", "Roasted chicken thigh kebab flakes (AH)", "Kipdijflakes, gebraden, kebab", "meat", "fridge", syn=["chicken kebab", "chicken kebab flakes"])
rule("chicken_kebab", S, r"^Kipdijflakes")
food("cooked_chicken_strips", "Cooked chicken breast strips (AH)", "Kipfiletreepjes, gekookt", "meat", "fridge", syn=["cooked chicken", "cooked chicken strips"])
rule("cooked_chicken_strips", S, r"^Kipfiletreepjes")
food("tartaar", "Tartaar: lean minced beef patties (AH)", "Tartaar", "meat", "fridge", syn=["tartaar", "steak tartare mince", "beef tartare"])
rule("tartaar", S, r"^Tartaar")
food("pork_fat_cubes", "Pork fat bacon (vetspek), piece or cubes (AH)", "Vetspek / vetspekblokjes", "meat", "fridge", syn=["pork fat", "vetspek", "fatback"])
rule("pork_fat_cubes", S, r"^Vetspek")
food("gf_chicken_nuggets", "Gluten-free chicken fingers or nuggets (Schär, Consenza)", "Chicken fingers / nuggets (glutenvrij)", "meat", "freezer", syn=["gluten-free chicken nuggets", "gluten-free chicken fingers", "chicken nuggets", "chicken fingers"], unit="pcs")
rule("gf_chicken_nuggets", S, r"Chicken (Fingers|nuggets)")
food("corned_beef", "Corned beef (Lancaster, Impala, AH)", "Corned beef", "meat", syn=["corned beef"])
rule("corned_beef", S, r"^Corned beef")
food("frankfurters", "Frankfurters and hot dog sausages (listed)", "Knakworsten / frankfurters / hotdogs", "meat", syn=["frankfurters", "frankfurter", "hot dog sausages", "hot dogs", "knakworst", "wieners", "cocktail sausages"], unit="pcs")
rule("frankfurters", S, r"Frank|Hotdogs|Knak|Weense|TV natuur")
food("canned_ham", "Canned ham (Salland, Unox shoulder ham mix)", "Ham in blik / schouderhammix", "meat", syn=["canned ham", "luncheon meat"])
rule("canned_ham", S, r"^Ham$|Schouderhammix")
food("ham_slices", "Cooked ham slices (listed: achterham, beenham, yorkham, tostiham)", "Achterham / beenham / yorkham", "meat", "fridge", syn=["ham", "cooked ham", "ham slices", "achterham", "yorkham", "beenham"])
rule("ham_slices", S, r"ham", sub="Vleeswaren")
food("turkey_slices", "Turkey breast slices (AH, Meester&Zn.)", "Kalkoenfilet (vleeswaren)", "meat", "fridge", syn=["turkey slices", "sliced turkey"])
rule("turkey_slices", S, r"^Kalkoenfilet")
food("chicken_slices", "Chicken breast slices: roasted, smoked or with chives (AH)", "Kipfilet (vleeswaren)", "meat", "fridge", syn=["chicken slices", "sliced chicken", "smoked chicken"])
rule("chicken_slices", S, r"^Kipfilet,")
food("mortadella", "Mortadella (AH Excellent, Mortadella)", "Mortadella", "meat", "fridge", syn=["mortadella"])
rule("mortadella", S, r"^Mortadella")
food("cured_ham", "Cured ham: prosciutto, Parma, serrano, rauwe ham (listed)", "Rauwe ham / prosciutto / serranoham", "meat", "fridge", syn=["prosciutto", "parma ham", "serrano ham", "cured ham", "rauwe ham", "jamon"])
rule("cured_ham", S, r"Prosciutto|Rauwe ham|Serrano", prio=1)
food("pancetta", "Pancetta (AH Excellent)", "Pancetta", "meat", "fridge", syn=["pancetta"])
rule("pancetta", S, r"^Pancetta")
food("roast_beef", "Roast beef slices, plain (AH)", "Rosbief, naturel", "meat", "fridge", syn=["roast beef"])
rule("roast_beef", S, r"^Rosbief")
food("smoked_beef", "Smoked beef slices (Jumbo, AH)", "Runderrookvlees", "meat", "fridge", syn=["smoked beef", "rookvlees"])
rule("smoked_beef", S, r"^Runderrookvlees")
food("spianata", "'Spinata Romana' (Aldi; probably a salami, not sure)", "Spinata Romana", "meat", "fridge", meal=False, syn=["spianata", "spianata romana", "spinata romana"],
     note="The spelling differs from the Italian salami 'spianata romana'; not sure it is the same product.", **UNC)
rule("spianata", S, r"^Spinata")
food("smoked_sausage", "Smoked sausage (Unox rookworst)", "Rookworst (Unox)", "meat", "fridge", syn=["smoked sausage", "rookworst"])
rule("smoked_sausage", S, r"^Rookworst")
food("dry_sausage", "Dry sausage (Huls: boerenjongens, metworst, cervelaat, kosterworst, sticks; AH fuet)", "Droge worst (Huls, AH fuet)", "meat", "fridge",
     syn=["dry sausage", "salami", "fuet", "cervelat", "metworst"], note="The file (p.75) notes these Huls sausages contain spices but no garlic or onion.")
rule("dry_sausage", S, r".", sub="Rookworsten")

# ---------------------------------------------------------------- Zuivel
S = "(Plantaardige) zuivel"
rule("cocoa_drinks", S, r"Chocolade|Chocolate|choco|Hot chocolate|cacao", sub="(Zuiveldrank|Zuiveldranken)")
food("lf_milk", "Lactose-free milk, whole or semi-skimmed", "(Half)volle melk, lactosevrij", "milk", "fridge", syn=["lactose-free milk", "lactose free milk", "lactosevrije melk"], unit="ml")
rule("lf_milk", S, r"melk, lactosevrij")
food("lf_buttermilk", "Lactose-free buttermilk (Arla)", "Karnemelk, lactofree", "milk", "fridge", syn=["lactose-free buttermilk"], unit="ml")
rule("lf_buttermilk", S, r"^Karnemelk")
food("oat_drink", "Oat drinks (any listed)", "Haverdrank", "milk", "fridge", syn=["oat milk", "oat drink", "haverdrank", "oat latte"], note=OAT_NOTE, unit="ml", **SA)
rule("oat_drink", S, r"Haver|[Oo]at", sub="Zuiveldrank")
food("coconut_drink", "Coconut drinks (Alpro, AH, Dream, Rude Health, Provamel rice-coconut)", "Kokosdrink", "milk", "fridge", syn=["coconut drink", "coconut milk drink"], note=COCO_NOTE, unit="ml", **SA)
rule("coconut_drink", S, r"[Cc]oconut|Kokosdrink|[Cc]oco$", sub="Zuiveldrank")
food("almond_drink", "Almond drinks (listed)", "Amandeldrink", "milk", "fridge", syn=["almond milk", "almond drink", "amandeldrink"], unit="ml")
rule("almond_drink", S, r"Alm(a|o)nd|Almandeldrink|Caffè almond", sub="Zuiveldrank")
food("rice_drink", "Rice drinks (listed)", "Rijstdrink", "milk", "fridge", syn=["rice milk", "rice drink"], unit="ml")
rule("rice_drink", S, r"[Rr]ice", sub="Zuiveldrank")
food("soy_drink", "Soy drinks (Alpro, Provamel, Lima)", "Sojadrink", "milk", "fridge", syn=["soy milk", "soya milk", "soy drink", "soya drink"], unit="ml",
     note="Listed as suitable in the file (p.77-78). Kept as the file says.")
rule("soy_drink", S, r"Soya|^Vanilla$", sub="Zuiveldrank")
food("turmeric_latte", "Turmeric latte drink (Rude Health)", "Tumeric latte", "milk", "fridge", meal=False, syn=["turmeric latte"], unit="ml")
rule("turmeric_latte", S, r"^Tumeric")
food("lf_yoghurt", "Lactose-free yoghurt, plain or vanilla (Arla, MinusL)", "Yoghurt lactofree / MinusL mild", "yoghurt", "fridge", syn=["lactose-free yoghurt", "lactose-free yogurt", "lactose free yoghurt"])
rule("lf_greek_yoghurt", S, r"Griekse")
rule("lf_yoghurt", S, r"^Yoghurt", sub="lactosevrij")
food("lf_greek_yoghurt", "Lactose-free Greek yoghurt (MinusL)", "Yoghurt, Griekse, naturel", "yoghurt", "fridge", syn=["lactose-free greek yoghurt", "lactose-free greek yogurt"])
food("lf_quark", "Lactose-free low-fat quark (Arla)", "Kwark, mager, lactofree", "yoghurt", "fridge", syn=["lactose-free quark", "lactose-free kwark"])
rule("lf_quark", S, r"^Kwark")
rule("cocoa_drinks", S, r"chocola|chocolate", sub="Yoghurt")
food("protein_quark", "Lactose-free protein quark or yoghurt (Melkunie: plain fruit and vanilla flavours)", "Protein quark / Breaker (Melkunie)", "yoghurt", "fridge",
     syn=["protein quark", "protein yoghurt"], note="The coconut-flavoured one is included as listed.")
rule("protein_quark", S, r"Protein .*quark|Breaker", sub="lactosevrij")
food("lf_pudding", "Lactose-free pudding, vanilla or salted caramel (MinusL, Melkunie)", "Pudding lactosevrij", "dessert", "fridge", syn=["lactose-free pudding", "vanilla pudding"], unit="g")
rule("lf_pudding", S, r"[Pp]udding", sub="lactosevrij")
food("oat_yoghurt", "Oat-based yoghurt alternatives (Alpro, AH)", "Haveryoghurt", "yoghurt", "fridge", syn=["oat yoghurt", "oat yogurt", "oatgurt"], note=OAT_NOTE, **SA)
rule("oat_yoghurt", S, r"haver|oat", sub="^Yoghurt en desserts, vegan")
food("coconut_yoghurt", "Coconut-based yoghurt alternatives (Alpro Absolutely coconut, AH kokos)", "Kokosyoghurt", "yoghurt", "fridge", syn=["coconut yoghurt", "coconut yogurt"], note=COCO_NOTE, **SA)
rule("coconut_yoghurt", S, r"Absolutely coconut|kokos", sub="^Yoghurt en desserts, vegan")
food("soy_yoghurt", "Soy yoghurt alternatives, plain or flavoured (Alpro, Provamel)", "Soja yoghurt (Alpro, Provamel)", "yoghurt", "fridge",
     syn=["soy yoghurt", "soya yoghurt", "soy yogurt", "plant-based yoghurt", "skyr-style soy"])
rule("soy_yoghurt", S, r"soya|Mild & Creamy|^Nature|^Go on|Blauwe bosbes|Quarkalternative|^Vanille$", sub="^Yoghurt en desserts, vegan")
food("plant_desserts", "Plant-based and powder desserts (listed, no chocolate)", "Desserts (genoemde soorten)", "dessert", "fridge",
     syn=["pudding", "vanilla dessert", "caramel dessert", "cheesecake", "semolina pudding", "rice dessert"], meal=False)
rule("chocolate", S, r"chocola|Stracciatella|cacao", sub="^Yoghurt en desserts, vegan")
rule("plant_desserts", S, r".", sub="^Yoghurt en desserts, vegan")
food("lf_creme_fraiche", "Lactose-free crème fraîche (MinusL, Arla)", "Crème fraîche lactosevrij", "cream", "fridge", syn=["lactose-free creme fraiche", "lactose-free crème fraîche", "lactose-free sour cream"], unit="tbsp")
rule("lf_creme_fraiche", S, r"^Crème fraîche")
food("lf_coffee_creamer", "Lactose-free coffee creamer cups (MinusL)", "Koffiemelk(cups)", "cream", "fridge", meal=False, syn=["coffee creamer"], unit="pcs")
rule("lf_coffee_creamer", S, r"^Koffiemelk")
food("lf_cooking_cream", "Lactose-free cooking cream (MinusL, Blue Band)", "Kookroom, lactosevrij", "cream", "fridge", syn=["lactose-free cooking cream", "lactose-free cream"], unit="ml")
rule("lf_cooking_cream", S, r"^Kookroom")
food("lf_whipping_cream", "Lactose-free whipping cream, carton or spray (MinusL)", "Slagroom, lactosevrij", "cream", "fridge", syn=["lactose-free whipping cream", "lactose-free whipped cream"], unit="ml")
rule("lf_whipping_cream", S, r"^Slagroom")
food("soy_cooking_cream", "Soy cooking cream (Alpro, Lima)", "Cuisine soya", "cream", syn=["soy cream", "soya cooking cream", "soy cooking cream"], unit="ml")
rule("soy_cooking_cream", S, r"[Ss]oya")
food("oat_cooking_cream", "Oat cooking cream (Oatly, AH, Lima)", "Haver cuisine / haver keuken", "cream", syn=["oat cream", "oat cooking cream", "oat fraiche"], note=OAT_NOTE, unit="ml", **SA)
rule("oat_cooking_cream", S, r"Haver|Oat", sub="Overige zuivel, vegan")
food("coconut_milk", "Coconut milk and coconut cooking cream (any; incl. condensed)", "Kokosmelk / kokos keuken", "cream", syn=["coconut milk", "coconut cream", "light coconut milk", "kokosmelk", "condensed coconut milk"], note=COCO_NOTE, unit="ml", **SA)
rule("coconut_milk", S, r"Kokos", sub="Overige zuivel, vegan")
food("rice_cooking_cream", "Rice cooking cream and rice whip (Lima, Provamel, Dream, Soyatoo)", "Rice cuisine / rice whip", "cream", syn=["rice cream", "rice cooking cream", "rice whip"], unit="ml")
rule("rice_cooking_cream", S, r"Rice", sub="Overige zuivel, vegan")
food("nut_seed_protein", "Nut, seed and peanut protein powders (almond, hemp, pumpkin seed, PB2)", "Eiwitpoeder (amandel, hennep, pompoenpit, pinda)", "nut", meal=False,
     syn=["peanut powder", "pb2", "hemp protein", "almond protein"], note=NUT_NOTE, **SA)
rule("nut_seed_protein", S, r"Amandel|Hemp|Pumpkin|Pindakaas", sub="Eiwit")
food("rice_protein", "Rice protein powder (Natural Treasures, Pulsin)", "Rice protein", "dessert", meal=False, syn=["rice protein", "protein powder"])
rule("rice_protein", S, r"[Rr]ice", sub="Eiwit")

# ---------------------------------------------------------------- Not in the file and from the prompt
food("water", "Water (tap)", "Water (kraan)", "water", "pantry", reason="prompt", syn=["water", "boiling water", "cold water", "hot water", "ice water", "ice cubes", "ice"], unit="ml",
     note="Not in the file. Allowed because your prompt says water always counts as present in the kitchen.")
BASICS = [
    ("eggs", "Eggs", "Eieren", "egg", "fridge", ["egg", "eggs", "egg yolk", "egg white", "eieren", "ei", "omelette", "frittata", "scrambled eggs"], "pcs"),
    ("plain_rice", "Plain rice grains (white, brown, basmati, jasmine, risotto, sushi)", "Rijst (korrels)", "grain", "pantry",
     ["rice", "white rice", "brown rice", "basmati", "basmati rice", "jasmine rice", "risotto rice", "arborio", "sushi rice", "fried rice", "risotto", "rijst"], "g"),
    ("fresh_potatoes", "Fresh potatoes (whole, unpackaged)", "Aardappelen (vers, los)", "potato", "pantry", ["potato", "potatoes", "fresh potatoes", "aardappel", "aardappelen"], "g"),
    ("fresh_carrots", "Fresh carrots", "Wortels (vers)", "veg", "fridge", ["fresh carrot", "fresh carrots"], "g"),
    ("zucchini", "Zucchini (courgette)", "Courgette", "veg", "fridge", ["zucchini", "courgette", "courgettes"], "g"),
    ("cucumber", "Cucumber, fresh", "Komkommer", "veg", "fridge", ["cucumber", "komkommer"], "g"),
    ("fresh_tomatoes", "Fresh tomatoes (incl. cherry tomatoes)", "Tomaten (vers)", "veg", "fridge", ["tomato", "tomatoes", "fresh tomatoes", "cherry tomatoes", "tomaat"], "g"),
    ("lettuce", "Lettuce and salad leaves", "Sla", "veg", "fridge", ["lettuce", "salad leaves", "rocket", "arugula", "iceberg", "lamb's lettuce", "sla", "mixed salad"], "g"),
    ("fresh_spinach", "Fresh (baby) spinach", "Spinazie (vers)", "veg", "fridge", ["baby spinach", "fresh spinach"], "g"),
    ("eggplant", "Eggplant (aubergine)", "Aubergine", "veg", "fridge", ["eggplant", "aubergine"], "g"),
    ("bok_choy", "Bok choy (pak choi)", "Paksoi", "veg", "fridge", ["bok choy", "pak choi", "paksoi"], "g"),
    ("bean_sprouts", "Bean sprouts", "Taugé", "veg", "fridge", ["bean sprouts", "taugé", "tauge"], "g"),
    ("spring_onion_green", "Spring onion, green part only", "Lente-ui (alleen groen)", "veg", "fridge", ["spring onion greens", "green part of spring onion", "scallion greens"], "g"),
    ("leek_green", "Leek, green part only", "Prei (alleen groen)", "veg", "fridge", ["leek greens", "green part of leek"], "g"),
    ("parsnip", "Parsnip", "Pastinaak", "veg", "fridge", ["parsnip", "parsnips", "pastinaak"], "g"),
    ("pumpkin", "Pumpkin or squash", "Pompoen", "veg", "pantry", ["pumpkin", "squash", "butternut", "pompoen"], "g"),
    ("fennel_bulb", "Fennel bulb", "Venkel (knol)", "veg", "fridge", ["fennel", "fennel bulb", "venkel"], "g"),
    ("radish", "Radishes", "Radijs", "veg", "fridge", ["radish", "radishes", "radijs"], "g"),
    ("fresh_ginger_root", "Fresh ginger root (already allowed as 'Ginger')", None, None, None, None, None),
    ("banana", "Banana", "Banaan", "fruit", "pantry", ["banana", "bananas", "banaan"], "pcs"),
    ("oranges", "Oranges and mandarins, fresh", "Sinaasappel / mandarijn (vers)", "fruit", "pantry", ["orange", "oranges", "fresh mandarin", "clementine", "sinaasappel"], "pcs"),
    ("fresh_strawberries", "Fresh strawberries", "Aardbeien (vers)", "fruit", "fridge", ["fresh strawberries", "strawberries", "strawberry"], "g"),
    ("blueberries", "Blueberries", "Blauwe bessen", "fruit", "fridge", ["blueberry", "blueberries", "blauwe bessen"], "g"),
    ("raspberries", "Raspberries, fresh", "Frambozen (vers)", "fruit", "fridge", ["raspberry", "raspberries", "frambozen"], "g"),
    ("kiwi", "Kiwi", "Kiwi", "fruit", "pantry", ["kiwi", "kiwifruit"], "pcs"),
    ("grapes", "Grapes", "Druiven", "fruit", "fridge", ["grapes", "grape", "druiven"], "g"),
    ("lemon_fresh", "Lemon, fresh (zest and juice)", "Citroen (vers)", "fruit", "pantry", ["lemon", "lemons", "lemon zest", "citroen"], "pcs"),
    ("lime_fresh", "Lime, fresh (zest and juice)", "Limoen (vers)", "fruit", "pantry", ["lime", "limes", "lime zest", "limoen"], "pcs"),
    ("cantaloupe", "Cantaloupe melon", "Meloen (cantaloupe)", "fruit", "pantry", ["melon", "cantaloupe", "meloen"], "g"),
    ("regular_milk", "Milk, regular (not lactose-free)", "Melk (gewoon)", "milk", "fridge", ["milk", "cow's milk", "whole milk", "semi-skimmed milk", "melk"], "ml"),
    ("regular_yoghurt", "Yoghurt, regular (not lactose-free)", "Yoghurt (gewoon)", "yoghurt", "fridge", ["yoghurt", "yogurt", "greek yoghurt", "greek yogurt", "skyr", "kwark", "quark"], "g"),
    ("regular_cream", "Cream, regular (not lactose-free)", "Room (gewoon)", "cream", "fridge", ["cream", "double cream", "single cream", "heavy cream", "whipping cream", "sour cream", "creme fraiche", "crème fraîche", "room"], "ml"),
    ("wine_vinegar", "Wine vinegar or rice vinegar", "Wijnazijn / rijstazijn", "sauce", "pantry", ["vinegar", "white wine vinegar", "red wine vinegar", "rice vinegar", "azijn"], "tbsp"),
    ("wheat_bread", "Regular (wheat) bread, wraps and pasta", "Tarwebrood / wraps / pasta (gewoon)", "bread", "pantry",
     ["bread", "toast", "wrap", "wraps", "tortilla", "flour tortilla", "naan", "bagel", "brioche", "sourdough", "baguette", "ciabatta", "pita bread"] + PASTA_SHAPES + ["noodles", "egg noodles", "udon", "couscous", "flour", "breadcrumbs", "pastry", "pizza dough"], "g"),
]
for b in BASICS:
    if b[2] is None:
        continue
    bid, en, nl, cat, store, syn, unit = b
    food(bid, en, nl, cat, store, syn=syn, unit=unit, note="Not in the file. Not allowed unless you approve it." if bid != "wheat_bread" else
         "Regular wheat products are not in the file; only the gluten-free and spelt products listed are.", **NIF)

FISH_SRC = {"line": "P70", "source": "p.70 · Vis, schaal- en schelpdieren · \"Alle soorten vis, schelp- en schaaldieren (zowel vers als diepvries) zijn toegestaan ... Kies daarom voor onbewerkte en niet gekruide soorten.\""}
MEAT_SRC = {"line": "P73", "source": "p.73 · Vlees(waren) · \"Alle soorten vlees, wild en gevogelte (zowel vers als diepvries) zijn toegestaan ... Kies daarom voor verse, onbewerkte en niet gekruide vleessoorten.\""}

# Blocklist: words that name foods that are neither in the file nor allowed. Used only to REJECT text, never to allow.
BLOCKLIST = [w.strip() for w in """
garlic|garlic clove|garlic powder|garlic salt|onion|red onion|white onion|yellow onion|onion powder|shallot|leek|spring onion|scallion|green onion
wheat|wheat flour|whole wheat|wholemeal|barley|rye|semolina|bulgur|bulghur|freekeh|farro|kamut|seitan|durum|plain flour|all-purpose flour|self-raising flour
honey|agave|agave syrup|inulin|chicory|chicory root|fructose|high fructose corn syrup|glucose-fructose syrup|sorbitol|mannitol|xylitol|maltitol|isomalt|polydextrose
apple|apple juice|applesauce|pear|mango|watermelon|cherry|peach|plum|nectarine|fig|date|prune|raisin|sultana|currant|dried fruit|dried cranberry|dried apricot|goji|persimmon|lychee|blackberry|boysenberry|papaya|passion fruit|pomegranate|grapefruit|coconut water
avocado|guacamole|cauliflower|broccoli|brussels sprout|cabbage|savoy cabbage|red cabbage|asparagus|globe artichoke|jerusalem artichoke|celery|celeriac|snow pea|sugar snap pea|mangetout|pea|green pea|edamame|okra|sweetcorn cob|corn on the cob
bean|kidney bean|black bean|baked bean|borlotti|cannellini|haricot|pinto bean|broad bean|fava bean|split pea|soybean|falafel
cashew|pistachio|marzipan|nougat|praline|nut|mixed nuts
condensed milk|evaporated milk|milk powder|custard|mascarpone|kefir|ghee|cream liqueur
shiitake|portobello|enoki|oyster mushroom|chestnut mushroom|porcini
miso|tempura|beer|wine|red wine|white wine|sherry|port|rum|brandy|cider|kombucha|sake|mirin
carob|coleslaw|sauerkraut|kimchi|relish|chutney|bbq sauce|barbecue sauce|hoisin|worcestershire|tzatziki|taramasalata|harissa|gochujang|curry paste|tom yum paste|stock cube|bouillon|broth|stock|gravy
sausage|chorizo|salami|bratwurst|black pudding|meatball|hot dog bun|crouton|crumpet|pancake|waffle|crepe|cereal|cornflake cereal|bran|bran flakes|weetabix
lettuce wrap|quinoa salad mix|trail mix|energy ball|protein bar|granola bar
""".replace("\n", "|").split("|") if w.strip()]

# Words that are deliberately neutral (generic dish or category words) are simply absent from all lists.


# ---------------------------------------------------------------- Synonym clean-up for the text checker
# Synonyms are used by the validator to recognise food names in titles and steps. Rules:
#  * a generic word that by default means a wheat, dairy or onion/garlic product belongs to the
#    not-allowed entry (e.g. bare "pasta" -> regular wheat pasta), so it is rejected; the safe product
#    must be named in full ("gluten-free pasta");
#  * ordinary cooking words that are also verbs ("toast", "wrap", "mince", "mash") are not food names;
#  * a family word ("chicken", "salmon") is shared by all entries of that family.
SYN_REMOVE = {
    "oil_any": ["oil"], "salad_dressing": ["dressing"], "margarine": ["spread"], "instant_mash": ["mash", "puree"],
    "minced_beef": ["mince"], "venison": ["game", "hert"], "mayonnaise": ["aioli"], "stock_vegetable": ["stock powder"],
    "gf_breadcrumbs": ["breadcrumbs", "panko", "crumbs"], "gf_crackers": ["crackers", "crispbread", "crostini"],
    "gf_couscous": [], "gf_pita": ["pita", "pitta"], "gf_croissant": ["croissant"], "taco_shells": ["tacos"],
    "gf_pizza_base": ["pizza base"], "gf_puff_pastry": ["puff pastry"], "gf_pancake_mix": ["pancake mix", "waffle mix"],
    "gf_cake_mix": ["cake mix", "baking mix"], "gf_bread_mix": ["bread mix"], "gf_flour": ["plain flour", "flour mix"],
    "gf_self_raising_flour": ["self-raising flour"], "gf_rusks": ["rusks", "beschuit"], "gf_breadsticks": ["breadsticks", "grissini", "soepstengels"],
    "corn_pretzels": ["pretzels", "pretzel sticks"], "gf_cookies": ["cookies", "biscuits", "madeleines", "muffins", "speculaas"],
    "savoiardi": ["ladyfingers", "savoiardi", "sponge fingers"], "gf_chicken_nuggets": ["chicken nuggets", "chicken fingers"],
    "gf_ice_cones": ["ice cream cones"], "plant_desserts": ["cheesecake"], "wheat_bread": ["toast", "wrap", "wraps"],
    "beef_burgers": [], "custard_powder": [], "rice_paper": ["spring roll wrappers"], "seed_crackers": ["flaxseed"],
}
SYN_ADD = {
    "wheat_bread": ["breadcrumbs", "panko", "crackers", "crispbread", "crostini", "pita", "pitta", "croissant", "pizza base", "puff pastry",
                    "pancake mix", "waffle mix", "cake mix", "baking mix", "bread mix", "flour mix", "rusks", "beschuit", "breadsticks",
                    "grissini", "pretzels", "pretzel sticks", "cookies", "biscuits", "madeleines", "muffins", "ladyfingers", "sponge fingers",
                    "ice cream cones", "wheat wrap", "flour wrap", "pasta sheets", "lasagne sheets", "lasagna sheets", "spring roll wrappers"],
    "gf_pancake_mix": ["gluten-free pancakes", "gluten-free waffles", "gluten-free pancake"],
    "cornflour": ["corn flour"],
    "desiccated_coconut": ["coconut"],
}
FAMILIES = {
    "chicken": ["chicken_breast", "chicken_thigh", "chicken_drumsticks", "cooked_chicken_strips", "chicken_slices", "chicken_kebab"],
    "beef": ["beef_steak", "beef_stewing", "minced_beef", "beef_burgers", "roast_beef", "smoked_beef", "corned_beef", "tartaar"],
    "pork": ["pork_chop", "pork_tenderloin", "pork_belly"],
    "salmon": ["salmon_fillet", "smoked_salmon", "canned_salmon", "hot_smoked_salmon", "gravad_lax"],
    "tuna": ["canned_tuna", "tuna_steak"],
    "mackerel": ["canned_mackerel", "mackerel_fresh", "smoked_mackerel"],
    "shrimp": ["prawns_raw", "cooked_shrimp", "stir_fry_shrimp"], "prawn": ["prawns_raw", "cooked_shrimp", "stir_fry_shrimp"],
    "ham": ["ham_slices", "ham_cubes", "canned_ham", "cured_ham"],
    "herring": ["smoked_herring", "kippers", "herring_tomato"],
    "trout": ["trout_fillet", "smoked_trout"],
    "mussel": ["mussels_fresh", "mussels_cooked"],
    "tofu": ["tofu", "smoked_tofu"],
    "tempeh": ["tempeh", "tempeh_mince"],
    "cheese": ["brie", "camembert", "cheddar", "comte", "edam", "emmental", "feta", "goat_cheese", "gorgonzola", "gouda", "gruyere",
               "manchego", "mozzarella", "paneer", "parmesan", "pecorino", "swiss_cheese", "vegan_cheese_slices", "vegan_grated_cheese"],
    "potatoes": [],
}
BLOCK_ADD = ["aioli", "salsa", "cheesecake", "chicken nuggets", "chicken fingers", "fish fingers", "fish sticks", "corn", "corn on the cob",
             "syrup", "seasoning", "spice mix", "spice blend", "taco seasoning", "fajita seasoning", "cajun seasoning", "onion salt",
             "red pepper", "green pepper", "yellow pepper", "orange pepper", "sweet pepper", "capsicum", "pepper strips", "bell peppers",
             "bone broth", "garlic bread", "garlic butter", "garlic paste", "garlic puree", "minced garlic", "crushed garlic",
             "onion rings", "fried onions", "caramelised onions", "caramelized onions", "pickled red onion", "chive flowers",
             "soy milk powder", "whey", "milk chocolate", "nut milk", "cashew milk", "coconut water", "dried mango", "mango chutney",
             "pesto rosso", "red pesto", "vegan pesto", "wild garlic", "ramsons", "lemon zest", "lime zest", "orange zest",
             # Foods on neither list (so not allowed) whose names were not yet recognised, and vague food groups that could
             # make you add something unlisted ("serve with berries"). Specific allowed names still win (longest phrase).
             "seeds", "flax", "flaxseed", "yam", "cassava", "turnip", "swede", "jam", "jelly", "molasses", "cranberry", "cranberries",
             "tangerine", "vodka", "gin", "whisky", "whiskey", "sriracha", "soya", "spelt", "grits", "sorghum", "amaranth", "sago",
             "yeast", "smoothie", "milkshake", "fruit", "fruits", "berries", "vegetables", "veggies", "veg", "greens", "legumes",
             "pulses", "grains", "sprouts", "stuffed peppers", "glaze"]


def adjust_synonyms():
    for fid, words in SYN_REMOVE.items():
        f = FOODS[fid]
        f["syn"] = [w for w in f["syn"] if w not in words]
    for fid, words in SYN_ADD.items():
        FOODS[fid]["syn"] += [w for w in words if w not in FOODS[fid]["syn"]]
    for word, ids in FAMILIES.items():
        for fid in ids:
            if word not in FOODS[fid]["syn"]:
                FOODS[fid]["syn"].append(word)
    for f in FOODS.values():
        short = re.split(r" \(|, | / |: ", f["name"])[0].strip().lower()
        f["short"] = SHORT.get(f["id"], short)
        if f["short"] not in f["syn"]:
            f["syn"].insert(0, f["short"])


SHORT = {
    "seed_crackers": "seed crackers", "glutinous_rice_flour": "glutinous rice flour", "lime_leaves": "makrut lime leaves", "peanut_oil": "peanut oil", "rapeseed_oil": "rapeseed oil",
    "almond_drink": "almond drink", "rice_drink": "rice drink", "soy_drink": "soy drink", "pork_fat_cubes": "pork fat",
    "sweet_sprinkles": "anise or fruit sprinkles", "mackerel_fresh": "fresh mackerel", "mussels_fresh": "fresh mussels",
    "fennel_seed": "fennel seeds", "frying_oil": "frying oil", "gf_breadsticks": "gluten-free breadsticks", "corn_pretzels": "corn pretzels",
    "jam_strawberry": "strawberry jam", "jam_raspberry": "raspberry jam", "rice_cooking_cream": "rice cooking cream",
    "chicken_drumsticks": "chicken drumsticks", "hot_smoked_salmon": "hot-smoked salmon", "ham_cubes": "cooked ham cubes",
    "chicken_kebab": "chicken kebab flakes", "cooked_chicken_strips": "cooked chicken strips", "gf_chicken_nuggets": "gluten-free chicken nuggets",
    "apricots_canned": "canned apricots", "pineapple_canned": "canned pineapple", "mandarins_canned": "canned mandarin segments",
    "carrots_canned": "canned carrots", "strawberries_canned": "strawberries in juice",
    "jam_other": "cranberry or ginger jam", "gf_cake_mix": "gluten-free cake mix", "gf_pasta": "gluten-free pasta",
    "spinach": "spinach", "kale": "kale", "tomatoes_canned": "canned tomatoes", "passata": "passata", "garlic_oil": "garlic-infused oil",
    "black_pepper": "black pepper", "salt": "salt", "olive_oil": "olive oil", "lemon_juice": "lemon juice", "lime_juice": "lime juice",
    "stock_chicken": "chicken stock", "stock_beef": "beef stock", "stock_vegetable": "vegetable stock", "stock_cube_maggi": "maggi stock cube",
    "pesto_genovese": "pesto genovese", "white_fish_fillet": "white fish fillet", "prawns_raw": "raw prawns", "fries": "fries",
    "instant_mash": "instant mashed potato", "gf_bread": "gluten-free bread", "gf_rolls": "gluten-free rolls", "spelt_sourdough_bread": "spelt sourdough bread",
    "rice_noodles": "rice noodles", "buckwheat_noodles": "buckwheat noodles", "gf_breadcrumbs": "gluten-free breadcrumbs",
    "gf_flour": "gluten-free flour", "lf_milk": "lactose-free milk", "lf_yoghurt": "lactose-free yoghurt", "soy_yoghurt": "soy yoghurt",
    "mayonnaise": "mayonnaise", "mustard": "mustard", "ketjap_manis": "ketjap manis", "soy_sauce": "soy sauce", "fish_sauce": "fish sauce",
    "venison": "venison", "lamb_chops": "lamb", "curry_powder": "curry powder", "italian_herbs": "italian herbs",
    "mix_minced_meat": "minced meat seasoning", "speculaas_spice": "speculaas spice", "chili": "chili", "ginger": "ginger",
    "olives": "olives", "gherkins": "gherkins", "capers": "capers", "canned_tuna": "canned tuna", "sardines": "sardines",
    "canned_mackerel": "canned mackerel", "canned_salmon": "canned salmon", "dry_sausage": "dry sausage", "frankfurters": "frankfurters",
    "ham_slices": "cooked ham", "cured_ham": "cured ham", "bacon": "bacon", "margarine": "margarine", "butter": "butter",
    "cooking_fat": "liquid cooking fat", "oil_any": "vegetable oil", "dutch_syrup": "dutch syrup", "sugar": "sugar",
    "taco_shells": "taco shells", "corn_tortillas": "corn tortillas", "potato_chips": "potato crisps", "tortilla_chips": "tortilla chips",
    "rice_cakes": "rice cakes", "corn_cakes": "corn cakes", "gf_crackers": "gluten-free crackers", "spelt_crackers": "spelt crackers",
    "spelt_wraps": "spelt wraps", "vegan_cheese_slices": "vegan cheese slices", "vegan_grated_cheese": "vegan grated cheese",
    "plant_desserts": "plant-based dessert", "lf_pudding": "lactose-free pudding", "protein_quark": "protein quark",
    "cooked_shrimp": "cooked shrimp", "salad_dressing": "listed salad dressing", "balsamic": "balsamic vinegar", "sorbet": "sorbet",
    "gf_pancake_mix": "gluten-free pancake mix", "gf_bread_mix": "gluten-free bread mix", "gf_pizza_mix": "gluten-free pizza dough mix",
    "beef_burgers": "beef burgers", "minced_beef": "minced beef", "seafood_mix": "seafood mix", "gf_couscous": "gluten-free couscous",
}


def main():
    adjust_synonyms()
    data = json.load(open(SRC))
    records = data["records"]
    unmatched = []
    for r in records:
        hit = None
        for (_p, _o, fid, sec, prod, sub, brand) in sorted(RULES, key=lambda x: (-x[0], x[1])):
            if not r["section"].startswith(sec):
                continue
            if sub and not sub.search(r["subsection"] or ""):
                continue
            if brand and not brand.search(r["brand"] or ""):
                continue
            if prod.search(r["product"]):
                hit = fid
                break
        if not hit:
            unmatched.append(r)
            continue
        FOODS[hit]["source"].append({"line": r["line"], "source": r["source"], "nl": r["product"], "brand": r["brand"]})
    if unmatched:
        for r in unmatched:
            print("UNMATCHED", r["line"], r["section"], "|", r["subsection"], "|", r["product"], "|", r["brand"])
        sys.exit(1)
    for f in FOODS.values():
        if f["reason"] == "file_rule":
            f["source"].append(FISH_SRC if f["cat"] == "fish" else MEAT_SRC)
    # Entries with no source line must be from the rules, the prompt or 'not in file'.
    problems = [f["id"] for f in FOODS.values() if not f["source"] and f["reason"] not in ("not_in_file", "prompt", "file_rule")]
    # Drop helper entries that ended up with no lines (e.g. chili_sauce_listed).
    for pid in problems:
        print("note: entry without source lines removed:", pid)
        del FOODS[pid]
    out = {
        "file": data["file"],
        "generated_by": "tools/build_foods.py",
        "counts": {
            "source_lines": len(records),
            "entries": len(FOODS),
            "allowed": sum(1 for f in FOODS.values() if f["status"] == "allowed"),
            "not_allowed": sum(1 for f in FOODS.values() if f["status"] == "not_allowed"),
        },
        "notes": data["notes"],
        "foods": list(FOODS.values()),
        "blocklist": sorted(set(w.lower() for w in BLOCKLIST + BLOCK_ADD)),
    }
    json.dump(out, open(OUT, "w"), ensure_ascii=False, indent=1)
    print(json.dumps(out["counts"]))
    c = collections.Counter(f["reason"] for f in FOODS.values())
    print(dict(c))


if __name__ == "__main__":
    main()
