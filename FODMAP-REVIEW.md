# FODMAP review

This file lists every food I was unsure about. **Unsure means not allowed**: none of the foods below with status *not allowed* can appear in a meal until you approve it. It is generated from `data/foods.json` by `tools/review.py`.

## 1. What I read

- Source: `Boodschappenboek FODMAP-2022-0.1.pdf` (81 pages). I read every page, including all tables.
- 1704 product lines, 3 footnotes and the introduction text of each chapter were extracted (`data/source-lines.json`, made by `tools/parse_pdf.py` from the PDF; both stay out of the public repository). Every product line is linked to exactly one food entry; the build stops if a line has no entry, so nothing was dropped.
- Result: **500 food entries**, of which **392 allowed** and **108 not allowed**.
- **Parts I could not read:** none. The chapter divider pages (p.6, 9, 13, …) contain only the chapter title and a decorative drawing; the drawings hold no list content. The file uses no colours or strike-through to mark status: every product in the tables is a *suitable* product. The file has **no list of unsuitable foods**, so every food it does not list is *not allowed* (your rule).
- I did not use any other source. Where I added a note from general knowledge, it only ever makes a food *not allowed* (a candidate you can approve), never allowed.

## 2. How to approve a food

There are two ways. Both only change what *you* approve; nothing else is loosened.

**A. In the app (recommended, no rebuild):** open the app → tap **Foods** (bottom bar, list icon) → search the food → open it → tap **Approve for my meals** and confirm. The approval is saved in your private app data (`db`), so it survives a new phone. Tap **Remove approval** to undo. Approved foods are shown with an *approved by you* label, are offered to Claude from then on, and the validator accepts them. Saved meals are re-checked every time you open them, so removing an approval hides meals that use the food again.

**B. In the food list file:** open `data/foods.json`, find the entry by its `id` (listed in the tables below), change `"status": "not_allowed"` to `"status": "allowed"`, then run `python3 tools/build_page.py` and republish the page (ask Claude Code to do this for you). Use this only if you want the change to be part of the app itself.

## 3. Low FODMAP only in small amounts — stated by the file itself (not allowed)

The file says these are only low FODMAP up to a limit. Your rule: *a food that is low FODMAP only in small amounts is not allowed*.

- p.2: pure chocolate up to 30 g → all chocolate and chocolate products.
- p.54: nuts and seeds about 1–2 tablespoons, peanuts 30 g per time → all nuts, seeds and products made mainly of them (nut and seed butters, tahini, almond flour, nut and seed protein powders, seed crackers). Nut **oils** and almond, rice or soy **drinks** are not made mainly of nuts and stay allowed as the file lists them.

| id | English | Dutch (file) | Source lines |
|---|---|---|---|
| chocolate | Chocolate and chocolate products (any) | Belgian dark chocolate, almond seasalt; Bio Filita Amaranth Chocolade; Bio Filita Vollmilch (volle melk chocolade); Biologische chocolade haver muesli; … (100 lines) | L0154–L1664 (p.13, 18, 19, 20, 22, 23, 29, 30, 41, 79) |
| almonds | Almonds | Amandelen | L1104 (p.54) |
| hazelnuts | Hazelnuts | Hazelnoten | L1105 (p.54) |
| macadamias | Macadamia nuts | Macademia's | L1106 (p.54) |
| brazil_nuts | Brazil nuts | Paranoten | L1107 (p.54) |
| pecans | Pecan nuts | Pecannoten | L1108 (p.54) |
| peanuts | Peanuts | Pinda's | L1109 (p.54) |
| tiger_nuts | Tiger nuts | Tijgernoten | L1110 (p.54) |
| walnuts | Walnuts | Walnoten | L1111 (p.54) |
| chia_seeds | Chia seeds | Chiazaad | L1112 (p.54) |
| hemp_seeds | Hemp seeds | Hennepzaad | L1113 (p.54) |
| linseed | Linseed (flaxseed) | Lijnzaad | L1114 (p.54) |
| lotus_seeds | Lotus seeds, soaked | Lotuszaad, geweekt | L1115 (p.54) |
| poppy_seeds | Poppy seeds | Maanzaad (of papaverzaad) | L1116 (p.54) |
| pine_nuts | Pine nuts | Pijnboompitten | L1117 (p.54) |
| sesame_seeds | Sesame seeds | Sesamzaad | L1118 (p.54) |
| pumpkin_seeds | Pumpkin seeds | Pompoenpitten | L1119 (p.54) |
| sunflower_seeds | Sunflower seeds | Zonnebloempitten | L1120 (p.54) |

## 4. Normal-portion limits from the file (allowed, with a cap per serving)

The file gives these limits as normal portions ("bij normale porties laag"), not as small amounts, so they stay allowed. The validator rejects any meal that goes over the cap per serving.

| id | English | Max per serving | Why |
|---|---|---|---|
| spelt_sourdough_bread | 100% spelt sourdough bread (listed) | 2 slice | The file (p.17) says preferably no more than 2 to 3 slices of bread or bread replacements per time; the app uses the lower number. |
| gf_fruit_bread | Gluten-free fruit bread (Bakker Leo) | 2 slice | The file (p.17) says preferably no more than 2 to 3 slices of bread or bread replacements per time; the app uses the lower number. |
| gf_rolls | Gluten-free rolls, baguettes or ciabatta (listed brands) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or bread replacements per time; the app uses the lower number. |
| gf_croissant | Gluten-free croissant (Proceli) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or bread replacements per time; the app uses the lower number. |
| gf_pita | Gluten-free pita (Genius) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or bread replacements per time; the app uses the lower number. |
| gf_bread | Gluten-free sliced bread (listed brands) | 2 slice | The file (p.17) says preferably no more than 2 to 3 slices of bread or bread replacements per time; the app uses the lower number. |
| spelt_wraps | Spelt wraps and spelt pitas (La Bio Idea, TerraSana, AH) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or bread replacements per time; the app uses the lower number. |
| spelt_crackers | Spelt crackers and spelt wafers (listed) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or pieces of bread replacement per time; the app uses the lower number. |
| rice_cakes | Rice cakes and rice crispbread (listed) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or pieces of bread replacement per time; the app uses the lower number. |
| corn_cakes | Corn cakes and corn thins (listed) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or pieces of bread replacement per time; the app uses the lower number. |
| gf_rusks | Gluten-free rusks (beschuit) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or pieces of bread replacement per time; the app uses the lower number. |
| gf_crackers | Gluten-free crackers and crispbread (listed brands) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or pieces of bread replacement per time; the app uses the lower number. |
| corn_rice_crispibread | Corn/rice crispibread (Orgran) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or pieces of bread replacement per time; the app uses the lower number. |
| gf_breadsticks | Gluten-free breadsticks and crackers (Schär Salinis, soepstengels) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or pieces of bread replacement per time; the app uses the lower number. |
| corn_tortillas | Corn tortillas (Consenza) | 2 pcs | The file (p.17) says preferably no more than 2 to 3 slices of bread or bread replacements per time; the app uses the lower number. |
| taco_shells | Taco shells (AH, Amaizin, Santa Maria) | 3 pcs | The file (p.17) says no more than 2 to 3 pieces of bread replacement per time. |
| tofu | Tofu, plain or firm | 170 g | The file (p.68) says no more than 170 g of tofu per time. |
| smoked_tofu | Smoked tofu (Taifun, ProLaTerre) | 170 g | The file (p.68) says no more than 170 g of tofu per time. |
| tempeh | Tempeh, plain | 100 g | The file (p.68) says no more than 100 g of tempeh per time. |
| tempeh_mince | Tempeh mince (De Hobbit) | 100 g | The file (p.68) says no more than 100 g of tempeh per time. |

Also from the file (p.66): sugar at most one portion per meal. The app asks Claude to keep sugar to one portion and caps sugars and syrups at 2 tablespoons per serving in total.

## 5. Small-amount candidates — the file is silent, flagged by me (not allowed until you approve)

The file lists these as suitable without a limit, but they are commonly listed elsewhere as low FODMAP only in small servings. I did not guess silently: they are **not allowed** until you approve them.

| id | English | Dutch (file) | Source lines | Why flagged |
|---|---|---|---|---|
| sweet_potato_fries | Sweet potato fries and cubes | Ovenfriet zoete aardappel; Zoete aardappel blokjes; Zoete aardappel frites | L0009–L0047 (p.8, 9) | Flagged by Claude: sweet potato is commonly listed as low FODMAP only up to about 75 g. |
| gf_chocolate_baking_mix | Gluten-free chocolate or brownie baking mix | Brownie Mix, choc flavoured; Browniemix Chocolade; Choco Cake Mix; Chocolate cake bake mix; … (7 lines) | L0094–L0106 (p.12) | The file (p.2) says pure chocolate is low FODMAP only up to 30 g. Mixes based on chocolate or cocoa are treated the same way. |
| almond_flour | Almond flour (ground almonds) | Amandelmeel | L0117 (p.12) | The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time. Almond flour is ground almonds. |
| oats | Oats, oat flakes, oat bran (any form) | Berry Granola; Crunch, Gluten Free; Crunchy Muesli Oat Strawberry, Gluten Free; Drinking Oats; … (18 lines) | L0120–L0326 (p.12, 19, 20) | Flagged by Claude: oats are commonly listed as low FODMAP only up to about half a cup. |
| cocoa_powder | Cocoa powder | Cacaopoeder | L0149 (p.13) | The file (p.2) says pure chocolate is low FODMAP only up to 30 g. Flagged by Claude: cocoa powder is commonly listed as low FODMAP only in small amounts. |
| desiccated_coconut | Desiccated coconut | Kokosrasp | L0153 (p.13) | Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings. |
| seed_crackers | Flaxseed, sesame or walnut crackers (Emile Noel) | Lijnzaadcrackers; Sesamcrackers; Walnootcrackers | L0244–L0286 (p.18, 19) | The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time. These crackers are made mainly of seeds or nuts. |
| nut_granola | Nut crunch cereal (I am) | Notencrunchy, Gluten Free | L0313 (p.20) | The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time. |
| coconut_bread_slices | Coconut bread slices (kokosbrood) | Kokosbrood; Kokosbrood, original | L0389–L0390 (p.23) | Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings. |
| coconut_paste | White coconut paste (So Vegan So Fine) | Witte kokospasta, biologisch | L0401 (p.23) | Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings. |
| peanut_butter | Peanut butter (any) | 100% pindakaas, alle soorten; Peanutbutter, crunchy; Peanutbutter, crunchy dark roasted; Peanutbutter, smooth; … (20 lines) | L0402–L0432 (p.23, 24) | The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time. Peanut butter is made of peanuts. |
| nut_butter | Nut butters (almond, hazelnut, mixed nut) | Almond butter (amandel pasta); Amandelpasta; Gemengde notenpasta; Hazelnootpasta; … (5 lines) | L0388–L0408 (p.23) | The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time. |
| seed_butter | Seed butters and tahini (sesame, sunflower, pumpkin seed) | Pompoenpittenpasta; Sunflower seed butter; Tahin; Tahin sesambrei; … (7 lines) | L0433–L0445 (p.24) | The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time. These pastes are ground seeds. |
| peanut_flips | Peanut flips (AH) | Pinda flips | L0480 (p.26) | The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time. |
| fruit_juice | Fruit and vegetable juices (orange, cranberry, berry, carrot) | Acai Berry; Blueberry; Cranberry; Cranberry blueberry; … (11 lines) | L0620–L0644 (p.33) | Flagged by Claude: fruit juices are commonly listed as low FODMAP only in a small glass. |
| cocoa_drinks | Cocoa drinks and mocha (Nesquik, Nescafé Mocca, chocolate milks) | Chocolademelk, lactosevrij; Chocolate; Dark chocolate dessert; Haver, cacao; … (13 lines) | L0708–L1649 (p.35, 77, 78, 79) | The file (p.2) says pure chocolate is low FODMAP only up to 30 g. Cocoa drinks are treated the same way. |
| artichoke_hearts | Artichoke hearts (jar or can) | Artisjok, gegrild, in olie, in glas; Artisjokharten; Artisjokharten, in water; Artisjokken, in extra vierge olijfolie | L0724–L0727 (p.37) | Flagged by Claude: artichoke hearts are commonly listed as low FODMAP only in small servings. |
| mushrooms_canned | Mushrooms, canned (champignons) | Champignons, gesneden; Champignons, heel; Champignons, heel, mini; Champignonschijfjes | L0742–L0746 (p.37) | Flagged by Claude: canned mushrooms are commonly listed as low FODMAP only in small servings. |
| chestnut_puree | Chestnut purée (Faugier) | Kastanjepuree | L0750 (p.37) | Flagged by Claude: not sure whether chestnut purée is low FODMAP in a normal serving. |
| chickpeas | Chickpeas, canned | Kikkererwten, in blik | L0751 (p.37) | Flagged by Claude: canned chickpeas are commonly listed as low FODMAP only up to about 40 g. |
| lima_beans | Lima beans, canned | Lima bonen | L0752–L0753 (p.37) | Flagged by Claude: canned beans are commonly listed as low FODMAP only in small servings. |
| lentils | Lentils, canned | Linzen; Linzen, bio | L0754–L0756 (p.38) | Flagged by Claude: canned lentils are commonly listed as low FODMAP only up to about 45 g. |
| sweetcorn | Sweetcorn, canned | Maiskorrels, uit blik | L0757 (p.38) | Flagged by Claude: sweetcorn is commonly listed as low FODMAP only up to about 40 g. |
| mung_beans | Mung beans, canned (Smaakt) | Mungbonen | L0759 (p.38) | Flagged by Claude: canned beans are commonly listed as low FODMAP only in small servings. |
| tomato_paste | Tomato paste / purée (concentrate) | Tomatenconcentraat dubbel; Tomatenpuree | L0782–L0784 (p.38) | Flagged by Claude: tomato paste is commonly listed as low FODMAP only up to about 2 tablespoons. |
| sundried_tomatoes | Sun-dried tomatoes (Royal, Castelliono) | Tomaten, zongedroogd, met kruiden; Tomaten, zongedroogd, pomodori secchi | L0778–L0779 (p.38) | Flagged by Claude: sun-dried tomatoes are commonly listed as low FODMAP only in small amounts. |
| beetroot | Beetroot, cooked (jar or pack) | Rode bieten; Rode bieten, gesneden; Rode bieten, schijfjes; Rode bieten, schijven; … (6 lines) | L0764–L0769 (p.38) | Flagged by Claude: beetroot is commonly listed as low FODMAP only in a small serving. |
| green_beans | Green beans, canned or jarred | Sperziebonen; Sperziebonen, gebroken; Sperzieboontjes, Franse, zeer fijn | L0770–L0773 (p.38) | Flagged by Claude: green beans are commonly listed as low FODMAP only up to about 75 g. |
| roasted_red_pepper | Roasted red pepper and sweet-sour pepper strips (jar) | Paprika, rood, geroosterd; Paprikareepjes, zoetzuur | L0823–L0824 (p.39) | Flagged by Claude: red bell pepper is commonly listed as low FODMAP only in a small serving. |
| coconut_sorbet | Coconut sorbet (Jumbo) | Sorbetijs, kokos | L0856 (p.41) | Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings. |
| ice_cream_choc_coco | Listed ice creams that likely have a chocolate or coconut part (Magnum vegan, Cornetto vegan, Chunky Monkey, Siam horapa coco) | Chunky monkey non-dairy; Cornetto Vegan, gluten free; Dark chocolate magnum; Magnum vegan almond; … (7 lines) | L0834–L0852 (p.41) | The file (p.2) says pure chocolate is low FODMAP only up to 30 g. Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings. The names do not say chocolate, but these products are usually coated or filled with it. |
| ricotta | Ricotta | Ricotta | L0882 (p.43) | Flagged by Claude: ricotta is commonly listed as low FODMAP only up to about 2 tablespoons. |
| cottage_cheese | Cottage cheese | Cottage cheese/Hüttenkäse | L0868 (p.43) | Flagged by Claude: cottage cheese is commonly listed as low FODMAP only in a small serving. |
| cream_cheese | Cream cheese, plain (regular, not lactose-free) | Roomkaas, naturel | L0883 (p.43) | Flagged by Claude: regular cream cheese is commonly listed as low FODMAP only up to about 2 tablespoons. |
| cheese_spread | Spreadable cheese, plain (smeerkaas) | Smeerkaas, naturel | L0884 (p.43) | Flagged by Claude: soft spreadable cheese is commonly listed as low FODMAP only in a small serving. |
| halloumi | Halloumi | Halloumi | L0876 (p.43) | Flagged by Claude: halloumi is commonly listed as low FODMAP only up to about 50 g. |
| oat_spread | Oat-based spread (Oatly) | Romige haverspread, naturel | L0911 (p.44) | Flagged by Claude: oats are commonly listed as low FODMAP only up to about half a cup. |
| cookies_choc_nut_coconut | Cookies and bars with chocolate, nuts, coconut or oats (listed) | Almond cookies; Banana bread protein Flapjack; Cantucci mandel, glutenfree; Chocolate chip & hazelnut cookies; … (29 lines) | L0968–L1023 (p.47, 48) | The file (p.2) says pure chocolate is low FODMAP only up to 30 g. The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time. Products made mainly of these are treated the same way. |
| coconut_cooking_cream | Coconut cooking cream (Royal Green, all flavours incl. garlic) | Coconut cooking cream; Coconut cooking cream Garlic; Coconut cooking cream Herbes de Provence; Coconut cooking cream Spices | L1154–L1157 (p.56) | Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings. |
| spelt_pasta | Spelt pasta and spelt noodles (100% spelt, listed) | 100% speltpasta; Chlorella spelt pasta; Noedels, spelt | L1187–L1241 (p.59, 60) | Flagged by Claude: spelt pasta is commonly listed as low FODMAP only up to about half a cup cooked. |
| ketchup | Ketchup and curry ketchup (listed) | Curry; Curry gewürz; Ketchup di pomodoro; Ketchup, classico; … (6 lines) | L1286–L1296 (p.62) | Flagged by Claude: ketchup is commonly listed as low FODMAP only up to about 1 tablespoon. |
| oat_drink | Oat drinks (any listed) | Barista oat, organic; Haver barista edition; Haver, bio; Haver, calcium; … (15 lines) | L1555–L1593 (p.77, 78) | Flagged by Claude: oats are commonly listed as low FODMAP only up to about half a cup. |
| coconut_drink | Coconut drinks (Alpro, AH, Dream, Rude Health, Provamel rice-coconut) | Coconut; Coconut drink, organic; Coconut, creamy; Coconut, no sugars; … (7 lines) | L1553–L1604 (p.77, 78) | Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings. |
| oat_yoghurt | Oat-based yoghurt alternatives (Alpro, AH) | Absolutely oat, nature; Yochurt, haver, ongezoet; Yochurt, haver, vanille | L1634–L1669 (p.79, 80) | Flagged by Claude: oats are commonly listed as low FODMAP only up to about half a cup. |
| coconut_yoghurt | Coconut-based yoghurt alternatives (Alpro Absolutely coconut, AH kokos) | Absolutely coconut, nature; Yochurt, kokos, ongezoet | L1633–L1668 (p.79, 80) | Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings. |
| oat_cooking_cream | Oat cooking cream (Oatly, AH, Lima) | Haver cuisine (bio); Haver cuisine fraiche; Haver fraîche; Haver keuken; … (5 lines) | L1685–L1692 (p.80) | Flagged by Claude: oats are commonly listed as low FODMAP only up to about half a cup. |
| coconut_milk | Coconut milk and coconut cooking cream (any; incl. condensed) | Kokos keuken; Kokosmelk (light/bio); Kokosmelk, gezoet en gecondenseerd | L1689–L1691 (p.80) | Flagged by Claude: coconut products are commonly listed as low FODMAP only in small servings. |
| nut_seed_protein | Nut, seed and peanut protein powders (almond, hemp, pumpkin seed, PB2) | Amandel proteïne, biologisch; Hemp protein powder; Pindakaaspoeder; Pindakaaspoeder met premium chocolade; … (5 lines) | L1698–L1702 (p.80) | The file (p.54) limits nuts and seeds to about 1-2 tablespoons, and peanuts to 30 g, per time. |

Not flagged (kept allowed as the file lists them): canned tomatoes and passata, condiments such as soy sauce and mustard, gluten-free pasta, rice noodles, quinoa, packaged potatoes, cornflakes.

## 6. Doubtful translations — not allowed

I could not tell for sure what these products are, so the English name may be wrong.

| id | My best guess | Dutch (file) | Source lines | Doubt |
|---|---|---|---|---|
| aviko_ras | Aviko 'Ras original' (product type unclear) | Ras original | L0038 (p.8) | Not sure what kind of potato product this is. |
| biobim | Biobim Baby / Babyplus (product type unclear) | Biobim Baby; Biobim Babyplus | L0055–L0056 (p.11) | Not sure what this product is (a baking aid or a baby cereal). |
| semper_fin_mix | Semper 'Fin mix' (product type unclear) | Fin mix | L0058 (p.11) | Probably a gluten-free flour mix, but the file does not say. |
| lassie_rice_base | Lassie 'Rijstbodem zoet' (product type unclear) | Rijstbodem zoet | L0110 (p.12) | Not sure what this rice product is. |
| taartina | dr. Oetker 'Taartina' (product type unclear) | Taartina | L0157 (p.13) | Probably a cake glaze or filling powder; not sure. |
| vlokfeest | De Ruijter 'Vlokfeest' (flavour unclear) | Vlokfeest | L0400 (p.23) | Sweet flakes; the flavour is not stated, it may contain chocolate. |
| shin_mix | Terrasana 'Shin mix' (contents unclear) | Shin mix | L0499 (p.27) | A snack mix; the file does not say what is in it. |
| oerzoet | 'Oerzoet' (Your Organic Nature; product type unclear) | Oerzoet | L1376 (p.66) | Not sure what this sweetener is made of. |
| spianata | 'Spinata Romana' (Aldi; probably a salami, not sure) | Spinata Romana | L1530 (p.74) | The spelling differs from the Italian salami 'spianata romana'; not sure it is the same product. |

## 7. Basics and safe variants the file does not mention (not allowed)

**Salt, pepper and oil are in the file** (p.50 and p.57) and are allowed. Water is not in the file; it is allowed only because your prompt says the kitchen always has water.

These common basics are **not in the file**, so they are not allowed. I did not add them; approve them if you want them:

| id | English | Dutch |
|---|---|---|
| eggs | Eggs | Eieren |
| plain_rice | Plain rice grains (white, brown, basmati, jasmine, risotto, sushi) | Rijst (korrels) |
| fresh_potatoes | Fresh potatoes (whole, unpackaged) | Aardappelen (vers, los) |
| fresh_carrots | Fresh carrots | Wortels (vers) |
| zucchini | Zucchini (courgette) | Courgette |
| cucumber | Cucumber, fresh | Komkommer |
| fresh_tomatoes | Fresh tomatoes (incl. cherry tomatoes) | Tomaten (vers) |
| lettuce | Lettuce and salad leaves | Sla |
| fresh_spinach | Fresh (baby) spinach | Spinazie (vers) |
| eggplant | Eggplant (aubergine) | Aubergine |
| bok_choy | Bok choy (pak choi) | Paksoi |
| bean_sprouts | Bean sprouts | Taugé |
| spring_onion_green | Spring onion, green part only | Lente-ui (alleen groen) |
| leek_green | Leek, green part only | Prei (alleen groen) |
| parsnip | Parsnip | Pastinaak |
| pumpkin | Pumpkin or squash | Pompoen |
| fennel_bulb | Fennel bulb | Venkel (knol) |
| radish | Radishes | Radijs |
| banana | Banana | Banaan |
| oranges | Oranges and mandarins, fresh | Sinaasappel / mandarijn (vers) |
| fresh_strawberries | Fresh strawberries | Aardbeien (vers) |
| blueberries | Blueberries | Blauwe bessen |
| raspberries | Raspberries, fresh | Frambozen (vers) |
| kiwi | Kiwi | Kiwi |
| grapes | Grapes | Druiven |
| lemon_fresh | Lemon, fresh (zest and juice) | Citroen (vers) |
| lime_fresh | Lime, fresh (zest and juice) | Limoen (vers) |
| cantaloupe | Cantaloupe melon | Meloen (cantaloupe) |
| regular_milk | Milk, regular (not lactose-free) | Melk (gewoon) |
| regular_yoghurt | Yoghurt, regular (not lactose-free) | Yoghurt (gewoon) |
| regular_cream | Cream, regular (not lactose-free) | Room (gewoon) |
| wine_vinegar | Wine vinegar or rice vinegar | Wijnazijn / rijstazijn |
| wheat_bread | Regular (wheat) bread, wraps and pasta | Tarwebrood / wraps / pasta (gewoon) |

Notable gaps: the file lists **no eggs** (only AH egg salad), **no plain rice grains** (only rice *flour*, rice noodles, rice cakes and rice drinks: line L0124 "Rijstmeel, alle soorten (paella, pandan, risotto, wit, zilvervlies …)" is about flour, so I did not read it as rice grains), **no fresh vegetables or fruit** except fresh herbs, chili, ginger and lemongrass, and **no regular milk, yoghurt or cream** (only lactose-free and plant-based).

**Safe packaged variants the file does not mention** (not added; only the brands in the file are allowed):

- Onion- and garlic-free stock from other brands than the ones listed (Maggi, Knorr, Struik, Jumbo, Kania, De Hete Ketel, Vetara, Honig).
- Garlic-infused oil from other brands than Monini, AH Excellent and Bio Today.
- Pesto from other brands (most contain garlic); only the two pestos from Compagnia Specialità Alimentari Liguri are listed.
- Gluten-free bread, pasta, crackers or flour from brands that are not listed.
- Lactose-free yoghurt, cream or milk from other brands, and lactose-free hard cheese labelled as such (the file allows the hard cheeses by name).
- Fresh meat or fish that is marinated, breaded or seasoned (the file allows only unprocessed, unseasoned meat and fish, p.70 and p.73).

## 8. Kept exactly as the file says, but worth a look

The file lists these as suitable, so they are allowed. I mention them only because they surprised me; I did not change them.

- `pickled_onions` — Pickled silverskin onions, sweet-sour (listed) (Uien - Amsterdamse smuluitjes, zoetzuur; Uien - Amsterdamse uien, zoetzuur; Uien - Amsterdamse uitjes, zoetzuur; Uien - Amsterdamse zilveruitjes, zoetzuur; … (5 lines); L0826–L0831 (p.39)). Listed as suitable in the file (p.39). Kept as the file says.
- `apricots_canned` — Apricots in jar or light syrup (AH, Del Monte) (Abrikozen in glas; Abrikozen op lichte siroop; L0711–L0712 (p.37)). 
- `soy_drink` — Soy drinks (Alpro, Provamel, Lima) (Soya; Soya drink, calcium; Soya drink, naturel; Soya vanilla; … (8 lines); L1559–L1616 (p.77, 78)). Listed as suitable in the file (p.77-78). Kept as the file says.
- `soy_yoghurt` — Soy yoghurt alternatives, plain or flavoured (Alpro, Provamel) (Blauwe bosbes; Go on, blueberry; Go on, naturel; Go on, vanille; … (19 lines); L1636–L1675 (p.79, 80)). 
- `soffritto` — Soffritto, tradizionale (Grand'Italia) (Soffritto, tradizionale; L1343 (p.63)). Only this brand is listed (p.63).
- `cornflakes` — Cornflakes (listed brands, incl. corn-buckwheat flakes) (Biologische cornflakes; Cornflakes; Cornflakes, glutenfree; Mais boekweit flakes; … (5 lines); L0289–L0325 (p.19, 20)). 
- `protein_quark` — Lactose-free protein quark or yoghurt (Melkunie: plain fruit and vanilla flavours) (Breaker, high protein, bosbes banaan; Breaker, high protein, framboos granaatappel; Protein blueberry quark; Protein coconut quark; … (7 lines); L1617–L1626 (p.78, 79)). The coconut-flavoured one is included as listed.
- `carrot_almond_pate` — Carrot-almond pâté (BioToday) (Wortel-amandel paté; L0444 (p.24)). 
- `tomatoes_herbs_canned` — Chopped tomatoes with basil and oregano (Heinz) (Tomato blokjes, basilicum & oregano; L0785 (p.38)). 
- `garlic_oil` — Garlic-infused oil (Monini garlic & chili, AH Excellent garlic-chili olive oil, Bio Today garlic coconut oil) (Knoflookaroma & chilipeper; Kokosolie met knoflooksmaak; Olijfolie knoflook chillipeper; L1163–L1185 (p.57)). Safe variant: only the oil is used, not garlic itself. Listed by these brands in the file (p.57).

The validator still rejects the bare words *onion* and *garlic*: pickled onions pass only under their own name ("pickled silverskin onions"), and garlic-infused oil only as "garlic-infused oil".

## 9. Are there enough foods to make meals?

Yes, but the variety is limited. 372 allowed foods can be used in meals. By group: baking 7, bread 13, cereal 4, cheese 24, cookie 1, cracker 6, cream 5, dessert 5, fat 4, fish 36, flour 15, fries 1, fruit 6, grain 6, herb 13, icecream 1, meat 37, milk 5, noodle 2, oil 17, pasta 8, pickle 6, potato 8, sauce 32, snack 9, spice 48, spread 11, stock 5, sugar 13, tofu 11, veg 7, water 1, yoghurt 5.

- **Enough:** meat, poultry and fish (all fresh and frozen unseasoned kinds), cheese, lactose-free and plant-based dairy, gluten-free and spelt bread, gluten-free pasta and rice noodles, packaged potatoes, quinoa, buckwheat, millet, polenta, herbs and spices, sauces and oils.
- **Thin:** vegetables are only canned or frozen spinach, kale, carrots, tomatoes and passata, bamboo shoots, baby corn, olives, capers, gherkins, jalapeños and pickled onions. Fruit is only canned pineapple, mandarins, apricots, strawberries in juice and rhubarb compote. There are no eggs and no plain rice.
- Meals will therefore lean on protein + starch + canned or frozen vegetables. If you approve some basics from section 7 (for example eggs, plain rice, cucumber, lettuce, zucchini, carrots, blueberries, banana), the variety grows a lot. I did not loosen any rule to make up for this.

## 10. Seasons

Seasons are not about FODMAP. Pantry, canned and frozen foods fit all seasons. Fresh mackerel is marked summer–autumn, fresh mussels and scallops autumn–spring, and venison autumn–winter (Dutch seasons). A meal's seasons are the overlap of its ingredients' seasons and the seasons Claude suggests.

## Appendix: the full food list

Every entry, with its status and reason. Reasons: `file` listed by name; `file_rule` covered by a sentence in the file (all unseasoned meat/fish); `file_limit_normal` listed with a normal-portion cap; `small_amount_file` / `small_amount_candidate` see sections 3 and 5; `unclear` see section 6; `not_in_file` see section 7; `prompt` water.

| id | English | Dutch (file) | Status | Reason | Source lines |
|---|---|---|---|---|---|
| baby_potatoes | Baby potatoes (chilled, plain) | Krieltjes, biologisch; Krieltjes, mini, naturel; Krieltjes, naturel | ✅ allowed | file | L0006–L0008 (p.8) |
| potato_wedges | Potato wedges (chilled or frozen) | Aardappelpartjes | ✅ allowed | file | L0001–L0016 (p.8) |
| potato_slices | Sliced potatoes (chilled or frozen) | Aardappelschijfjes; Aardappelschijfjes, biologisch; Aardappelschijfjes, naturel | ✅ allowed | file | L0002–L0018 (p.8) |
| roasting_potatoes | Small roasting potatoes (chilled) | Bakaardappeltjes | ✅ allowed | file | L0004 (p.8) |
| gnocchi | Gnocchi (AH fresh, Schär, Farabella) | Gnocchi; Gnocchi, vers | ✅ allowed | file | L0005–L1202 (p.8, 59) |
| sweet_potato_fries | Sweet potato fries and cubes | Ovenfriet zoete aardappel; Zoete aardappel blokjes; Zoete aardappel frites | ⛔ not allowed | small_amount_candidate | L0009–L0047 (p.8, 9) |
| potato_cubes | Potato cubes (frozen) | Aardappeldobbelsteentjes | ✅ allowed | file | L0014 (p.8) |
| potato_bites | Airfryer potato bites (Aviko) | Airfryer aardappelkrokantjes | ✅ allowed | file | L0019 (p.8) |
| rosti | Rösti (Aviko) | Rösti original | ✅ allowed | file | L0041 (p.9) |
| aviko_ras | Aviko 'Ras original' (product type unclear) | Ras original | ⛔ not allowed | unclear | L0038 (p.8) |
| fries | Fries (chilled or frozen, listed brands) | Airfryer dikke friet, supercrunch; Airfryer dunne friet, supercrunch; Airfryer ovenfriet; Airfryer pommes frites, supercrunch; … (25 lines) | ✅ allowed | file | L0010–L0044 (p.8, 9) |
| instant_mash | Instant mashed potato (listed brands) | Aardappelpuree met een vleugje nootmuskaat; Aardappelpuree, naturel; Aardappelpuree, voor stamppot; Instant mashes potato with nutmeg | ✅ allowed | file | L0048–L0051 (p.9) |
| gf_flour | Gluten-free plain flour or flour mix (listed brands) | 4 Corn Vollkorn Mehl; All purpose plain flour; Basic flour / Keukenmeel; Bloem, glutenvrij & biologisch; … (7 lines) | ✅ allowed | file | L0052–L0065 (p.11) |
| gf_self_raising_flour | Gluten-free self-raising flour | Self raising flour, gluten free; Vrij van gluten zelfrijzend bakmeel; White self raising flour blend | ✅ allowed | file | L0060–L0066 (p.11) |
| biobim | Biobim Baby / Babyplus (product type unclear) | Biobim Baby; Biobim Babyplus | ⛔ not allowed | unclear | L0055–L0056 (p.11) |
| semper_fin_mix | Semper 'Fin mix' (product type unclear) | Fin mix | ⛔ not allowed | unclear | L0058 (p.11) |
| buckwheat | Buckwheat (grains, grits or flour) | Boekweit(meel); Buckwheat grits (boekweitgrutten); Sprouted whole buckwheat flour | ✅ allowed | file | L0061–L0290 (p.11, 12, 19) |
| agar_agar | Agar-agar | Agar-Agar | ✅ allowed | file | L0067 (p.11) |
| arrowroot | Arrowroot | Arrowroot | ✅ allowed | file | L0068 (p.11) |
| baking_powder | Baking powder | Baking powder / bakpoeder; Bakpoeder; Wijnsteenbakpoeder | ✅ allowed | file | L0069–L0093 (p.11, 12) |
| baking_soda | Baking soda | Baksoda | ✅ allowed | file | L0070 (p.11) |
| gelatine | Gelatine sheets | Gelatineblaadjes | ✅ allowed | file | L0071 (p.11) |
| xanthan_gum | Xanthan gum | Xanthaangom | ✅ allowed | file | L0073 (p.11) |
| gf_bread_mix | Gluten-free bread mix (listed brands) | Broodbakmix donker; Broodbakmix wit; Broodmix wit; Easy bake bread mix; … (14 lines) | ✅ allowed | file | L0074–L0090 (p.11) |
| gf_cake_mix | Gluten-free cake or baking mix (listed brands, no chocolate) | Baked Donut Mix Gluten Free; Baking mix, universal; Cake mix gluten free; Cakemix; … (15 lines) | ✅ allowed | file | L0062–L0115 (p.11, 12) |
| gf_chocolate_baking_mix | Gluten-free chocolate or brownie baking mix | Brownie Mix, choc flavoured; Browniemix Chocolade; Choco Cake Mix; Chocolate cake bake mix; … (7 lines) | ⛔ not allowed | small_amount_candidate | L0094–L0106 (p.12) |
| lassie_rice_base | Lassie 'Rijstbodem zoet' (product type unclear) | Rijstbodem zoet | ⛔ not allowed | unclear | L0110 (p.12) |
| potato_starch | Potato starch | Aardappelzetmeel | ✅ allowed | file | L0116 (p.12) |
| almond_flour | Almond flour (ground almonds) | Amandelmeel | ⛔ not allowed | small_amount_candidate | L0117 (p.12) |
| millet | Millet | Gierst | ✅ allowed | file | L0119 (p.12) |
| oats | Oats, oat flakes, oat bran (any form) | Berry Granola; Crunch, Gluten Free; Crunchy Muesli Oat Strawberry, Gluten Free; Drinking Oats; … (18 lines) | ⛔ not allowed | small_amount_candidate | L0120–L0326 (p.12, 19, 20) |
| polenta | Polenta (cornmeal) | Maisgriesmeel/polenta; Maïsmeel (polenta) | ✅ allowed | file | L0121–L0122 (p.12) |
| cornflour | Cornflour (cornstarch, Maïzena) | Maïzena (maïszetmeel) | ✅ allowed | file | L0123 (p.12) |
| rice_flour | Rice flour (all kinds) | Rijstmeel, alle soorten (paella, pandan, risotto, wit, zilvervlies, glutenious rice etc.) | ✅ allowed | file | L0124 (p.12) |
| spelt_flour | Spelt flour (100% spelt) | Speltbloem, 100% spelt | ✅ allowed | file | L0125 (p.12) |
| glutinous_rice_flour | Glutinous (sticky) rice flour | Sticky rice flour/kleefrijstmeel/glutenrijst meel | ✅ allowed | file | L0126 (p.12) |
| teff | Teff (grain or flour) | Teff | ✅ allowed | file | L0127 (p.12) |
| tapioca_starch | Tapioca starch | Tapiocazetmeel | ✅ allowed | file | L0128 (p.12) |
| quinoa | Quinoa | Quinoa | ✅ allowed | file | L0129 (p.12) |
| gf_breadcrumbs | Gluten-free breadcrumbs (listed brands) | Breadcrumbs; Buckwheat Crumbs; Corn Crispy Crumbs; Multigrain Crumbs with Quinoa; … (7 lines) | ✅ allowed | file | L0130–L0138 (p.13) |
| gf_fish_batter | Gluten-free fish batter mix (Smedes) | Visbakmeel, glutenvrij | ✅ allowed | file | L0139 (p.13) |
| gf_pancake_mix | Gluten-free pancake mix (listed brands) | Buckwheat Pancake Mix; Pancake flour; Pancake mix; Pannenkoeken- en wafelmix glutenvrij; … (6 lines) | ✅ allowed | file | L0140–L0147 (p.13) |
| vanilla_dessert_powder | Vanilla dessert powder (Joannusmolen Biodessert) | Biodessert vanille (poeder) | ✅ allowed | file | L0148–L1635 (p.13, 79) |
| cocoa_powder | Cocoa powder | Cacaopoeder | ⛔ not allowed | small_amount_candidate | L0149 (p.13) |
| custard_powder | Custard powder (Koopmans) | Custardpoeder | ✅ allowed | file | L0150 (p.13) |
| white_icing | White icing (dr. Oetker) | Glazuur, wit | ✅ allowed | file | L0151 (p.13) |
| strawberry_jelly_pudding | Strawberry jelly pudding powder (dr. Oetker) | Jellypudding, aardbeiensmaak | ✅ allowed | file | L0152 (p.13) |
| desiccated_coconut | Desiccated coconut | Kokosrasp | ⛔ not allowed | small_amount_candidate | L0153 (p.13) |
| chocolate | Chocolate and chocolate products (any) | Belgian dark chocolate, almond seasalt; Bio Filita Amaranth Chocolade; Bio Filita Vollmilch (volle melk chocolade); Biologische chocolade haver muesli; … (100 lines) | ⛔ not allowed | small_amount_file | L0154–L1664 (p.13, 18, 19, 20, 22, 23, 29, 30, 41, 79) |
| candied_peel | Candied lemon or orange peel (Lecker's) | Snippers, citroen/sinaasappel | ✅ allowed | file | L0156 (p.13) |
| taartina | dr. Oetker 'Taartina' (product type unclear) | Taartina | ⛔ not allowed | unclear | L0157 (p.13) |
| vanilla_extract | Vanilla extract (Cook) | Vanille bourbon extract | ✅ allowed | file | L0158 (p.13) |
| instant_vanilla_pudding | Instant vanilla pudding mix (Arche) | Vanille pudding (instant pudding mix) | ✅ allowed | file | L0159 (p.13) |
| rice_cereal_flour | Rice cereal flour (Bambix, plain or vanilla) | Rijstebloem naturel; Rijstebloem vanille | ✅ allowed | file | L0160–L0161 (p.13) |
| stock_chicken | Chicken stock (listed: Maggi low-salt or natural cubes, Struik, Jumbo jar) | Bouillonblokjes, kip, minder zout; Kippenbouillon in pot; Kippenbouillonblokjes met natuurlijke ingrediënten; Krachtbouillon kip; … (6 lines) | ✅ allowed | file | L0164–L0174 (p.15) |
| stock_beef | Beef stock (listed: Knorr, Struik, Jumbo, Kania, De Hete Ketel) | Bouillonblokjes, rundvlees; Krachtbouillon basis rund; Krachtbouillon rund; Runderbouillon in pot; … (5 lines) | ✅ allowed | file | L0165–L0178 (p.15) |
| stock_vegetable | Vegetable or herb stock powder (Vetara vegetarian base, Maggi garden herbs) | Basis bouillonpoeder, vegetarisch; Bouillonpoeder, tuinkruiden | ✅ allowed | file | L0162–L0166 (p.15) |
| stock_cube_maggi | Maggi stock cubes (plain) | Bouillonblokjes | ✅ allowed | file | L0163 (p.15) |
| drinking_broth | Instant drinking broth (Knorr tomato, Maggi Opkikker) | Drinkbouillon, tomaat | ✅ allowed | file | L0167 (p.15) |
| broth_soup_mix | Clear broth soup mix (Honig Bouillonsoep) | Bouillonsoep | ✅ allowed | file | L0179 (p.15) |
| chicken_soup_herbs | Chicken soup herb mix (Maggi) | Smaakmaker kippensoep kruidenmix | ✅ allowed | file | L0180 (p.15) |
| spelt_sourdough_bread | 100% spelt sourdough bread (listed) | 100% Zuurdesem spelt brood (biologisch); Bruin spelt desem vloer; Camusettes, spelt (afbak); Desembol, speltwit; … (9 lines) | ✅ allowed | file_limit_normal | L0181–L0338 (p.17, 20) |
| gf_fruit_bread | Gluten-free fruit bread (Bakker Leo) | Vruchtenbrood, glutenvrij | ✅ allowed | file_limit_normal | L0206 (p.17) |
| gf_rolls | Gluten-free rolls, baguettes or ciabatta (listed brands) | Afbakbroodjes wit, glutenvrij; Baguette Mediterranea; Baguette Vienes; Baguette classic; … (14 lines) | ✅ allowed | file_limit_normal | L0182–L0211 (p.17) |
| gf_croissant | Gluten-free croissant (Proceli) | Croissant | ✅ allowed | file_limit_normal | L0192 (p.17) |
| gf_pita | Gluten-free pita (Genius) | Pittabroodjes 4, glutenvrij | ✅ allowed | file_limit_normal | L0204 (p.17) |
| gf_bread | Gluten-free sliced bread (listed brands) | Bruinbrood soft & tasty; Busbrood; Gesneden meergranenbrood; Liberaire Haverbrood; … (15 lines) | ✅ allowed | file_limit_normal | L0187–L0214 (p.17) |
| spelt_wraps | Spelt wraps and spelt pitas (La Bio Idea, TerraSana, AH) | Piadina wrap, spelt; Piadina wrap, spelt en haver; Pitabroodjes, spelt (afbak) | ✅ allowed | file_limit_normal | L0334–L0336 (p.20) |
| spelt_crackers | Spelt crackers and spelt wafers (listed) | Matze crackers, biologisch spelt; Oerrr wafels 100% spelt; Speltwafel, rond; Speltwafels, volkoren | ✅ allowed | file_limit_normal | L0250–L0340 (p.18, 20) |
| seed_crackers | Flaxseed, sesame or walnut crackers (Emile Noel) | Lijnzaadcrackers; Sesamcrackers; Walnootcrackers | ⛔ not allowed | small_amount_candidate | L0244–L0286 (p.18, 19) |
| rice_cakes | Rice cakes and rice crispbread (listed) | Brown Rice Thins; Rice 100%, gezouten (gewone en dunne rijstwafel met volle rijst); Rice 100%, ongezouten (gewone en dunne rijstwafel met volle rijst); Rice 3 grains, wafels; … (14 lines) | ✅ allowed | file_limit_normal | L0220–L0274 (p.18, 19) |
| corn_cakes | Corn cakes and corn thins (listed) | Corn 100% cakes (maiswafel dun rechthoekig); Corn 100% cakes (maiswafel dun rond); Corn Thins; Corn flax seeds (maiswafel met lijnzaad); … (5 lines) | ✅ allowed | file_limit_normal | L0223–L0246 (p.18) |
| gf_rusks | Gluten-free rusks (beschuit) | Biscotes/beschuitbroodjes glutenvrij; Crisp rolls (beschuitbroodjes); Meergranen beschuit bruin; Traditioneel beschuit | ✅ allowed | file_limit_normal | L0216–L0283 (p.18, 19) |
| gf_crackers | Gluten-free crackers and crispbread (listed brands) | Bio cracker meergranen; Buckwheat cakes with flax seeds; Buckwheat crispbread – gluten free; Buckwheat crispibread; … (35 lines) | ✅ allowed | file_limit_normal | L0215–L0464 (p.17, 18, 19, 26) |
| cornflakes | Cornflakes (listed brands, incl. corn-buckwheat flakes) | Biologische cornflakes; Cornflakes; Cornflakes, glutenfree; Mais boekweit flakes; … (5 lines) | ✅ allowed | file | L0289–L0325 (p.19, 20) |
| puffed_rice | Puffed rice cereal (Rice Krispies, Rude Health) | Puffed Brown Rice; Rice Krispies | ✅ allowed | file | L0317–L0319 (p.20) |
| teff_cereal | Teff breakfast cereal (Zonnatura) | Teff oergranenontbijt | ✅ allowed | file | L0324 (p.20) |
| multigrain_porridge | Gluten-free multigrain porridge (Consenza) | Ontbijtpap meergranen | ✅ allowed | file | L0315 (p.20) |
| corn_rice_crispibread | Corn/rice crispibread (Orgran) | Corn/Rice crispibread | ✅ allowed | file_limit_normal | L0293 (p.19) |
| nut_granola | Nut crunch cereal (I am) | Notencrunchy, Gluten Free | ⛔ not allowed | small_amount_candidate | L0313 (p.20) |
| jam_strawberry | Strawberry jam or fruit spread (listed) | Aardbeien confiture; Aardbeienjam; Fruitspread aardbei; Fruitspread aardbei, biologisch; … (7 lines) | ✅ allowed | file | L0341–L0396 (p.22, 23) |
| jam_raspberry | Raspberry jam or fruit spread (listed) | Frambozenjam; Frambozenjam, minder zoet; Fruitspread, frambozen minder suiker | ✅ allowed | file | L0373–L0379 (p.22) |
| jam_other | Other listed jams (cranberry, cranberry-pomegranate, four fruits, ginger) | Cranberry Compôte; Cranberryjam; Fruitspread, cranberry-granaatappel minder suiker; Fruitspread, vier vruchten minder suiker; … (5 lines) | ✅ allowed | file | L0370–L0381 (p.22) |
| marmalade | Orange marmalade (listed) | Marmelade, sinaasappel; Marmelade, sinaasappel bitter; Sinaasappel marmelade | ✅ allowed | file | L0393–L0398 (p.23) |
| lemon_curd | Lemon curd (Mariënwaerdt) | Lemon curd | ✅ allowed | file | L0391 (p.23) |
| sweet_sprinkles | Dutch sweet sprinkles without chocolate (anise, forest fruit, muisjes) | Anijshagel; Bosvruchtenhagel; Gestampte muisjes; Muisjes, roze en wit / blauw en wit | ✅ allowed | file | L0344–L0397 (p.22, 23) |
| vlokfeest | De Ruijter 'Vlokfeest' (flavour unclear) | Vlokfeest | ⛔ not allowed | unclear | L0400 (p.23) |
| coconut_bread_slices | Coconut bread slices (kokosbrood) | Kokosbrood; Kokosbrood, original | ⛔ not allowed | small_amount_candidate | L0389–L0390 (p.23) |
| coconut_paste | White coconut paste (So Vegan So Fine) | Witte kokospasta, biologisch | ⛔ not allowed | small_amount_candidate | L0401 (p.23) |
| corn_malt_syrup | Corn malt syrup (Horizon) | Maïsmoutstroop | ✅ allowed | file | L0392 (p.23) |
| speculoos_spread | Speculoos spread (Bio Today) | Speculoos butter | ✅ allowed | file | L0399 (p.23) |
| peanut_butter | Peanut butter (any) | 100% pindakaas, alle soorten; Peanutbutter, crunchy; Peanutbutter, crunchy dark roasted; Peanutbutter, smooth; … (20 lines) | ⛔ not allowed | small_amount_candidate | L0402–L0432 (p.23, 24) |
| nut_butter | Nut butters (almond, hazelnut, mixed nut) | Almond butter (amandel pasta); Amandelpasta; Gemengde notenpasta; Hazelnootpasta; … (5 lines) | ⛔ not allowed | small_amount_candidate | L0388–L0408 (p.23) |
| seed_butter | Seed butters and tahini (sesame, sunflower, pumpkin seed) | Pompoenpittenpasta; Sunflower seed butter; Tahin; Tahin sesambrei; … (7 lines) | ⛔ not allowed | small_amount_candidate | L0433–L0445 (p.24) |
| egg_salad | Egg salad with chives (AH, chilled) | Eiersalade met bieslook (versafdeling) | ✅ allowed | file | L0405 (p.23) |
| cucumber_salad | Cucumber salad (AH, chilled) | Komkommersalade | ✅ allowed | file | L0409 (p.23) |
| veg_pate | Vegetarian pâté (Tartex, Zonnatura) | Vegetarische paté, classic (tube); Vegetarische paté, groene peper; Vegetarische paté, naturel | ✅ allowed | file | L0440–L0443 (p.24) |
| carrot_almond_pate | Carrot-almond pâté (BioToday) | Wortel-amandel paté | ✅ allowed | file | L0444 (p.24) |
| peanut_flips | Peanut flips (AH) | Pinda flips | ⛔ not allowed | small_amount_candidate | L0480 (p.26) |
| tortilla_chips | Tortilla or nacho chips, plain (listed) | Corn chips, naturel; Nacho chips, naturel; Nacho chips, original; Tortilla chips, naturel; … (6 lines) | ✅ allowed | file | L0463–L0506 (p.26, 27) |
| popcorn | Popcorn (listed) | Popcorn, lightly sea salted; Popcorn, magnetron, zoet; Popcorn, magnetron, zout; Popcorn, salt; … (6 lines) | ✅ allowed | file | L0482–L0488 (p.26) |
| prawn_crackers | Prawn crackers (kroepoek, listed) | Kroepoek naturel, lange plakken; Kroepoek, Bali; Kroepoek, Java; Kroepoek, lange plakken; … (5 lines) | ✅ allowed | file | L0467–L0474 (p.26) |
| rice_snacks | Rice and quinoa snacks (AH Japanse blaadjes, Koh Thai, Simply7) | Japanse blaadjes (rijstcrackers); Quinoa chips sea salt; Rice snacks, sea salt; Rice snacks, whole grain sea salt | ✅ allowed | file | L0466–L0495 (p.26, 27) |
| chilli_crackers | Spicy chilli crackers (Snacks of the World) | Chilli crackers, spicy | ✅ allowed | file | L0451 (p.26) |
| roasted_corn_snack | Roasted salted corn (AH) | Geroosterde mais, gezouten | ✅ allowed | file | L0465 (p.26) |
| gf_breadsticks | Gluten-free breadsticks and crackers (Schär Salinis, soepstengels) | Salinis; Soepstengels; Soepstengels, mini | ✅ allowed | file_limit_normal | L0498–L0501 (p.27) |
| corn_pretzels | Corn pretzels and pretzel sticks (3Pauly) | Zoute krakelingen (mais brezeln); Zoute stokjes (mais salzstangen) | ✅ allowed | file | L0508–L0509 (p.27) |
| shin_mix | Terrasana 'Shin mix' (contents unclear) | Shin mix | ⛔ not allowed | unclear | L0499 (p.27) |
| crispy_bacon_snack | Crispy bacon snack (AH Zeeuws knabbelspek) | Zeeuws knabbelspek | ✅ allowed | file | L0507 (p.27) |
| potato_chips | Potato crisps, plain, salted or pepper (listed) | Aardappelchips, naturel; Aardappelchips, zonder zout; Canyon potato chips sea salt; Chips, naturel; … (22 lines) | ✅ allowed | file | L0446–L0502 (p.26, 27) |
| fruit_juice | Fruit and vegetable juices (orange, cranberry, berry, carrot) | Acai Berry; Blueberry; Cranberry; Cranberry blueberry; … (11 lines) | ⛔ not allowed | small_amount_candidate | L0620–L0644 (p.33) |
| cocoa_drinks | Cocoa drinks and mocha (Nesquik, Nescafé Mocca, chocolate milks) | Chocolademelk, lactosevrij; Chocolate; Dark chocolate dessert; Haver, cacao; … (13 lines) | ⛔ not allowed | small_amount_candidate | L0708–L1649 (p.35, 77, 78, 79) |
| soft_drinks | Soft drinks and flavoured waters (listed) | 7-up free; 7-up lemon lemon; 7-up mojito; 7-up regular; … (48 lines) | ✅ allowed | file | L0565–L0640 (p.32, 33) |
| mineral_water | Mineral water, still or sparkling (Spa, AH) | Bruisend mineraalwater, alle soorten; Bruisend mineraalwater, bloedsinaasappel; Bruisend mineraalwater, citroen; Bruisend mineraalwater, munt; … (6 lines) | ✅ allowed | file | L0570–L0643 (p.32, 33) |
| iced_tea | Iced tea (listed) | Black tea sparkling; Green ice tea, citrus; Green ice tea, matcha; Green ice tea, mint lime; … (13 lines) | ✅ allowed | file | L0569–L0650 (p.32, 33, 34) |
| lemonade_syrup | Lemonade syrups and cordials (listed) | Bosvruchten siroop; Ginger cordial; Green tea, citrus; Lemon Sirup; … (14 lines) | ✅ allowed | file | L0645–L0661 (p.34) |
| sports_drinks | Sports drinks (listed) | AA Iso lemon; Aquarius Lemon; Aquarius Orange; Sportdrank blue; … (7 lines) | ✅ allowed | file | L0662–L0668 (p.34) |
| tea | Tea and herbal tea (listed) | After dinner; China; Darjeeling; Delicious Spices, Zoethout; … (37 lines) | ✅ allowed | file | L0669–L0705 (p.34, 35) |
| coffee | Coffee and espresso (any brand) | Espresso, instant espresso, oploskoffie espresso; Koffie, instantkoffie | ✅ allowed | file | L0706–L0707 (p.35) |
| strawberries_canned | Strawberries in juice (AH, jar) | Aardbeien, hele, op sap | ✅ allowed | file | L0710 (p.37) |
| apricots_canned | Apricots in jar or light syrup (AH, Del Monte) | Abrikozen in glas; Abrikozen op lichte siroop | ✅ allowed | file | L0711–L0712 (p.37) |
| ackee | Ackee, canned (Tropical Sun) | Ackee (Aki) uit blik | ✅ allowed | file | L0713 (p.37) |
| pineapple_canned | Pineapple, canned (in juice or syrup) | Ananas, bio op lichte siroop; Ananasblokjes op sap; Ananasschijven op eigen sap; Ananasschijven op sap; … (8 lines) | ✅ allowed | file | L0714–L0723 (p.37) |
| artichoke_hearts | Artichoke hearts (jar or can) | Artisjok, gegrild, in olie, in glas; Artisjokharten; Artisjokharten, in water; Artisjokken, in extra vierge olijfolie | ⛔ not allowed | small_amount_candidate | L0724–L0727 (p.37) |
| baby_corn | Baby corn (jar) | Babymaïskolfjes | ✅ allowed | file | L0728 (p.37) |
| bamboo_shoots | Bamboo shoots (can) | Bamboescheuten; Bamboescheuten, strips | ✅ allowed | file | L0729–L0731 (p.37) |
| spinach | Spinach, frozen or canned | Bladspinazie, Field Fresh, deelblokjes, diepvries; Bladspinazie, gesneden; Bladspinazie, gesneden porties, diepvries; Bladspinazie, gesneden, diepvries; … (7 lines) | ✅ allowed | file | L0732–L0775 (p.37, 38) |
| kale | Kale, frozen or jarred (boerenkool) | Boerenkool; Boerenkool, deelblokjes, diepvries; Boerenkool, gesneden, diepvries | ✅ allowed | file | L0738–L0741 (p.37) |
| mushrooms_canned | Mushrooms, canned (champignons) | Champignons, gesneden; Champignons, heel; Champignons, heel, mini; Champignonschijfjes | ⛔ not allowed | small_amount_candidate | L0742–L0746 (p.37) |
| capers | Capers | Kappertjes; Kappertjes, nonpareilles | ✅ allowed | file | L0747–L0749 (p.37) |
| chestnut_puree | Chestnut purée (Faugier) | Kastanjepuree | ⛔ not allowed | small_amount_candidate | L0750 (p.37) |
| chickpeas | Chickpeas, canned | Kikkererwten, in blik | ⛔ not allowed | small_amount_candidate | L0751 (p.37) |
| lima_beans | Lima beans, canned | Lima bonen | ⛔ not allowed | small_amount_candidate | L0752–L0753 (p.37) |
| lentils | Lentils, canned | Linzen; Linzen, bio | ⛔ not allowed | small_amount_candidate | L0754–L0756 (p.38) |
| sweetcorn | Sweetcorn, canned | Maiskorrels, uit blik | ⛔ not allowed | small_amount_candidate | L0757 (p.38) |
| mandarins_canned | Mandarin segments in syrup (Jumbo) | Mandarijnenpartjes, op siroop | ✅ allowed | file | L0758 (p.38) |
| mung_beans | Mung beans, canned (Smaakt) | Mungbonen | ⛔ not allowed | small_amount_candidate | L0759 (p.38) |
| tomatoes_canned | Canned tomatoes: peeled, chopped, sieved or pulp (unseasoned) | Polpa, fijne tomatenpulp; Polpabella, stukjes; Tomaten, gepeld (ongekruid); Tomaten, gezeefd; … (6 lines) | ✅ allowed | file | L0760–L0781 (p.38) |
| tomato_paste | Tomato paste / purée (concentrate) | Tomatenconcentraat dubbel; Tomatenpuree | ⛔ not allowed | small_amount_candidate | L0782–L0784 (p.38) |
| sundried_tomatoes | Sun-dried tomatoes (Royal, Castelliono) | Tomaten, zongedroogd, met kruiden; Tomaten, zongedroogd, pomodori secchi | ⛔ not allowed | small_amount_candidate | L0778–L0779 (p.38) |
| tomatoes_herbs_canned | Chopped tomatoes with basil and oregano (Heinz) | Tomato blokjes, basilicum & oregano | ✅ allowed | file | L0785 (p.38) |
| rhubarb_compote | Rhubarb compote (Hak, Jumbo) | Rabarbercompote; Rabarbercompote, met stukjes | ✅ allowed | file | L0762–L0763 (p.38) |
| beetroot | Beetroot, cooked (jar or pack) | Rode bieten; Rode bieten, gesneden; Rode bieten, schijfjes; Rode bieten, schijven; … (6 lines) | ⛔ not allowed | small_amount_candidate | L0764–L0769 (p.38) |
| green_beans | Green beans, canned or jarred | Sperziebonen; Sperziebonen, gebroken; Sperzieboontjes, Franse, zeer fijn | ⛔ not allowed | small_amount_candidate | L0770–L0773 (p.38) |
| carrots_canned | Carrots, canned or jarred | Wortelen; Worteltjes, extra fijn | ✅ allowed | file | L0786–L0787 (p.38) |
| gherkins | Gherkins, sweet-sour or sour (listed) | Augurken sticks; Augurken – cocktail, zoetzuur; Augurken – snack pittig; Augurken, Ambachtelijke gurkenviertel, zoetzuur; … (19 lines) | ✅ allowed | file | L0788–L0807 (p.38, 39) |
| jalapenos | Jalapeños (jar) | Jalapeño, mix; Jalapeño, pepper; Jalapeño, plakjes | ✅ allowed | file | L0808–L0810 (p.39) |
| olives | Olives, green or black (listed; some stuffed) | Olijven, Taggia; Olijven, groen zonder pit; Olijven, groen, gevuld met citroen; Olijven, groen, in plakjes; … (11 lines) | ✅ allowed | file | L0811–L0822 (p.39) |
| roasted_red_pepper | Roasted red pepper and sweet-sour pepper strips (jar) | Paprika, rood, geroosterd; Paprikareepjes, zoetzuur | ⛔ not allowed | small_amount_candidate | L0823–L0824 (p.39) |
| pickled_mixed_sticks | Sweet-sour party sticks (AH Basic) | Partysticks, zoetzuur | ✅ allowed | file | L0825 (p.39) |
| pickled_onions | Pickled silverskin onions, sweet-sour (listed) | Uien - Amsterdamse smuluitjes, zoetzuur; Uien - Amsterdamse uien, zoetzuur; Uien - Amsterdamse uitjes, zoetzuur; Uien - Amsterdamse zilveruitjes, zoetzuur; … (5 lines) | ✅ allowed | file | L0826–L0831 (p.39) |
| pickled_carrot_salad | Sweet-sour carrot salad (Kühne) | Wortelsalade, zoetzuur | ✅ allowed | file | L0830 (p.39) |
| coconut_sorbet | Coconut sorbet (Jumbo) | Sorbetijs, kokos | ⛔ not allowed | small_amount_candidate | L0856 (p.41) |
| sorbet | Sorbet: lemon, raspberry or mango-passionfruit (AH, Jumbo) | Sorbetijs, citroen; Sorbetijs, framboos; Sorbetijs, mango passievrucht | ✅ allowed | file | L0853–L0857 (p.41) |
| gf_ice_cones | Gluten-free ice cream cones | IJshoorntjes glutenvrij; Ijshoorntjes glutenvrij | ✅ allowed | file | L0862–L0863 (p.41) |
| ice_cream_choc_coco | Listed ice creams that likely have a chocolate or coconut part (Magnum vegan, Cornetto vegan, Chunky Monkey, Siam horapa coco) | Chunky monkey non-dairy; Cornetto Vegan, gluten free; Dark chocolate magnum; Magnum vegan almond; … (7 lines) | ⛔ not allowed | small_amount_candidate | L0834–L0852 (p.41) |
| ice_cream_listed | Ice creams and ice lollies (listed, no chocolate) | Banana bahiana; Caramel Ocean; Cola ijsje; Dubbellikkers; … (16 lines) | ✅ allowed | file | L0832–L0861 (p.41) |
| brie | Brie | Brie | ✅ allowed | file | L0864 (p.43) |
| camembert | Camembert | Camembert | ✅ allowed | file | L0865 (p.43) |
| cheddar | Cheddar | Cheddar | ✅ allowed | file | L0866 (p.43) |
| comte | Comté | Comté | ✅ allowed | file | L0867 (p.43) |
| edam | Edam cheese | Edammer | ✅ allowed | file | L0869 (p.43) |
| emmental | Emmental | Emmentaler | ✅ allowed | file | L0870 (p.43) |
| feta | Feta | Feta | ✅ allowed | file | L0871 (p.43) |
| goat_cheese | Goat's cheese | Geitenkaas | ✅ allowed | file | L0872 (p.43) |
| gorgonzola | Gorgonzola | Gorgonzola | ✅ allowed | file | L0873 (p.43) |
| gouda | Gouda cheese | Goudse kaas | ✅ allowed | file | L0874 (p.43) |
| gruyere | Gruyère | Gruyere | ✅ allowed | file | L0875 (p.43) |
| manchego | Manchego | Manchego | ✅ allowed | file | L0877 (p.43) |
| mozzarella | Mozzarella | Mozzarella | ✅ allowed | file | L0878 (p.43) |
| paneer | Paneer | Paneer | ✅ allowed | file | L0879 (p.43) |
| parmesan | Parmesan | Parmezaan | ✅ allowed | file | L0880 (p.43) |
| pecorino | Pecorino | Pecorino | ✅ allowed | file | L0881 (p.43) |
| swiss_cheese | Swiss cheese | Zwitserse kaas | ✅ allowed | file | L0885 (p.43) |
| ricotta | Ricotta | Ricotta | ⛔ not allowed | small_amount_candidate | L0882 (p.43) |
| cottage_cheese | Cottage cheese | Cottage cheese/Hüttenkäse | ⛔ not allowed | small_amount_candidate | L0868 (p.43) |
| cream_cheese | Cream cheese, plain (regular, not lactose-free) | Roomkaas, naturel | ⛔ not allowed | small_amount_candidate | L0883 (p.43) |
| cheese_spread | Spreadable cheese, plain (smeerkaas) | Smeerkaas, naturel | ⛔ not allowed | small_amount_candidate | L0884 (p.43) |
| halloumi | Halloumi | Halloumi | ⛔ not allowed | small_amount_candidate | L0876 (p.43) |
| lf_cream_cheese | Lactose-free cream cheese (Arla, MinusL) | Frischkäse, laktosefrei; Roomkaas, lactofree | ✅ allowed | file | L0908–L0909 (p.44) |
| oat_spread | Oat-based spread (Oatly) | Romige haverspread, naturel | ⛔ not allowed | small_amount_candidate | L0911 (p.44) |
| vegan_cream_cheese | Vegan cream cheese (Violife Creamy, Simply V) | Creamy, orginal flavour; Roomkaas (streichgenuss) | ✅ allowed | file | L0910–L0912 (p.44) |
| vegan_feta | Vegan feta-style block (Violife Greek White) | Greek white, block | ✅ allowed | file | L0894 (p.43) |
| vegan_halloumi | Vegan grilling cheese (Violife Grill me!) | Grill me! | ✅ allowed | file | L0895 (p.43) |
| vegan_mozzarella | Vegan mozzarella (Veggi Filata, Vegan Deli) | Mozzarella plakken; Mozzarella, Bianco | ✅ allowed | file | L0897–L0898 (p.43) |
| vegan_grated_cheese | Vegan grated or hard cheese (Gondino, Violife, Wilmersburger) | Gondino grattugiato, geraspt; Gondino stagionato; Gondino stagionato, geraspt; Grated, Gouda flavour; … (6 lines) | ✅ allowed | file | L0890–L0902 (p.43) |
| vegan_cheese_slices | Vegan cheese slices (Bedda, Violife, Wilmersburger) | Classic, plakjes; Fenegriekkaas, plakjes; Geietenkaas, plakjes; Hartig plakjes; … (11 lines) | ✅ allowed | file | L0886–L0907 (p.43, 44) |
| sweets | Sweets, liquorice, mints and lozenges (listed) | Bananas; Berenvrienden Janosch; Blue eyes; Bramensnoepjes bio; … (51 lines) | ✅ allowed | file | L0913–L0966 (p.46, 47) |
| gf_pancakes_ready | Ready-made gluten-free pancakes (Genius) | 6 pannenkoeken glutenvrij | ✅ allowed | file | L0967 (p.47) |
| cookies_choc_nut_coconut | Cookies and bars with chocolate, nuts, coconut or oats (listed) | Almond cookies; Banana bread protein Flapjack; Cantucci mandel, glutenfree; Chocolate chip & hazelnut cookies; … (29 lines) | ⛔ not allowed | small_amount_candidate | L0968–L1023 (p.47, 48) |
| savoiardi | Gluten-free ladyfingers (Schär Savoiardi, Ekoplaza spelt) | Savoiardi (lange vingers); Spelt lange vingers | ✅ allowed | file | L1003–L1008 (p.48) |
| gf_cookies | Gluten-free cookies, waffles and small cakes (listed, no chocolate) | Caramel koekjes; Carobe koekjes bio; Classic Madeleine, gluten free; Free from gluten Maria; … (23 lines) | ✅ allowed | file | L0970–L1016 (p.47, 48) |
| asafoetida | Asafoetida | Asafoetida | ✅ allowed | file | L1024 (p.50) |
| basil | Basil (fresh or dried) | Basilicum | ✅ allowed | file | L1025 (p.50) |
| chives | Chives (fresh or dried) | Bieslook | ✅ allowed | file | L1026 (p.50) |
| chili | Chili pepper, green or red (fresh or dried) | Chilipeper, groen en rood | ✅ allowed | file | L1027 (p.50) |
| lemongrass | Lemongrass | Citroengras | ✅ allowed | file | L1028 (p.50) |
| dill | Dill | Dille | ✅ allowed | file | L1029 (p.50) |
| tarragon | Tarragon | Dragon | ✅ allowed | file | L1030 (p.50) |
| fenugreek | Fenugreek | Fenegriek | ✅ allowed | file | L1031 (p.50) |
| mace | Mace, ground | Foelie gemalen | ✅ allowed | file | L1032 (p.50) |
| ginger | Ginger (fresh or ground) | Gember | ✅ allowed | file | L1033 (p.50) |
| lime_leaves | Makrut (kaffir) lime leaves | Kaffir limoenblaadjes | ✅ allowed | file | L1034 (p.50) |
| cinnamon | Cinnamon | Kaneel | ✅ allowed | file | L1035 (p.50) |
| cardamom | Cardamom | Kardemon | ✅ allowed | file | L1036 (p.50) |
| cumin | Cumin | Komijn | ✅ allowed | file | L1037 (p.50) |
| coriander | Coriander leaf (cilantro) | Koriander | ✅ allowed | file | L1038 (p.50) |
| coriander_seed | Ground coriander seed | Korianderzaad (gemalen) | ✅ allowed | file | L1039 (p.50) |
| cloves | Cloves | Kruidnagel | ✅ allowed | file | L1040 (p.50) |
| turmeric | Turmeric (koenjit) | Kurkuma (koenjit) | ✅ allowed | file | L1041 (p.50) |
| galangal | Galangal (laos) | Laos | ✅ allowed | file | L1042 (p.50) |
| bay_leaf | Bay leaf | Laurier | ✅ allowed | file | L1043 (p.50) |
| mustard_seed | Mustard seed | Mosterdzaad | ✅ allowed | file | L1044 (p.50) |
| mint | Mint (fresh or dried) | Munt | ✅ allowed | file | L1045 (p.50) |
| nutmeg | Nutmeg | Nootmuskaat | ✅ allowed | file | L1046 (p.50) |
| oregano | Oregano | Oregano | ✅ allowed | file | L1047 (p.50) |
| paprika | Paprika powder (spice) | Paprikapoeder | ✅ allowed | file | L1048 (p.50) |
| black_pepper | Pepper (white, black, mixed) | Peper (wit, zwart, gemengd) | ✅ allowed | file | L1049 (p.50) |
| parsley | Parsley (fresh or dried) | Peterselie | ✅ allowed | file | L1050 (p.50) |
| allspice | Allspice | Piment | ✅ allowed | file | L1051 (p.50) |
| rosemary | Rosemary | Rozemarijn | ✅ allowed | file | L1052 (p.50) |
| saffron | Saffron | Saffraan | ✅ allowed | file | L1053 (p.50) |
| sage | Sage | Salie | ✅ allowed | file | L1054 (p.50) |
| star_anise | Star anise | Steranijs | ✅ allowed | file | L1055 (p.50) |
| sumac | Sumac | Sumak | ✅ allowed | file | L1056 (p.50) |
| thai_basil | Thai basil | Thaise basillicum | ✅ allowed | file | L1057 (p.50) |
| thyme | Thyme | Tijm | ✅ allowed | file | L1058 (p.50) |
| vanilla | Vanilla (pod or powder) | Vanille | ✅ allowed | file | L1059 (p.50) |
| fennel_seed | Fennel fronds and fennel seeds | Venkel, bladeren en zaden | ✅ allowed | file | L1060 (p.50) |
| wasabi | Wasabi powder | Wasabipoeder | ✅ allowed | file | L1061 (p.50) |
| salt | Salt (sea salt) | (Zee)zout | ✅ allowed | file | L1062 (p.50) |
| mix_al_andalus | Al-Andalus spice mix (Jonnie Boer) | Al-Andalus | ✅ allowed | file | L1063 (p.50) |
| five_spice | Chinese five-spice | Chinese Five Spices | ✅ allowed | file | L1064 (p.50) |
| garam_masala | Garam masala (Jonnie Boer) | Garam masala | ✅ allowed | file | L1065 (p.50) |
| mix_minced_meat | Minced-meat seasoning (Plus low-salt, Verstegen) | Gehakt traditioneel, bus; Gehakt, minder zout | ✅ allowed | file | L1066–L1067 (p.50, 51) |
| mix_goulash | Goulash seasoning (Verstegen) | Goulash | ✅ allowed | file | L1068 (p.51) |
| mix_hachee | Hachee stew seasoning (Verstegen) | Hachee | ✅ allowed | file | L1069 (p.51) |
| hot_curry | Hot curry powder (Verstegen) | Hot curry | ✅ allowed | file | L1070 (p.51) |
| pickling_spice | Pickling spice (Verstegen) | Inmaakkruiden | ✅ allowed | file | L1071 (p.51) |
| italian_herbs | Italian herbs (Euroma, Silvo, Verstegen) | Italiaanse kruiden | ✅ allowed | file | L1072–L1074 (p.51) |
| curry_powder | Curry powder (kerrie: AH, G'woon, Verstegen, Jumbo) | Kerrie; Kerrie, biologisch | ✅ allowed | file | L1075–L1078 (p.51) |
| mix_chicken_curry | Chicken curry seasoning (Verstegen) | Kip Kerrie | ✅ allowed | file | L1079 (p.51) |
| mix_tandoori | Chicken tandoori spice mix (Honig) | Kip Tandoori * | ✅ allowed | file | L1080 (p.51) |
| speculaas_spice | Speculaas / gingerbread spice (Silvo, Verstegen, Jonnie Boer) | Koek en speculaas; Speculaaskruiden | ✅ allowed | file | L1081–L1089 (p.51) |
| madras_curry | Madras curry powder (Vitasia) | Madras Curry | ✅ allowed | file | L1083 (p.51) |
| herbes_de_provence | Herbes de Provence (Euroma, Verstegen) | Provençaalse kruiden | ✅ allowed | file | L1084–L1085 (p.51) |
| ras_el_hanout | Ras el hanout (Jonnie Boer) | Ras el hanout | ✅ allowed | file | L1086 (p.51) |
| mix_beef | Beef seasoning (Verstegen) | Rundvlees, bus | ✅ allowed | file | L1087 (p.51) |
| mix_shawarma | Shawarma seasoning (Verstegen) | Shoarma, bus | ✅ allowed | file | L1088 (p.51) |
| mix_pork | Pork seasoning (Simply Spices, Verstegen) | Varkensvlees | ✅ allowed | file | L1090–L1091 (p.51) |
| zaatar | Za'atar (Jonnie Boer) | Za'atar | ✅ allowed | file | L1092 (p.51) |
| basil_paste | Basil paste (Santa Maria) | Basillicumpasta | ✅ allowed | file | L1093 (p.51) |
| chili_paste | Chili paste (Santa Maria) | Chilipasta | ✅ allowed | file | L1094 (p.51) |
| lemon_juice | Lemon juice (squeeze bottle) | Citroensap (knijpfles) | ✅ allowed | file | L1095 (p.51) |
| chopped_lemongrass | Chopped lemongrass (Go Tan) | Gehakte citroengras | ✅ allowed | file | L1096 (p.51) |
| chopped_ginger | Chopped ginger (Go Tan) | Gehakte gember | ✅ allowed | file | L1097 (p.51) |
| ginger_paste | Ginger paste (Santa Maria) | Gemberpasta | ✅ allowed | file | L1098 (p.51) |
| lime_juice | Lime juice (squeeze bottle) | Limoensap (knijpfles) | ✅ allowed | file | L1099 (p.51) |
| pesto_genovese | Pesto alla genovese, organic (Compagnia Specialità Alimentari Liguri, from Xenos) | Pesto, bio, alla genovese | ✅ allowed | file | L1100 (p.51) |
| pesto_lemon_ginger | Pesto limone & zenzero (Compagnia Specialità Alimentari Liguri, from Xenos) | Pesto, limone & zenzero | ✅ allowed | file | L1101 (p.51) |
| tamarind_paste | Tamarind paste (Flowerbrand, Kokki Djawa) | Tamarindepasta | ✅ allowed | file | L1102–L1103 (p.51) |
| almonds | Almonds | Amandelen | ⛔ not allowed | small_amount_file | L1104 (p.54) |
| hazelnuts | Hazelnuts | Hazelnoten | ⛔ not allowed | small_amount_file | L1105 (p.54) |
| macadamias | Macadamia nuts | Macademia's | ⛔ not allowed | small_amount_file | L1106 (p.54) |
| brazil_nuts | Brazil nuts | Paranoten | ⛔ not allowed | small_amount_file | L1107 (p.54) |
| pecans | Pecan nuts | Pecannoten | ⛔ not allowed | small_amount_file | L1108 (p.54) |
| peanuts | Peanuts | Pinda's | ⛔ not allowed | small_amount_file | L1109 (p.54) |
| tiger_nuts | Tiger nuts | Tijgernoten | ⛔ not allowed | small_amount_file | L1110 (p.54) |
| walnuts | Walnuts | Walnoten | ⛔ not allowed | small_amount_file | L1111 (p.54) |
| chia_seeds | Chia seeds | Chiazaad | ⛔ not allowed | small_amount_file | L1112 (p.54) |
| hemp_seeds | Hemp seeds | Hennepzaad | ⛔ not allowed | small_amount_file | L1113 (p.54) |
| linseed | Linseed (flaxseed) | Lijnzaad | ⛔ not allowed | small_amount_file | L1114 (p.54) |
| lotus_seeds | Lotus seeds, soaked | Lotuszaad, geweekt | ⛔ not allowed | small_amount_file | L1115 (p.54) |
| poppy_seeds | Poppy seeds | Maanzaad (of papaverzaad) | ⛔ not allowed | small_amount_file | L1116 (p.54) |
| pine_nuts | Pine nuts | Pijnboompitten | ⛔ not allowed | small_amount_file | L1117 (p.54) |
| sesame_seeds | Sesame seeds | Sesamzaad | ⛔ not allowed | small_amount_file | L1118 (p.54) |
| pumpkin_seeds | Pumpkin seeds | Pompoenpitten | ⛔ not allowed | small_amount_file | L1119 (p.54) |
| sunflower_seeds | Sunflower seeds | Zonnebloempitten | ⛔ not allowed | small_amount_file | L1120 (p.54) |
| butter | Butter, salted or unsalted (any brand) | Roomboter, gezouten; Roomboter, ongezouten | ✅ allowed | file | L1145–L1146 (p.56) |
| butter_spreadable | Spreadable butter (Lurpak) | Smeerbaar, gezouten; Smeerbaar, ongezouten | ✅ allowed | file | L1147–L1148 (p.56) |
| margarine | Margarine or low-fat spread (listed brands) | Balans; Becel Light; Becel Omega 3+; Dieet Light; … (23 lines) | ✅ allowed | file | L1121–L1150 (p.56) |
| coconut_cooking_cream | Coconut cooking cream (Royal Green, all flavours incl. garlic) | Coconut cooking cream; Coconut cooking cream Garlic; Coconut cooking cream Herbes de Provence; Coconut cooking cream Spices | ⛔ not allowed | small_amount_candidate | L1154–L1157 (p.56) |
| garlic_oil | Garlic-infused oil (Monini garlic & chili, AH Excellent garlic-chili olive oil, Bio Today garlic coconut oil) | Knoflookaroma & chilipeper; Kokosolie met knoflooksmaak; Olijfolie knoflook chillipeper | ✅ allowed | file | L1163–L1185 (p.57) |
| lemon_olive_oil | Lemon-flavoured olive oil (Monini) | Olijfolie, extra vergine met citroen | ✅ allowed | file | L1183 (p.57) |
| pesto_olive_oil | Pesto-flavoured olive oil (Monini) | Olijfolie, extra vierge met pesto | ✅ allowed | file | L1184 (p.57) |
| frying_oil | Frying oil or liquid frying fat (AH, Diamant) | Frituurolie; Frituurvet, vloeibaar; Frituurvet, vloeibaar, alle soorten; Frituurvet, vloeibaar, extra olijfolie | ✅ allowed | file | L1158–L1161 (p.56, 57) |
| olive_oil | Olive oil | Olie, olijf-; Olijf | ✅ allowed | file | L1174–L1182 (p.57) |
| peanut_oil | Peanut (groundnut) oil | Olie, arachide-; Olie, pinda- | ✅ allowed | file | L1169–L1175 (p.57) |
| avocado_oil | Avocado oil | Olie, avocado- | ✅ allowed | file | L1170 (p.57) |
| coconut_oil | Coconut oil | Olie, kokos- | ✅ allowed | file | L1171 (p.57) |
| rapeseed_oil | Rapeseed (canola) oil | Olie, koolzaad- | ✅ allowed | file | L1172 (p.57) |
| corn_oil | Corn oil | Olie, mais- | ✅ allowed | file | L1173 (p.57) |
| sesame_oil | Sesame oil | Olie, sesam- | ✅ allowed | file | L1176 (p.57) |
| salad_oil | Salad oil | Olie, sla- | ✅ allowed | file | L1177 (p.57) |
| truffle_oil | Truffle oil | Olie, truffel- | ✅ allowed | file | L1178 (p.57) |
| walnut_oil | Walnut oil | Olie, walnoot- | ✅ allowed | file | L1179 (p.57) |
| wok_oil | Wok oil | Olie, wok- | ✅ allowed | file | L1180 (p.57) |
| sunflower_oil | Sunflower oil | Olie, zonnebloem- | ✅ allowed | file | L1181 (p.57) |
| oil_any | Vegetable oil (any pure oil) | Olie, puur: alle soorten | ✅ allowed | file | L1168 (p.57) |
| cooking_fat | Liquid cooking margarine / cooking fat (listed brands) | Bakken en braden; Bakken en braden, vloeibaar; Bertolli, met olijfolie; Iedere dag, vloeibaar; … (8 lines) | ✅ allowed | file | L1151–L1186 (p.56, 57) |
| spelt_pasta | Spelt pasta and spelt noodles (100% spelt, listed) | 100% speltpasta; Chlorella spelt pasta; Noedels, spelt | ⛔ not allowed | small_amount_candidate | L1187–L1241 (p.59, 60) |
| gf_pasta | Gluten-free pasta, any shape (listed brands) | Gluten & Wheat free pasta, alle soorten; Gluten Free pasta, alle soorten; Glutenvrije pasta, alle soorten; Pasta d'Oro 100% corn, alle soorten; … (10 lines) | ✅ allowed | file | L1197–L1217 (p.59) |
| rice_pasta | Rice pasta, incl. brown rice (listed) | Brown rice pasta, alle soorten; Rice pasta, alle soorten; Rice spirals; Volkorenrijst macaroni | ✅ allowed | file | L1191–L1216 (p.59) |
| corn_pasta | Corn pasta (listed) | Corn Pasta Spirals; Volkoren maïs macaroni | ✅ allowed | file | L1194–L1215 (p.59) |
| corn_rice_pasta | Corn and rice pasta (listed) | Corn & Rice pasta, alle soorten; Maize & Rice pasta, alle soorten; Rice & Corn Pasta, alle soorten | ✅ allowed | file | L1195–L1210 (p.59) |
| buckwheat_pasta | Buckwheat pasta (listed) | Boekweitpasta, alle soorten; Buckwheat pasta, alle soorten | ✅ allowed | file | L1188–L1190 (p.59) |
| quinoa_pasta | Quinoa penne (Orgran) | Quinoa penne | ✅ allowed | file | L1218 (p.59) |
| gf_lasagne | Gluten-free lasagne sheets (Orgran) | Lasagne mini sheets | ✅ allowed | file | L1203 (p.59) |
| buckwheat_noodles | Buckwheat noodles / soba (100% buckwheat, listed) | 100% buckwheat noodles; Buckwheat noodles with quinoa; Buckwheat ramen; Buckwheat sweet potato noodles; … (5 lines) | ✅ allowed | file | L1220–L1246 (p.59, 60) |
| rice_noodles | Rice noodles and rice vermicelli (listed) | 100% brown rice noodles; Basmati brown rice noodles; Basmati white rice noodles; Bifun (rijstnoedels); … (22 lines) | ✅ allowed | file | L1219–L1253 (p.59, 60) |
| gf_couscous | Gluten-free couscous (AH) or corn couscous (Peak's) | Couscous, mais; Vrij van gluten couscous | ✅ allowed | file | L1236–L1252 (p.60) |
| corn_tortillas | Corn tortillas (Consenza) | Corn Tortilla | ✅ allowed | file_limit_normal | L1254 (p.60) |
| taco_shells | Taco shells (AH, Amaizin, Santa Maria) | Mini taco tubs; Taco schelpen; Taco shells | ✅ allowed | file_limit_normal | L1255–L1265 (p.60) |
| gf_pizza_base | Gluten-free pizza base (Proceli, Schär) | Pizza base; Pizza base, gluten free | ✅ allowed | file | L1257–L1258 (p.60) |
| gf_pizza_mix | Gluten-free pizza dough mix (listed) | Gluten free pizza, margherita; Pizza & Pastry Multimix; Pizza Teig; Pizza-mix; … (5 lines) | ✅ allowed | file | L1256–L1262 (p.60) |
| gf_puff_pastry | Gluten-free puff pastry (Consenza) | Bladerdeeg | ✅ allowed | file | L1266 (p.60) |
| rice_paper | Rice paper sheets | Rice paper; Rice paper (for spring rolls) | ✅ allowed | file | L1267–L1269 (p.60) |
| ketchup | Ketchup and curry ketchup (listed) | Curry; Curry gewürz; Ketchup di pomodoro; Ketchup, classico; … (6 lines) | ⛔ not allowed | small_amount_candidate | L1286–L1296 (p.62) |
| balsamic | Balsamic vinegar and cremaceto (listed) | Aceto balsamico di Modena; Balsamico azijn; Balsamico azijn, biologisch; Cremaceto classico | ✅ allowed | file | L1270–L1274 (p.62) |
| salad_dressing | Salad dressings and vinaigrettes (listed brands) | Dressing, lemon pepper; Franse dressing Ancienne mosterd; Mosterd Dille dressing; Salad & sandwich, framboos; … (7 lines) | ✅ allowed | file | L1275–L1281 (p.62) |
| hot_chili_sauce | Hot chili sauce (Go Tan) | Chillisauce, hot, extra spicy | ✅ allowed | file | L1282 (p.62) |
| sweet_chili_sauce | Sweet chili sauce (Go Tan, Fortune Express) | Chillisauce, sweet, the original; Chillisaus, sweet | ✅ allowed | file | L1283–L1284 (p.62) |
| cranberry_sauce | Cranberry sauce (Ocean Spray) | Cranberry saus, original | ✅ allowed | file | L1285 (p.62) |
| mustard | Mustard (listed: Dijon, grainy, Zaanse, mild) | Mosterd, Dijon; Mosterd, Dijon Originale; Mosterd, Dijon, extra pittig; Mosterd, Frans, mild; … (10 lines) | ✅ allowed | file | L1313–L1323 (p.63) |
| mayonnaise | Mayonnaise and fries sauce (listed, incl. wasabi, mustard and vegan mayo) | Dijonnaise; Fritessaus; Fritessaus, halfvol; Halvanaise, biologisch; … (22 lines) | ✅ allowed | file | L1288–L1325 (p.62, 63) |
| salad_cream | Salad cream (AH organic slasaus) | Slasaus, biologisch | ✅ allowed | file | L1324 (p.63) |
| cocktail_sauce | Whiskey cocktail sauce (AH, chilled) | Whiskey cocktail saus (versafdeling) | ✅ allowed | file | L1326 (p.63) |
| basilico_sauce | Tomato-basil pasta sauce (Bertolli Basilico) | Basilico, fles | ✅ allowed | file | L1327 (p.63) |
| soffritto | Soffritto, tradizionale (Grand'Italia) | Soffritto, tradizionale | ✅ allowed | file | L1343 (p.63) |
| passata | Passata / sieved tomatoes (listed) | Gezeefde tomaten; Passata di Pomodoro, biologisch; Passata di pomodoro, biologisch; Passata di pomodoro, con basilico; … (15 lines) | ✅ allowed | file | L1328–L1344 (p.63) |
| fish_sauce | Fish sauce (Go-Tan, AH, Koh Thai, Jumbo) | Fish sauce; Vissaus | ✅ allowed | file | L1345–L1365 (p.63, 64) |
| ketjap_manis | Sweet soy sauce / ketjap manis (Conimex, Inproba, ABC) | Ketjap Manis; Ketjap Manis, bio-organic; Sweet soy sauce ketjap manis | ✅ allowed | file | L1346–L1360 (p.63, 64) |
| maggi_seasoning | Maggi seasoning (Aroma) | Maggi Aroma no.2; Maggi Aroma no.3; Maggi Aroma, hot | ✅ allowed | file | L1348–L1350 (p.63) |
| oyster_sauce | Oyster sauce (Go-Tan) | Oystersauce | ✅ allowed | file | L1351 (p.63) |
| sambal_oelek | Sambal oelek (listed) | Sambal oelek | ✅ allowed | file | L1352–L1355 (p.63, 64) |
| soy_sauce | Soy sauce (AH, Inproba, Kikkoman, Flowerbrand) | Sojasaus; Soy sauce, black no. 01 | ✅ allowed | file | L1356–L1359 (p.64) |
| tabasco | Tabasco (red or green) | Tabasco, green pepper; Tabasco, red pepper | ✅ allowed | file | L1361–L1362 (p.64) |
| ginger_wok_sauce | Ginger syrup wok sauce (Conimex) | Woksaus, gembersiroop | ✅ allowed | file | L1366 (p.64) |
| teriyaki_sauce | Japanese teriyaki wok sauce (Fairtrade Original) | Woksaus, Japanse teriyaki | ✅ allowed | file | L1367 (p.64) |
| sweet_sour_sauce | Sweet-sour stir-fry sauce (Secrets of Asia, Jumbo) | Zoetzuur, roerbaksaus | ✅ allowed | file | L1368 (p.64) |
| maple_syrup | Maple syrup | Ahornsiroop (maple syrup) | ✅ allowed | file | L1369 (p.66) |
| brown_sugar | Brown sugar (basterdsuiker, oersuiker) | Basterdsuiker; Bruine suiker/oersuiker | ✅ allowed | file | L1370–L1371 (p.66) |
| golden_syrup | Golden syrup | Golden syrup (bietenstroop) | ✅ allowed | file | L1372 (p.66) |
| rock_sugar | Rock sugar (kandij) | Kandijsuiker | ✅ allowed | file | L1373 (p.66) |
| dutch_syrup | Dutch syrup (stroop: keuken-, schenk-, knijpstroop) | Keukenstroop; Knijpstroop; Schenkstroop, Karamel; Schenkstroop, de Originele; … (5 lines) | ✅ allowed | file | L1374–L1383 (p.66) |
| palm_sugar | Palm sugar | Palmsuiker | ✅ allowed | file | L1377 (p.66) |
| icing_sugar | Icing sugar | Poedersuiker | ✅ allowed | file | L1378 (p.66) |
| rice_syrup | Rice syrup | Rijststroop | ✅ allowed | file | L1379 (p.66) |
| spelt_syrup | Spelt syrup | Speltstroop | ✅ allowed | file | L1382 (p.66) |
| sugar | Sugar (cane or granulated) | Suiker (rietsuiker, kristalsuiker); Suikerklontjes, riet- | ✅ allowed | file | L1384–L1385 (p.66) |
| vanilla_sugar | Vanilla sugar | Vanillesuiker | ✅ allowed | file | L1386 (p.66) |
| oerzoet | 'Oerzoet' (Your Organic Nature; product type unclear) | Oerzoet | ⛔ not allowed | unclear | L1376 (p.66) |
| dextrose | Dextrose (glucose) (Zonnatura) | Druivensuiker, dextrose | ✅ allowed | file | L1387 (p.66) |
| sweetener | Sweeteners: stevia, sucralose, cyclamate tablets, Canderel, Sukrin (listed) | Heerlijk zoet; Sugarfree naturel drops; Sukrin; Wonderlijk zoet, stevia; … (9 lines) | ✅ allowed | file | L1388–L1396 (p.66) |
| tofu | Tofu, plain or firm | Stevige tofu (tahoe), naturel; Tofu, naturel | ✅ allowed | file_limit_normal | L1407–L1414 (p.68) |
| smoked_tofu | Smoked tofu (Taifun, ProLaTerre) | Tofu ambachtelijk gerookt; Tofu, gerookt | ✅ allowed | file_limit_normal | L1412–L1413 (p.68) |
| tempeh | Tempeh, plain | Tempeh, naturel | ✅ allowed | file_limit_normal | L1411 (p.68) |
| tempeh_mince | Tempeh mince (De Hobbit) | Tempeh gehakt | ✅ allowed | file_limit_normal | L1410 (p.68) |
| veg_bacon | Vegetarian bacon pieces (Quorn, ProLaTerre, Vivera) | Bacon, vegetarisch; Baconreepjes, plantaardig; Spekjes, plantaardig | ✅ allowed | file | L1397–L1406 (p.68) |
| veg_chicken | Vegetarian chicken-style pieces (Quorn, AH) | Chicken free slices; Kipstukjes, vegetarisch; Stukjes dés | ✅ allowed | file | L1399–L1409 (p.68) |
| veg_mince | Vegetarian mince (Quorn, Vivera, ProLaTerre) | Fijngehakt hacheé; Kruimgehakt, plantaardig; Vegan gehakt | ✅ allowed | file | L1400–L1415 (p.68) |
| veg_nuggets | Vegetarian nuggets (De Vegetarische Slager) | Kipleckere nuggets, vegan; Kipnuggets, vegetarisch | ✅ allowed | file | L1402–L1403 (p.68) |
| vegan_ham | Vegan ham slices (AH) | Ham, vegan | ✅ allowed | file | L1401 (p.68) |
| veg_beef_pieces | Vegan beef-style pieces (AH) | Stukjes als van rund | ✅ allowed | file | L1408 (p.68) |
| vegan_tuna | Fish-free tuna (De Vegetarische Slager) | Visvrije tonyn | ✅ allowed | file | L1416 (p.68) |
| salmon_fillet | Salmon fillet (fresh or frozen, unseasoned) | Zalmfilet | ✅ allowed | file_rule | P70 (p.70) |
| cod_fillet | Cod fillet (fresh or frozen, unseasoned) | Kabeljauwfilet | ✅ allowed | file_rule | P70 (p.70) |
| white_fish_fillet | White fish fillet: pollock, hake, haddock or plaice (fresh or frozen, unseasoned) | Witvis (koolvis, heek, schelvis, schol) | ✅ allowed | file_rule | P70 (p.70) |
| tuna_steak | Tuna steak (fresh or frozen) | Tonijnsteak | ✅ allowed | file_rule | P70 (p.70) |
| trout_fillet | Trout fillet (fresh or frozen) | Forelfilet | ✅ allowed | file_rule | P70 (p.70) |
| sea_bass_fillet | Sea bass or sea bream fillet (fresh or frozen) | Zeebaars / dorade | ✅ allowed | file_rule | P70 (p.70) |
| mackerel_fresh | Mackerel, fresh | Makreel, vers | ✅ allowed | file_rule | P70 (p.70) |
| prawns_raw | Raw prawns or shrimp (fresh or frozen, unseasoned) | Garnalen, rauw | ✅ allowed | file_rule | P70 (p.70) |
| squid | Squid (fresh or frozen) | Inktvis | ✅ allowed | file_rule | P70 (p.70) |
| scallops | Scallops (fresh or frozen) | Sint-jakobsschelpen | ✅ allowed | file_rule | P70 (p.70) |
| mussels_fresh | Mussels, fresh (Dutch season) | Mosselen, vers | ✅ allowed | file_rule | P70 (p.70) |
| smoked_trout | Smoked trout fillets (AH) | Forelhaasjes, gerookt | ✅ allowed | file | L1417 (p.70) |
| cooked_shrimp | Cooked and peeled shrimp (AH: organic, cocktail, Dutch brown) | Garnalen, Hollandse, gekookt en gepeld; Garnalen, biologisch; Garnalen, cocktail, gekookt en gepeld | ✅ allowed | file | L1418–L1420 (p.70) |
| stir_fry_shrimp | Stir-fry shrimp, plain (AH) | Garnalen, roerbak, naturel | ✅ allowed | file | L1421 (p.70) |
| smoked_herring | Smoked herring fillet (AH) | Haringfilet, gerookt | ✅ allowed | file | L1422 (p.70) |
| smoked_mackerel | Smoked mackerel fillet, plain or peppered (AH) | Makreelfilet, gerookt; Makreelfilet, gerookt, peper | ✅ allowed | file | L1423–L1424 (p.70) |
| mussels_cooked | Cooked mussels (AH) | Mosselen, gekookte | ✅ allowed | file | L1425 (p.70) |
| pangasius_strips | Pangasius stir-fry strips, salt & pepper (AH) | Pangasiusreepjes, roerbak, zout & peper | ✅ allowed | file | L1426 (p.70) |
| crayfish_tails | Crayfish tails, cooked and peeled (AH) | Rivierkreeftjes, gekookt en gepeld | ✅ allowed | file | L1427 (p.70) |
| smoked_salmon | Smoked salmon, unseasoned (any brand) | Zalm, gerookt, ongekruid | ✅ allowed | file | L1428 (p.70) |
| gravad_lax | Gravad lax with dill (AH) | Zalm, gravad lachs met dille | ✅ allowed | file | L1429 (p.70) |
| hot_smoked_salmon | Hot-smoked salmon fillet or flakes (AH) | Zalmfilet, peper, warmgerookt; Zalmflakes, warmgerookt | ✅ allowed | file | L1430–L1431 (p.70) |
| seafood_mix | Seafood mix (AH) | Zeevruchten | ✅ allowed | file | L1432 (p.70) |
| anchovies | Anchovies in oil (any brand; Princes with capers) | Ansjovis met kappertjes, in zonnebloemolie; Ansjovis, in olijfolie/zonnebloemolie | ✅ allowed | file | L1433–L1434 (p.70) |
| snails | Snails, large (Delby's) | Escargots, groot | ✅ allowed | file | L1435 (p.70) |
| kippers | Kippers, smoked herring in sunflower oil (Princes) | Haringfilets, Kippers, gerookt, in zonnebloemolie | ✅ allowed | file | L1436 (p.70) |
| herring_tomato | Herring fillets in tomato sauce (John West, Statesman) | Haringfilets in tomatensaus | ✅ allowed | file | L1437–L1438 (p.70) |
| cod_liver | Cod liver in own oil (John West, Princes) | Kabeljauwlever, in eigen olie | ✅ allowed | file | L1439–L1440 (p.70) |
| canned_mackerel | Canned mackerel, in oil, water or tomato sauce (listed) | Makreel, in olie of water; Makreelfilet, in olie; Makreelfilets, in tomatensaus; Makreelsnack, in tomatensaus | ✅ allowed | file | L1441–L1444 (p.70) |
| pilchards | Pilchards in tomato sauce (Morjon) | Pilchards, in tomatensaus | ✅ allowed | file | L1445 (p.70) |
| sardines | Sardines, in oil, water, lemon olive oil, tomato sauce or with hot peppers (listed) | Sardines, in olie of water; Sardines, in olijfolie met citroen; Sardines, in tomatensaus; Sardines, met hete pepers | ✅ allowed | file | L1446–L1449 (p.70) |
| canned_tuna | Canned tuna, in oil or water (any brand; listed flavoured ones) | Tonijn, basilicum; Tonijn, in olie of water; Tonijn, in zonnebloemolie met citroenolie en groene peper; Tonno all'Olio di Oliva con peperoncino | ✅ allowed | file | L1450–L1453 (p.70, 71) |
| canned_salmon | Canned salmon, wild pink/red, or with lemon and thyme (listed) | Zalm, wilde roze/rode; Zalmstukjes, met citroen en tijm | ✅ allowed | file | L1454–L1455 (p.71) |
| anchovy_paste | Anchovy paste (Fish Tales) | Ansjovispasta | ✅ allowed | file | L1456 (p.71) |
| tuna_pate | Tuna pâté (Rio Mare) | Tonijnpaté | ✅ allowed | file | L1457 (p.71) |
| salmon_pate | Salmon pâté (Rio Mare) | Zalmpaté | ✅ allowed | file | L1458 (p.71) |
| chicken_breast | Chicken breast (fresh or frozen, unseasoned) | Kipfilet | ✅ allowed | file_rule | P73 (p.73) |
| chicken_thigh | Chicken thigh (fresh or frozen, unseasoned) | Kippendij | ✅ allowed | file_rule | P73 (p.73) |
| chicken_drumsticks | Chicken drumsticks or legs (unseasoned) | Kippenpoten / drumsticks | ✅ allowed | file_rule | P73 (p.73) |
| turkey_breast | Turkey breast (unseasoned) | Kalkoenfilet (vers) | ✅ allowed | file_rule | P73 (p.73) |
| beef_steak | Beef steak (unseasoned) | Biefstuk | ✅ allowed | file_rule | P73 (p.73) |
| beef_stewing | Stewing beef (unseasoned) | Runderstoofvlees | ✅ allowed | file_rule | P73 (p.73) |
| pork_chop | Pork chop (unseasoned) | Karbonade | ✅ allowed | file_rule | P73 (p.73) |
| pork_tenderloin | Pork tenderloin (unseasoned, incl. AH culinair) | Varkenshaas, culinair | ✅ allowed | file_rule | L1475–P73 (p.73) |
| pork_belly | Pork belly (unseasoned) | Buikspek | ✅ allowed | file_rule | P73 (p.73) |
| lamb_chops | Lamb chops or lamb leg (unseasoned) | Lamskotelet / lamsbout | ✅ allowed | file_rule | P73 (p.73) |
| duck_breast | Duck breast (unseasoned) | Eendenborst | ✅ allowed | file_rule | P73 (p.73) |
| veal_escalope | Veal escalope (unseasoned) | Kalfsoester | ✅ allowed | file_rule | P73 (p.73) |
| venison | Venison or other game (unseasoned) | Hertenvlees / wild | ✅ allowed | file_rule | P73 (p.73) |
| rabbit | Rabbit (unseasoned) | Konijn | ✅ allowed | file_rule | P73 (p.73) |
| bacon | Bacon and breakfast bacon (listed) | Bacon; Bacon, gerookt; Baconreepjes, gerookt; Bakbacon, dikke plak; … (7 lines) | ✅ allowed | file | L1459–L1517 (p.73, 74) |
| ham_cubes | Cooked ham cubes or strips (AH, Meester&Zn.) | Beenhamreepjes, gekookt; Hamblokjes; Hamblokjes, gekookt; Hamreepjes, gekookt | ✅ allowed | file | L1461–L1468 (p.73) |
| beef_burgers | Beef burgers (AH Excellent, The Frozen Butcher) | Angus burger; Black angus burger; Ultimate beef burger; Ultimate smokey beef burger | ✅ allowed | file | L1462–L1478 (p.73) |
| minced_beef | Minced beef, plain (AH lean/organic, Wahid) | Gehakt, rund; Gehakt, rund (mager/biologisch) | ✅ allowed | file | L1464–L1465 (p.73) |
| mixed_mince | Minced beef and pork, half-and-half, organic (AH) | Gehakt, half om half (biologisch) | ✅ allowed | file | L1463 (p.73) |
| chicken_kebab | Roasted chicken thigh kebab flakes (AH) | Kipdijflakes, gebraden, kebab | ✅ allowed | file | L1469 (p.73) |
| cooked_chicken_strips | Cooked chicken breast strips (AH) | Kipfiletreepjes, gekookt | ✅ allowed | file | L1470 (p.73) |
| tartaar | Tartaar: lean minced beef patties (AH) | Tartaar; Tartaar, biologisch | ✅ allowed | file | L1471–L1472 (p.73) |
| pork_fat_cubes | Pork fat bacon (vetspek), piece or cubes (AH) | Vetspek, stuk; Vetspekblokjes | ✅ allowed | file | L1476–L1477 (p.73) |
| gf_chicken_nuggets | Gluten-free chicken fingers or nuggets (Schär, Consenza) | Chicken Fingers; Chicken nuggets | ✅ allowed | file | L1479–L1480 (p.73) |
| corned_beef | Corned beef (Lancaster, Impala, AH) | Corned beef | ✅ allowed | file | L1481–L1505 (p.73, 74) |
| frankfurters | Frankfurters and hot dog sausages (listed) | Frankfurters; Frankworstjes; Hotdogs; Hotdogs, naturel; … (12 lines) | ✅ allowed | file | L1483–L1496 (p.73, 74) |
| canned_ham | Canned ham (Salland, Unox shoulder ham mix) | Ham; Schouderhammix | ✅ allowed | file | L1485–L1494 (p.73, 74) |
| ham_slices | Cooked ham slices (listed: achterham, beenham, yorkham, tostiham) | Achterham; Achterham, flinterdun; Achterham, slagers-; Beenham, gegrild; … (10 lines) | ✅ allowed | file | L1497–L1534 (p.74) |
| turkey_slices | Turkey breast slices (AH, Meester&Zn.) | Kalkoenfilet | ✅ allowed | file | L1507–L1508 (p.74) |
| chicken_slices | Chicken breast slices: roasted, smoked or with chives (AH) | Kipfilet, bieslook; Kipfilet, gebraden; Kipfilet, gerookt | ✅ allowed | file | L1509–L1511 (p.74) |
| mortadella | Mortadella (AH Excellent, Mortadella) | Mortadella, Italiaans gekookte worst; Mortadella, biologisch | ✅ allowed | file | L1512–L1513 (p.74) |
| cured_ham | Cured ham: prosciutto, Parma, serrano, rauwe ham (listed) | Prosciutto Crudo; Prosciutto di Parma; Rauwe ham; Rauwe ham, biologisch; … (6 lines) | ✅ allowed | file | L1519–L1529 (p.74) |
| pancetta | Pancetta (AH Excellent) | Pancetta | ✅ allowed | file | L1518 (p.74) |
| roast_beef | Roast beef slices, plain (AH) | Rosbief, naturel | ✅ allowed | file | L1525 (p.74) |
| smoked_beef | Smoked beef slices (Jumbo, AH) | Runderrookvlees; Runderrookvlees licht gezouten | ✅ allowed | file | L1526–L1527 (p.74) |
| spianata | 'Spinata Romana' (Aldi; probably a salami, not sure) | Spinata Romana | ⛔ not allowed | unclear | L1530 (p.74) |
| smoked_sausage | Smoked sausage (Unox rookworst) | Rookworst, Gelderse; Rookworst, extra mager; Rookworst, rund | ✅ allowed | file | L1542–L1544 (p.75) |
| dry_sausage | Dry sausage (Huls: boerenjongens, metworst, cervelaat, kosterworst, sticks; AH fuet) | Boerenjongens, kruidnagel; Boerenjongens, naturel; Boerenmetworst; Cervelaat, gesneden; … (8 lines) | ✅ allowed | file | L1535–L1545 (p.75) |
| lf_milk | Lactose-free milk, whole or semi-skimmed | (Half)volle melk, lactosevrij | ✅ allowed | file | L1546–L1549 (p.77) |
| lf_buttermilk | Lactose-free buttermilk (Arla) | Karnemelk, lactofree | ✅ allowed | file | L1547 (p.77) |
| oat_drink | Oat drinks (any listed) | Barista oat, organic; Haver barista edition; Haver, bio; Haver, calcium; … (15 lines) | ⛔ not allowed | small_amount_candidate | L1555–L1593 (p.77, 78) |
| coconut_drink | Coconut drinks (Alpro, AH, Dream, Rude Health, Provamel rice-coconut) | Coconut; Coconut drink, organic; Coconut, creamy; Coconut, no sugars; … (7 lines) | ⛔ not allowed | small_amount_candidate | L1553–L1604 (p.77, 78) |
| almond_drink | Almond drinks (listed) | Almandeldrink, ongezoet; Almond; Almond drink, organic; Almond drink, unsweeted; … (12 lines) | ✅ allowed | file | L1550–L1600 (p.77, 78) |
| rice_drink | Rice drinks (listed) | Black rice drink, natural; Brown rice drink, organic; Rice; Rice (bio organic); … (9 lines) | ✅ allowed | file | L1571–L1606 (p.77, 78) |
| soy_drink | Soy drinks (Alpro, Provamel, Lima) | Soya; Soya drink, calcium; Soya drink, naturel; Soya vanilla; … (8 lines) | ✅ allowed | file | L1559–L1616 (p.77, 78) |
| turmeric_latte | Turmeric latte drink (Rude Health) | Tumeric latte, organic | ✅ allowed | file | L1615 (p.78) |
| lf_yoghurt | Lactose-free yoghurt, plain or vanilla (Arla, MinusL) | Yoghurt, halfvol lactofree; Yoghurt, mild; Yoghurt, vanille lactofree | ✅ allowed | file | L1629–L1632 (p.79) |
| lf_greek_yoghurt | Lactose-free Greek yoghurt (MinusL) | Yoghurt, Griekse, naturel | ✅ allowed | file | L1630 (p.79) |
| lf_quark | Lactose-free low-fat quark (Arla) | Kwark, mager, lactofree | ✅ allowed | file | L1619 (p.78) |
| protein_quark | Lactose-free protein quark or yoghurt (Melkunie: plain fruit and vanilla flavours) | Breaker, high protein, bosbes banaan; Breaker, high protein, framboos granaatappel; Protein blueberry quark; Protein coconut quark; … (7 lines) | ✅ allowed | file | L1617–L1626 (p.78, 79) |
| lf_pudding | Lactose-free pudding, vanilla or salted caramel (MinusL, Melkunie) | Protein salted caramel pudding; Pudding, vanille | ✅ allowed | file | L1624–L1628 (p.79) |
| oat_yoghurt | Oat-based yoghurt alternatives (Alpro, AH) | Absolutely oat, nature; Yochurt, haver, ongezoet; Yochurt, haver, vanille | ⛔ not allowed | small_amount_candidate | L1634–L1669 (p.79, 80) |
| coconut_yoghurt | Coconut-based yoghurt alternatives (Alpro Absolutely coconut, AH kokos) | Absolutely coconut, nature; Yochurt, kokos, ongezoet | ⛔ not allowed | small_amount_candidate | L1633–L1668 (p.79, 80) |
| soy_yoghurt | Soy yoghurt alternatives, plain or flavoured (Alpro, Provamel) | Blauwe bosbes; Go on, blueberry; Go on, naturel; Go on, vanille; … (19 lines) | ✅ allowed | file | L1636–L1675 (p.79, 80) |
| plant_desserts | Plant-based and powder desserts (listed, no chocolate) | Cheesecake, Spaanse citroen; Cheesecake, aardbei rabarber; Creamy caramel dessert; Griesmeelpudding; … (14 lines) | ✅ allowed | file | L1637–L1666 (p.79, 80) |
| lf_creme_fraiche | Lactose-free crème fraîche (MinusL, Arla) | Crème fraîche (schmand); Crème fraîche lactofree | ✅ allowed | file | L1676–L1677 (p.80) |
| lf_coffee_creamer | Lactose-free coffee creamer cups (MinusL) | Koffiemelk(cups) | ✅ allowed | file | L1678 (p.80) |
| lf_cooking_cream | Lactose-free cooking cream (MinusL, Blue Band) | Kookroom (Sahne zum Kochen); Kookroom, lactosevrij | ✅ allowed | file | L1679–L1680 (p.80) |
| lf_whipping_cream | Lactose-free whipping cream, carton or spray (MinusL) | Slagroom (schlagsahne); Slagroom spuitbus (sprüh sahne) | ✅ allowed | file | L1681–L1682 (p.80) |
| soy_cooking_cream | Soy cooking cream (Alpro, Lima) | Cuisine soya; Cuisine soya, light; Soya cuisine | ✅ allowed | file | L1683–L1697 (p.80) |
| oat_cooking_cream | Oat cooking cream (Oatly, AH, Lima) | Haver cuisine (bio); Haver cuisine fraiche; Haver fraîche; Haver keuken; … (5 lines) | ⛔ not allowed | small_amount_candidate | L1685–L1692 (p.80) |
| coconut_milk | Coconut milk and coconut cooking cream (any; incl. condensed) | Kokos keuken; Kokosmelk (light/bio); Kokosmelk, gezoet en gecondenseerd | ⛔ not allowed | small_amount_candidate | L1689–L1691 (p.80) |
| rice_cooking_cream | Rice cooking cream and rice whip (Lima, Provamel, Dream, Soyatoo) | Rice cuisine; Rice cuisine (bio); Rice whip (rijst slagroom) | ✅ allowed | file | L1693–L1696 (p.80) |
| nut_seed_protein | Nut, seed and peanut protein powders (almond, hemp, pumpkin seed, PB2) | Amandel proteïne, biologisch; Hemp protein powder; Pindakaaspoeder; Pindakaaspoeder met premium chocolade; … (5 lines) | ⛔ not allowed | small_amount_candidate | L1698–L1702 (p.80) |
| rice_protein | Rice protein powder (Natural Treasures, Pulsin) | Pure rice protein; Rice protein powder | ✅ allowed | file | L1703–L1704 (p.80) |
| water | Water (tap) | Water (kraan) | ✅ allowed | prompt | — |
| eggs | Eggs | Eieren | ⛔ not allowed | not_in_file | — |
| plain_rice | Plain rice grains (white, brown, basmati, jasmine, risotto, sushi) | Rijst (korrels) | ⛔ not allowed | not_in_file | — |
| fresh_potatoes | Fresh potatoes (whole, unpackaged) | Aardappelen (vers, los) | ⛔ not allowed | not_in_file | — |
| fresh_carrots | Fresh carrots | Wortels (vers) | ⛔ not allowed | not_in_file | — |
| zucchini | Zucchini (courgette) | Courgette | ⛔ not allowed | not_in_file | — |
| cucumber | Cucumber, fresh | Komkommer | ⛔ not allowed | not_in_file | — |
| fresh_tomatoes | Fresh tomatoes (incl. cherry tomatoes) | Tomaten (vers) | ⛔ not allowed | not_in_file | — |
| lettuce | Lettuce and salad leaves | Sla | ⛔ not allowed | not_in_file | — |
| fresh_spinach | Fresh (baby) spinach | Spinazie (vers) | ⛔ not allowed | not_in_file | — |
| eggplant | Eggplant (aubergine) | Aubergine | ⛔ not allowed | not_in_file | — |
| bok_choy | Bok choy (pak choi) | Paksoi | ⛔ not allowed | not_in_file | — |
| bean_sprouts | Bean sprouts | Taugé | ⛔ not allowed | not_in_file | — |
| spring_onion_green | Spring onion, green part only | Lente-ui (alleen groen) | ⛔ not allowed | not_in_file | — |
| leek_green | Leek, green part only | Prei (alleen groen) | ⛔ not allowed | not_in_file | — |
| parsnip | Parsnip | Pastinaak | ⛔ not allowed | not_in_file | — |
| pumpkin | Pumpkin or squash | Pompoen | ⛔ not allowed | not_in_file | — |
| fennel_bulb | Fennel bulb | Venkel (knol) | ⛔ not allowed | not_in_file | — |
| radish | Radishes | Radijs | ⛔ not allowed | not_in_file | — |
| banana | Banana | Banaan | ⛔ not allowed | not_in_file | — |
| oranges | Oranges and mandarins, fresh | Sinaasappel / mandarijn (vers) | ⛔ not allowed | not_in_file | — |
| fresh_strawberries | Fresh strawberries | Aardbeien (vers) | ⛔ not allowed | not_in_file | — |
| blueberries | Blueberries | Blauwe bessen | ⛔ not allowed | not_in_file | — |
| raspberries | Raspberries, fresh | Frambozen (vers) | ⛔ not allowed | not_in_file | — |
| kiwi | Kiwi | Kiwi | ⛔ not allowed | not_in_file | — |
| grapes | Grapes | Druiven | ⛔ not allowed | not_in_file | — |
| lemon_fresh | Lemon, fresh (zest and juice) | Citroen (vers) | ⛔ not allowed | not_in_file | — |
| lime_fresh | Lime, fresh (zest and juice) | Limoen (vers) | ⛔ not allowed | not_in_file | — |
| cantaloupe | Cantaloupe melon | Meloen (cantaloupe) | ⛔ not allowed | not_in_file | — |
| regular_milk | Milk, regular (not lactose-free) | Melk (gewoon) | ⛔ not allowed | not_in_file | — |
| regular_yoghurt | Yoghurt, regular (not lactose-free) | Yoghurt (gewoon) | ⛔ not allowed | not_in_file | — |
| regular_cream | Cream, regular (not lactose-free) | Room (gewoon) | ⛔ not allowed | not_in_file | — |
| wine_vinegar | Wine vinegar or rice vinegar | Wijnazijn / rijstazijn | ⛔ not allowed | not_in_file | — |
| wheat_bread | Regular (wheat) bread, wraps and pasta | Tarwebrood / wraps / pasta (gewoon) | ⛔ not allowed | not_in_file | — |
