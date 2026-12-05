// Tests for the prompts and for how Claude's answers are accepted or thrown away (src/ai.js).
const test = require("node:test");
const assert = require("node:assert/strict");
const foods = require("../data/foods.json");
const C = require("../src/catalog.js");
const V = require("../src/validator.js");
const AI = require("../src/ai.js");

const index = V.buildIndex(foods, {}, C);
const tools = new Set(["hob", "frying_pan", "saucepan"]);
const good = {
  title: "Crispy salmon fillet with baby potatoes", description: "Salmon fillet with baby potatoes and spinach.", mealType: "dinner",
  ingredients: [{ id: "salmon_fillet", qty: 150, unit: "g" }, { id: "baby_potatoes", qty: 200, unit: "g" }, { id: "spinach", qty: 100, unit: "g" }, { id: "olive_oil", qty: 1, unit: "tbsp" }],
  tools: ["hob", "frying_pan"], seasons: ["spring", "summer", "autumn", "winter"],
  phases: [{ a: 5, p: 0, k: "none", d: [] }, { a: 2, p: 15, k: "cook", d: [0] }, { a: 8, p: 0, k: "none", d: [0] }],
};
const ctx = { tools, dislikes: new Set(), filters: {}, products: new Set(["water"]) };
const accept = (list, extra) => AI.acceptMeals(list, { index, ctx, mealType: "dinner", ...extra });

test("the meal prompt lists only allowed meal foods, by id, and the user's tools and filters", () => {
  const p = AI.buildMealPrompt({ index, mealType: "dinner", n: 4, tools, dislikes: new Set(["tofu"]), products: new Set(), filters: { totalMax: 30, ovenMax: 0, season: "winter" }, avoid: ["Old dish"] });
  const ids = [...p.slice(p.lastIndexOf("FOOD LIST")).matchAll(/^([a-z0-9_]+): /gm)].map((m) => m[1]);
  assert.ok(ids.length > 300);
  for (const id of ids) { assert.ok(index.isAllowed(id), id + " is not allowed"); assert.ok(index.byId.get(id).meal, id); }
  assert.ok(!ids.includes("tofu"), "disliked foods are not offered");
  for (const bad of ["eggs", "almonds", "onion", "garlic", "chickpeas", "aviko_ras"]) assert.ok(!ids.includes(bad), bad);
  assert.match(p, /Total time at most 30 minutes/);
  assert.match(p, /No oven or airfryer time at all/);
  assert.match(p, /must suit winter/);
  assert.match(p, /- Old dish/);
  assert.match(p, /\nhob: Hob/);
  assert.ok(!/\noven: Oven/.test(p), "tools the kitchen does not have are not offered");
  assert.ok(Buffer.byteLength(p) < 60000, "prompt stays small");
});

test("'don't wanna leave the house' offers only what is in the kitchen (plus water)", () => {
  const p = AI.buildMealPrompt({ index, mealType: "lunch", tools, dislikes: new Set(), products: new Set(["gf_bread", "cheddar", "eggs"]), filters: { stayHome: true } });
  const ids = [...p.slice(p.lastIndexOf("FOOD LIST")).matchAll(/^([a-z0-9_]+): /gm)].map((m) => m[1]).sort();
  assert.deepEqual(ids, ["cheddar", "gf_bread", "water"]);
});

test("good meals are accepted; unsafe ones are thrown away unseen", () => {
  const r = accept([
    good,
    { ...good, title: "Garlic salmon fillet with baby potatoes" },
    { ...good, title: "Salmon fillet with baby potatoes", ingredients: [...good.ingredients, { id: "onion", qty: 50, unit: "g" }] },
    { ...good, title: "Salmon fillet with eggs", ingredients: [...good.ingredients, { id: "eggs", qty: 1, unit: "pcs" }] },
    { ...good, title: "Salmon fillet, baby potatoes and berries" },
    { ...good, title: "Salmon fillet with baby potatoes", description: "Serve with a slice of bread." },
    { ...good, title: "Salmon fillet with baby potatoes", ingredients: [{ id: "tofu", qty: 250, unit: "g" }] },
    "not a meal", null, 42,
  ]);
  assert.equal(r.meals.length, 1);
  assert.equal(r.meals[0].meal.title, good.title);
  assert.equal(r.safety, 9);
  assert.equal(r.meals[0].view.times.total, 22); // 5 prep, then 2 + 15 cooking; the 8 other minutes overlap
});

test("accepted meals never carry steps or tips from the card stage", () => {
  const r = accept([{ ...good, steps: [{ text: "x", a: 1 }], tips: ["y"] }]);
  assert.equal(r.meals.length, 1);
  assert.equal(r.meals[0].meal.steps, undefined);
  assert.equal(r.meals[0].meal.tips, undefined);
});

test("tools, dislikes, filters and meal type are checked in code", () => {
  let r = accept([{ ...good, tools: ["oven", "baking_tray"], phases: [{ a: 5, p: 20, k: "oven" }] }]);
  assert.equal(r.meals.length, 0);
  assert.ok(r.context["tool:oven"]);
  r = AI.acceptMeals([good], { index, ctx: { ...ctx, dislikes: new Set(["spinach"]) }, mealType: "dinner" });
  assert.ok(r.context["dislike:spinach"]);
  r = AI.acceptMeals([good], { index, ctx: { ...ctx, filters: { totalMax: 20 } }, mealType: "dinner" });
  assert.ok(r.context["filter:total"]);
  r = AI.acceptMeals([good], { index, ctx: { ...ctx, filters: { stayHome: true } }, mealType: "dinner" });
  assert.ok(r.context["filter:home"]);
  r = AI.acceptMeals([good], { index, ctx: { ...ctx, filters: { stayHome: true } , products: new Set(["water", "salmon_fillet", "baby_potatoes", "spinach", "olive_oil"]) }, mealType: "dinner" });
  assert.equal(r.meals.length, 1, "with everything in the kitchen it fits");
  r = accept([{ ...good, mealType: "breakfast" }]);
  assert.equal(r.meals.length, 0);
  assert.equal(r.wrongType, 1);
});

test("trashed and already seen meals are not proposed again", () => {
  const seen = new Set(["t:" + AI.titleKey("CRISPY salmon fillets with baby potatoes!")]);
  const r = accept([good], { seenKeys: seen });
  assert.equal(r.meals.length, 0);
  assert.equal(r.duplicates, 1);
  const r2 = accept([good, { ...good, title: "Another name, same ingredients" }]);
  assert.equal(r2.meals.length, 1);
});

test("steps: [[id]] only, all ingredients used, no hidden foods", () => {
  const ok = { steps: [
    { text: "Boil the [[baby_potatoes]] for 15 minutes.", a: 2, p: 15, k: "cook", d: [] },
    { text: "Fry the [[salmon_fillet]] in the [[olive_oil]].", a: 8, p: 0, k: "none", d: [] },
    { text: "Wilt the [[spinach]] in the pan and serve.", a: 3, p: 0, k: "none", d: [0, 1] },
  ], tips: ["Pat the [[salmon_fillet]] dry first."] };
  const r = AI.acceptSteps(ok, good, index);
  assert.equal(r.ok, true, (r.errors || []).join("\n"));
  const bad = (patch, re) => { const x = JSON.parse(JSON.stringify(ok)); patch(x); const res = AI.acceptSteps(x, good, index); assert.equal(res.ok, false); if (re) assert.match(res.errors.join("\n"), re); };
  bad((x) => { x.steps[1].text = "Fry the [[salmon_fillet]] with a crushed g-a-r-l-i-c clove."; }, /garlic/);
  bad((x) => { x.steps[2].text = "Wilt the [[spinach]] and add some cream."; }, /cream/);
  bad((x) => { x.steps[2].text = "Serve with [[eggs]]."; }, /not one of this meal's ingredients/);
  bad((x) => { x.steps.pop(); }, /never used/);
  bad((x) => { x.tips = ["Lovely with a glass of wine."]; }, /wine/);
  bad((x) => { x.steps[0].text = "Boil the [[baby_potatoes]] in stock."; }, /stock/);
  bad((x) => { x.steps[0].k = "oven"; x.steps[0].p = 20; }, /oven/);
  assert.equal(AI.acceptSteps("nonsense", good, index).ok, false);
});

test("drawings: only plain shapes, shown through <img> only", () => {
  const plain = '<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="#fc0"/><circle cx="200" cy="150" r="60" fill="#fff"/></svg>';
  const r = AI.checkSvg("Here you go:\n" + plain + "\nEnjoy");
  assert.equal(r.ok, true);
  assert.match(r.svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  for (const bad of [
    plain.replace("</svg>", '<text x="10" y="20">garlic</text></svg>'),
    plain.replace("</svg>", "<script>alert(1)</script></svg>"),
    plain.replace("<rect", '<rect onload="x()"'),
    plain.replace("</svg>", '<image href="https://example.com/x.png"/></svg>'),
    plain.replace("</svg>", '<use href="https://example.com/a.svg#x"/></svg>'),
    plain.replace('fill="#fc0"', 'fill="url(https://example.com/p)"'),
    plain.replace("</svg>", "<foreignObject></foreignObject></svg>"),
    plain.replace("</svg>", "<style>rect{fill:red}</style></svg>"),
    "no svg here",
  ]) assert.equal(AI.checkSvg(bad).ok, false, bad);
  assert.equal(AI.checkSvg(plain.replace("</svg>", '<defs><linearGradient id="g"/></defs><use href="#g"/></svg>')).ok, true);
});
