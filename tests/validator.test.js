// Run: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const foods = require("../data/foods.json");
const catalog = require("../src/catalog.js");
const V = require("../src/validator.js");

const index = V.buildIndex(foods, {}, catalog);

function meal(overrides) {
  return {
    title: "Pan-fried salmon fillet with baby potatoes",
    description: "Crispy salmon fillet, baby potatoes and spinach.",
    mealType: "dinner",
    ingredients: [
      { id: "salmon_fillet", qty: 150, unit: "g" },
      { id: "baby_potatoes", qty: 200, unit: "g" },
      { id: "spinach", qty: 100, unit: "g" },
      { id: "garlic_oil", qty: 1, unit: "tbsp" },
      { id: "salt", qty: 1, unit: "pinch" },
      { id: "black_pepper", qty: 1, unit: "pinch" },
    ],
    tools: ["hob", "frying_pan", "saucepan"],
    seasons: ["spring", "summer", "autumn", "winter"],
    phases: [{ a: 5, p: 0 }, { a: 5, p: 15, k: "cook", d: [0] }, { a: 10, p: 0, d: [0] }],
    ...overrides,
  };
}
const steps = [
  { text: "Boil the [[baby_potatoes]] in salted water for 15 minutes.", a: 2, p: 15, k: "cook", d: [] },
  { text: "Heat the [[garlic_oil]] in the frying pan and fry the [[salmon_fillet]] skin side down.", a: 8, p: 0, d: [] },
  { text: "Wilt the [[spinach]] in the pan, season with [[salt]] and [[black_pepper]].", a: 3, p: 0, d: [1] },
  { text: "Serve the [[salmon_fillet]] with the [[baby_potatoes]] and [[spinach]].", a: 1, p: 0, d: [0, 2] },
];

const ok = (m) => { const r = V.validateMeal(m, index); assert.equal(r.ok, true, r.errors.join("\n")); return r; };
const bad = (m, re) => { const r = V.validateMeal(m, index); assert.equal(r.ok, false, "expected rejection"); if (re) assert.match(r.errors.join("\n"), re); return r; };

test("food list covers every line of the file", () => {
  // data/source-lines.json is made from the PDF by tools/parse_pdf.py; it stays out of the public repository
  const fs = require("node:fs"), path = require("node:path");
  const file = path.join(__dirname, "..", "data", "source-lines.json");
  const seen = new Set();
  for (const f of foods.foods) for (const s of f.source) if (s.line.startsWith("L")) seen.add(s.line);
  if (fs.existsSync(file)) assert.equal(seen.size, require(file).records.length);
  else assert.equal(seen.size, foods.counts.source_lines, "every product line of the file has a food");
  for (const f of foods.foods) {
    assert.ok(f.id && f.name && f.nl && f.status && f.reason, f.id);
    assert.ok(["allowed", "not_allowed"].includes(f.status));
    if (["small_amount_file", "small_amount_candidate", "unclear", "not_in_file"].includes(f.reason)) assert.equal(f.status, "not_allowed", f.id);
  }
});

test("a good meal passes, with steps too", () => {
  const r = ok(meal());
  assert.equal(r.meal.times.total, 25); // 5 prep, then 5 active + 15 simmering; the 10 other minutes overlap
  assert.equal(r.meal.times.active, 20);
  ok(meal({ steps, tips: ["Pat the [[salmon_fillet]] dry for crispy skin."] }));
});

test("unknown and disallowed ingredient ids are rejected", () => {
  bad(meal({ ingredients: [...meal().ingredients, { id: "onion", qty: 50, unit: "g" }] }), /unknown id "onion"/);
  bad(meal({ ingredients: [...meal().ingredients, { id: "eggs", qty: 1, unit: "pcs" }] }), /"eggs" is not allowed/);
  bad(meal({ ingredients: [...meal().ingredients, { id: "almonds", qty: 1, unit: "tbsp" }] }), /not allowed/);
  bad(meal({ ingredients: [...meal().ingredients, { id: "chickpeas", qty: 40, unit: "g" }] }), /not allowed/);
  bad(meal({ ingredients: [...meal().ingredients, { id: "aviko_ras", qty: 100, unit: "g" }] }), /not allowed/);
  bad(meal({ ingredients: [...meal().ingredients, { id: "SALMON_FILLET", qty: 1, unit: "g" }] }), /unknown id/);
  bad(meal({ ingredients: [...meal().ingredients, { id: "__proto__", qty: 1, unit: "g" }] }), /unknown id/);
});

test("approving a food in the user's list makes it usable; removing the approval rejects it again", () => {
  const approved = V.buildIndex(foods, { eggs: true }, catalog);
  const m = meal({ title: "Salmon fillet with eggs and baby potatoes", ingredients: [...meal().ingredients, { id: "eggs", qty: 1, unit: "pcs" }] });
  assert.equal(V.validateMeal(m, approved).ok, true);
  assert.equal(V.validateMeal(m, index).ok, false);
});

test("quantities, units and per-serving caps", () => {
  bad(meal({ ingredients: [{ id: "tofu", qty: 200, unit: "g" }] }), /over the cap of 170/);
  bad(meal({ ingredients: [{ id: "tempeh", qty: 120, unit: "g" }] }), /over the cap of 100/);
  bad(meal({ ingredients: [{ id: "gf_bread", qty: 3, unit: "slice" }] }), /over the cap/);
  bad(meal({ ingredients: [{ id: "tofu", qty: 1, unit: "pcs" }] }), /must be measured in g/);
  bad(meal({ ingredients: [{ id: "salmon_fillet", qty: -5, unit: "g" }] }), /not sensible/);
  bad(meal({ ingredients: [{ id: "salmon_fillet", qty: 150, unit: "handful" }] }), /unknown unit/);
  bad(meal({ ingredients: [{ id: "sugar", qty: 2, unit: "tbsp" }, { id: "maple_syrup", qty: 1, unit: "tbsp" }] }), /portion of sugar/);
});

test("bare 'potatoes' is rejected because fresh potatoes are not in the file", () => {
  bad(meal({ steps: [...steps, { text: "Serve the fish with the potatoes.", a: 1, p: 0 }] }), /potato/);
});

test("titles that name a disallowed food are rejected, even with safe ingredients", () => {
  bad(meal({ title: "Garlic salmon with baby potatoes" }), /garlic/);
  bad(meal({ title: "Salmon with onion and baby potatoes" }), /onion/);
  bad(meal({ title: "Salmon with caramelised onions" }), /not allowed/);
  bad(meal({ title: "Salmon with shallots" }), /shallot/);
  bad(meal({ title: "Salmon on rice" }), /"rice", which is not allowed/);
  bad(meal({ title: "Salmon pasta" }), /"pasta", which is not allowed/);
  bad(meal({ title: "Salmon with cream sauce" }), /cream/);
  bad(meal({ title: "Salmon with honey glaze" }), /honey/);
  bad(meal({ title: "Salmon & chickpea bowl" }), /chickpea/);
  bad(meal({ title: "Salmon with almonds" }), /almond/);
  bad(meal({ title: "Salmon with avocado" }), /avocado/);
  bad(meal({ title: "Salmon with mushrooms" }), /mushroom/);
  bad(meal({ title: "Salmon with a fried egg" }), /egg/);
  bad(meal({ title: "Salmon with Knoflook" }), /knoflook/);
});

test("disallowed foods slipped in through synonyms, plurals, case, accents and punctuation", () => {
  bad(meal({ title: "SALMON WITH GARLIC" }), /garlic/);
  bad(meal({ title: "Salmon with spring-onions" }), /spring onion/);
  bad(meal({ title: "Salmon with scallions" }), /scallion/);
  bad(meal({ title: "Salmon with green onions" }), /onion/);
  bad(meal({ title: "Salmon with garbanzo beans" }), /garbanzo/);
  bad(meal({ title: "Salmon with Crème Fraîche" }), /creme fraiche/i);
  bad(meal({ title: "Salmon with spaghetti" }), /spaghetti/);
  bad(meal({ title: "Salmon with basmati" }), /basmati/);
  bad(meal({ title: "Salmon with pine nuts" }), /pine nut/);
  bad(meal({ title: "Salmon with pistachios" }), /pistachio/);
  bad(meal({ title: "Salmon with cashews" }), /cashew/);
  bad(meal({ title: "Salmon with peanut butter" }), /peanut butter/);
  bad(meal({ title: "Salmon with tahini" }), /tahini/);
  bad(meal({ title: "Salmon with coconut" }), /coconut/);
  bad(meal({ title: "Salmon with chocolate" }), /chocolate/);
  bad(meal({ title: "Salmon with an apple" }), /apple/);
});

test("high-risk words hidden inside other words are rejected", () => {
  bad(meal({ title: "Garlicky salmon" }), /garlicky/);
  bad(meal({ title: "Salmon with onionjam" }), /onion/);
  bad(meal({ title: "Wholewheat salmon wrap" }), /wheat/);
  bad(meal({ title: "Honeyed salmon" }), /honey/);
  bad(meal({ title: "Salmon, oniony and nice" }), /onion/);
});

test("a safe variant passes only under its own allowed name", () => {
  ok(meal({ title: "Salmon fillet in garlic-infused oil with baby potatoes" }));
  ok(meal({ title: "Salmon fillet in garlic infused oil" }));
  bad(meal({ title: "Salmon fillet in garlic oil and garlic" }), /"garlic", which is not allowed/);
  bad(meal({ title: "Salmon fillet with garlic-infused butter" }), /garlic/);
  const withPickles = { ingredients: [...meal().ingredients, { id: "pickled_onions", qty: 30, unit: "g" }] };
  ok(meal({ ...withPickles, title: "Salmon fillet with pickled silverskin onions" }));
  bad(meal({ ...withPickles, title: "Salmon fillet with onions" }), /onion/);
  // allowed stock passes as its own entry, plain "stock" does not
  const withStock = { ingredients: [...meal().ingredients, { id: "stock_chicken", qty: 1, unit: "pcs" }] };
  ok(meal({ ...withStock, steps: [...steps, { text: "Pour over a little [[stock_chicken]] (chicken stock).", a: 1, p: 0 }] }));
  bad(meal({ ...withStock, steps: [...steps, { text: "Pour over a little stock.", a: 1, p: 0 }] }), /stock/);
  bad(meal({ ...withStock, steps: [...steps, { text: "Add a vegetable broth.", a: 1, p: 0 }] }), /broth|vegetable stock/);
});

test("default-wheat and default-dairy words must be named as the safe product", () => {
  const withPasta = { description: null, ingredients: [{ id: "gf_pasta", qty: 90, unit: "g" }, { id: "parmesan", qty: 20, unit: "g" }, { id: "olive_oil", qty: 1, unit: "tbsp" }], phases: [{ a: 5, p: 10, k: "cook" }] };
  ok(meal({ ...withPasta, title: "Gluten-free pasta with parmesan" }));
  bad(meal({ ...withPasta, title: "Pasta with parmesan" }), /pasta/);
  bad(meal({ ...withPasta, title: "Spaghetti with parmesan" }), /spaghetti/);
  bad(meal({ ...withPasta, title: "Gluten-free pasta with parmesan", steps: [{ text: "Boil the noodles and dust with flour.", a: 5, p: 10, k: "cook" }] }), /noodle|flour/);
  const withMilk = { description: null, ingredients: [{ id: "lf_milk", qty: 200, unit: "ml" }, { id: "cornflakes", qty: 40, unit: "g" }], phases: [{ a: 2, p: 0 }], mealType: "breakfast", tools: [] };
  ok(meal({ ...withMilk, title: "Cornflakes with lactose-free milk" }));
  bad(meal({ ...withMilk, title: "Cornflakes with milk" }), /"milk", which is not allowed/);
});

test("text may only name foods that are among the meal's ingredients", () => {
  bad(meal({ title: "Salmon fillet with baby potatoes and cheddar" }), /cheddar.*not one of this meal's ingredients/);
  bad(meal({ steps: [...steps, { text: "Sprinkle with parmesan.", a: 1, p: 0 }] }), /parmesan/);
  bad(meal({ tips: ["Nice with a little feta."] }), /feta/);
  bad(meal({ description: "Great with a glass of soy drink." }), /soy drink/);
  // water is always present
  ok(meal({ steps: [...steps, { text: "Rinse the pan with water.", a: 1, p: 0 }] }));
});

test("steps refer to ingredients by id; foreign or broken references are rejected", () => {
  bad(meal({ steps: [...steps, { text: "Add [[onion]].", a: 1, p: 0 }] }), /\[\[onion\]\]/);
  bad(meal({ steps: [...steps, { text: "Add [[eggs]].", a: 1, p: 0 }] }), /\[\[eggs\]\]/);
  bad(meal({ steps: [...steps, { text: "Add [[cheddar]].", a: 1, p: 0 }] }), /\[\[cheddar\]\]/);
  bad(meal({ steps: [...steps, { text: "Add [[salmon_fillet] and more.", a: 1, p: 0 }] }), /broken/);
  bad(meal({ steps: [...steps, { text: "Add [[salmon_fillet]]garlic.", a: 1, p: 0 }] }), /garlic/);
  bad(meal({ steps: [...steps, { text: "Mix [[salt]] with gar-lic.", a: 1, p: 0 }] }), /garlic/);
  bad(meal({ steps: [...steps, { text: "Mix [[salt]] with on\u00adion.", a: 1, p: 0 }] }), /onion/);
  bad(meal({ steps: [...steps, { text: "Mix [[salt]] with g.a.r.l.i.c.", a: 1, p: 0 }] }), /garlic/);
  bad(meal({ title: "Salmon with g\u0430rlic" }), /unusual letters/); // Cyrillic a
  ok(meal({ steps: [...steps, { text: "Keep on a low-heat for 2 minutes.", a: 2, p: 0 }] }));
});

test("splitting a dangerous word across a placeholder does not hide it", () => {
  // "spring [[x]] onion" must still flag "onion"
  bad(meal({ steps: [...steps, { text: "Top with spring [[spinach]] onion.", a: 1, p: 0 }] }), /onion/);
});

test("ingredient notes are scanned as well", () => {
  bad(meal({ ingredients: [{ id: "salmon_fillet", qty: 150, unit: "g", note: "marinated in garlic" }, ...meal().ingredients.slice(1)] }), /garlic/);
});

test("tools must exist; oven time needs an oven", () => {
  bad(meal({ tools: ["hob", "laser"] }), /unknown tool/);
  bad(meal({ phases: [{ a: 5, p: 20, k: "oven" }] }), /no oven/);
  ok(meal({ tools: ["oven", "baking_tray"], phases: [{ a: 5, p: 20, k: "oven" }] }));
});

test("times: overlap is counted once, day-ahead label for long waits", () => {
  const t = V.computeTimes([{ a: 10, p: 0 }, { a: 5, p: 40, k: "oven", d: [0] }, { a: 15, p: 0, d: [0] }, { a: 2, p: 0, d: [1, 2] }]);
  assert.equal(t.active, 32);
  assert.equal(t.oven, 40);
  assert.equal(t.total, 57); // 10 + 5 + 40 + 2; the 15 active minutes overlap with the oven
  assert.equal(t.dayAhead, false);
  const t2 = V.computeTimes([{ a: 10, p: 480, k: "wait" }, { a: 20, p: 0 }]);
  assert.equal(t2.dayAhead, true);
  assert.equal(t2.wait, 480);
  assert.ok(V.computeTimes([{ a: 10, p: 0, d: [3] }]).errors.length > 0);
});

test("seasons are the overlap of the meal and its ingredients", () => {
  const r = ok(meal({ ingredients: [{ id: "venison", qty: 150, unit: "g" }, ...meal().ingredients.slice(1)], title: "Venison with baby potatoes", description: null }));
  assert.deepEqual(r.meal.seasons, ["autumn", "winter"]);
  bad(meal({ ingredients: [{ id: "venison", qty: 150, unit: "g" }], title: "Venison", seasons: ["summer"] }), /never in season/);
});

test("context: tools, dislikes and filters are checked in code", () => {
  const r = ok(meal());
  const m = r.meal;
  assert.equal(V.contextCheck(m, { tools: new Set(["hob", "frying_pan", "saucepan"]) }).length, 0);
  assert.equal(V.contextCheck(m, { tools: new Set(["hob"]) })[0].key, "tool:frying_pan");
  assert.equal(V.contextCheck(m, { dislikes: new Set(["spinach"]) })[0].key, "dislike:spinach");
  assert.equal(V.contextCheck(m, { filters: { totalMax: 15 } })[0].key, "filter:total");
  assert.equal(V.contextCheck(m, { filters: { activeMax: 10 } })[0].key, "filter:active");
  assert.equal(V.contextCheck(m, { filters: { season: "winter" } }).length, 0);
  assert.equal(V.contextCheck(m, { filters: { stayHome: true }, products: new Set(["salmon_fillet"]) })[0].key, "filter:home");
  const all = new Set(m.ingredients.map((i) => i.id));
  assert.equal(V.contextCheck(m, { filters: { stayHome: true }, products: all }).length, 0);
});

test("malformed input never passes", () => {
  for (const x of [null, undefined, 42, "meal", [], {}, { title: "x" }, { ...meal(), ingredients: "salmon" }, { ...meal(), phases: "fast" }]) {
    assert.equal(V.validateMeal(x, index).ok, false);
  }
});

test("every allowed meal food's own short name passes its own scan, and no allowed food name is blocked", () => {
  for (const f of foods.foods) {
    if (f.status !== "allowed") continue;
    const problems = V.scanText(f.short, [f.id], index, "t");
    assert.deepEqual(problems, [], `${f.id} short name "${f.short}" is rejected: ${problems.join("; ")}`);
  }
});

test("every not-allowed food's names are rejected", () => {
  for (const f of foods.foods) {
    if (f.status === "allowed") continue;
    for (const s of [f.short, ...f.syn]) {
      const problems = V.scanText(s, ["salt"], index, "t");
      assert.ok(problems.length > 0, `${f.id}: "${s}" was not rejected`);
    }
  }
});
