/*
 * Prompts for Claude (via the artifact's `sample` capability) and the deterministic handling of its answers.
 * Claude has no memory, so every prompt carries the rules, the allowed foods (by id), the tools and the filters.
 * Nothing Claude writes is trusted: every meal goes through FodmapValidator.validateMeal before it is shown.
 */
(function (root) {
  const isNode = typeof module !== "undefined" && module.exports;
  const V = isNode ? require("./validator.js") : root.FodmapValidator;
  const C = isNode ? require("./catalog.js") : root.FodmapCatalog;

  const CAT_LABEL = {
    potato: "Potatoes", fries: "Potatoes", pasta: "Pasta and noodles", noodle: "Pasta and noodles", flour: "Flour and starch", grain: "Grains",
    baking: "Baking", stock: "Stock", bread: "Bread", cracker: "Crackers and crispbread", cereal: "Breakfast cereal", spread: "Spreads and sandwich fillings",
    snack: "Snacks", fruit: "Fruit (canned)", veg: "Vegetables (canned or frozen)", pickle: "Pickles", icecream: "Ice", cheese: "Cheese",
    cookie: "Biscuits", herb: "Herbs", spice: "Spices and seasoning", sauce: "Sauces and condiments", fat: "Butter and fat", oil: "Oil",
    sugar: "Sugar and syrup", tofu: "Tofu, tempeh and meat-free", fish: "Fish and seafood", meat: "Meat", milk: "Milk and plant drinks",
    yoghurt: "Yoghurt and quark", dessert: "Desserts", cream: "Cream", water: "Water",
  };
  const BANNED_WORDS = V.RISK_SUBSTRINGS.filter((w) => /^[a-z]+$/.test(w) && !["knoflook", "sjalot"].includes(w));

  /** Foods Claude may use right now: allowed (or approved), meal foods, not disliked; with stayHome only what is in the kitchen. */
  function usableFoods(index, opts) {
    const out = [];
    for (const f of index.byId.values()) {
      if (!f.meal || !index.isAllowed(f.id)) continue;
      if (opts.dislikes && opts.dislikes.has(f.id)) continue;
      if (opts.stayHome && f.id !== "water" && !(opts.products && opts.products.has(f.id))) continue;
      out.push(f);
    }
    return out;
  }

  function foodListText(foods) {
    const groups = new Map();
    for (const f of foods) {
      const g = CAT_LABEL[f.cat] || "Other";
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(f);
    }
    const lines = [];
    for (const [g, list] of groups) {
      lines.push(`# ${g}`);
      for (const f of list) lines.push(`${f.id}: ${f.short} | ${f.unit}${f.cap ? ` | max ${f.cap.qty} ${f.cap.unit} per serving` : ""}`);
    }
    return lines.join("\n");
  }

  function filtersText(filters) {
    const f = filters || {};
    const out = [];
    if (f.totalMax != null) out.push(`- Total time at most ${f.totalMax} minutes (phases that overlap count once).`);
    if (f.activeMax != null) out.push(`- Active (hands-on) time at most ${f.activeMax} minutes.`);
    if (f.ovenMax != null) out.push(f.ovenMax === 0 ? "- No oven or airfryer time at all." : `- Oven or airfryer time at most ${f.ovenMax} minutes.`);
    if (f.waitMax != null) out.push(f.waitMax === 0 ? "- No waiting time (no marinating, chilling, soaking or rising)." : `- Waiting time (marinating, chilling, soaking, rising) at most ${f.waitMax} minutes.`);
    if (f.season && f.season !== "any") out.push(`- The dish must suit ${f.season} and list "${f.season}" in seasons.`);
    if (f.stayHome) out.push("- Use only the foods in the list below: they are what is in the kitchen right now.");
    return out.length ? "THE MEALS MUST ALSO FIT THESE FILTERS:\n" + out.join("\n") : "";
  }

  function toolListText(toolIds) {
    const tools = C.TOOLS.filter((t) => toolIds.has(t.id));
    if (!tools.length) return "(none: the meal must need no tools at all)";
    return tools.map((t) => `${t.id}: ${t.name}`).join("\n");
  }

  /**
   * The meal-generation prompt. opts: {index, mealType, n, tools:Set, dislikes:Set, products:Set, filters, avoid:[titles]}
   */
  function buildMealPrompt(opts) {
    const foods = usableFoods(opts.index, { dislikes: opts.dislikes, stayHome: opts.filters && opts.filters.stayHome, products: opts.products });
    const n = opts.n || 4;
    const avoid = (opts.avoid || []).slice(0, 60);
    const example = {
      title: "Crispy salmon fillet with baby potatoes",
      description: "Pan-fried salmon fillet with buttery baby potatoes and spinach.",
      mealType: opts.mealType,
      ingredients: [{ id: "salmon_fillet", qty: 150, unit: "g" }, { id: "baby_potatoes", qty: 200, unit: "g" }],
      tools: ["hob", "frying_pan"],
      seasons: ["spring", "summer", "autumn", "winter"],
      phases: [{ a: 5, p: 0, k: "none", d: [] }, { a: 2, p: 15, k: "cook", d: [0] }, { a: 8, p: 0, k: "none", d: [0] }],
    };
    return [
      `You invent meal ideas for one person on a strict low-FODMAP diet in the Netherlands.`,
      `Create ${n} different ${opts.mealType} ideas. Reply with only a JSON array of ${n} objects, no other text.`,
      ``,
      `HARD RULES. A program checks every rule and throws away any meal that breaks one:`,
      `1. Ingredients: use ONLY ids from the FOOD LIST below, spelled exactly. Nothing else exists in this kitchen: no fresh vegetables or fruit, eggs, plain rice, regular milk, bread or pasta unless the list has it.`,
      `2. "qty" is for ONE serving, in the unit shown for that food (g, ml, pcs, slice, tsp, tbsp or pinch). Never go over a "max". Sugars and syrups together: at most 2 tbsp per serving.`,
      `3. Title (max 70 characters) and description (one sentence, max 160 characters): name foods only with the exact short names from the list, and only foods that are ingredients of that meal. Never name any other food, not even as a serving suggestion or a comparison. Do not use vague food groups such as "vegetables", "fruit", "berries" or "greens". Write the full short name: "lemon juice", "canned tomatoes", "baby potatoes", "gluten-free pasta", never just "lemon", "tomato", "potato", "pasta", "rice", "cream" or "milk" (those bare words are rejected). Dish words such as bowl, salad, stew, soup, bake, curry, skillet or traybake are fine.`,
      `4. Never write these words or words containing them: ${BANNED_WORDS.join(", ")}. Not even "free from ...". The only exceptions are the exact names "garlic-infused oil" and "pickled silverskin onions" when that id is an ingredient.`,
      `5. "tools": every tool the meal needs, using only ids from the TOOL LIST. A knife, cutting board, plates, cutlery, spoons and a fork are always there and are not tools.`,
      `6. "phases": the work in blocks, each {"a": active minutes, "p": hands-off minutes, "k": kind, "d": [indexes of earlier phases that must be finished first]}. Kinds: "none" (only active work), "cook" (simmering, boiling, frying unattended), "oven" (oven or airfryer), "wait" (marinating, chilling, soaking, rising). Blocks that can run at the same time must not depend on each other. Whole minutes.`,
      `7. "seasons": the Dutch seasons the dish suits (spring, summer, autumn, winter). Several or all four is fine.`,
      filtersText(opts.filters),
      ``,
      `Make the ideas varied, tasty and realistic for a home cook. Prefer dishes that are different from each other.`,
      avoid.length ? `Do not repeat these dishes:\n${avoid.map((t) => "- " + t).join("\n")}` : ``,
      ``,
      `JSON shape (one object per meal):`,
      JSON.stringify([example]),
      ``,
      `TOOL LIST (id: name):`,
      toolListText(opts.tools || new Set()),
      ``,
      `FOOD LIST (id: short name | unit | limit):`,
      foodListText(foods),
    ].filter((l) => l !== null).join("\n");
  }

  const num = (x) => (typeof x === "number" ? x : typeof x === "string" && x.trim() !== "" ? Number(x) : NaN);

  /** Copy only the fields the app uses, with light type coercion. Everything is validated afterwards. */
  function cleanMeal(m) {
    if (!m || typeof m !== "object" || Array.isArray(m)) return null;
    const o = {};
    o.title = typeof m.title === "string" ? m.title.trim() : m.title;
    o.description = typeof m.description === "string" ? m.description.trim() : null;
    if (o.description === "") o.description = null;
    o.mealType = m.mealType;
    o.ingredients = Array.isArray(m.ingredients) ? m.ingredients.map((i) => (i && typeof i === "object" ? { id: String(i.id ?? ""), qty: num(i.qty), unit: String(i.unit ?? "") } : i)) : m.ingredients;
    o.tools = Array.isArray(m.tools) ? m.tools.map((t) => String(t)) : [];
    if (Array.isArray(m.seasons)) o.seasons = m.seasons.map((s) => String(s).toLowerCase());
    const timing = (list) => list.map((p) => {
      if (!p || typeof p !== "object") return p;
      const q = { a: num(p.a), p: num(p.p ?? 0), k: p.k == null ? "none" : String(p.k) };
      if (Array.isArray(p.d)) q.d = p.d.map(num);
      if (typeof p.text === "string") q.text = p.text.trim();
      return q;
    });
    if (Array.isArray(m.phases)) o.phases = timing(m.phases);
    if (Array.isArray(m.steps)) o.steps = timing(m.steps);
    if (Array.isArray(m.tips)) o.tips = m.tips.filter((t) => typeof t === "string" && t.trim()).map((t) => t.trim()).slice(0, 3);
    return JSON.parse(JSON.stringify(o));
  }

  /** A key that identifies "the same meal" for trash memory and duplicates. */
  function titleKey(title) {
    return V.tokens(title).join(" ").replace(/[^a-z0-9 ]/g, "").slice(0, 80);
  }
  function ingredientKey(meal) {
    return (meal.ingredients || []).map((i) => i.id).sort().join("+");
  }

  /**
   * Turn Claude's raw answer into meals. Returns {meals, safety, context, duplicates} where safety counts meals
   * thrown away by the FODMAP check and context maps reason keys (tool:x, filter:y, dislike:z) to counts.
   */
  function acceptMeals(raw, opts) {
    const list = Array.isArray(raw) ? raw : raw && Array.isArray(raw.meals) ? raw.meals : [];
    const res = { meals: [], safety: 0, safetyErrors: [], context: {}, duplicates: 0, wrongType: 0 };
    const seen = new Set(opts.seenKeys || []);
    for (const item of list.slice(0, 12)) {
      const m = cleanMeal(item);
      if (!m) { res.safety++; continue; }
      delete m.steps; delete m.tips; // cards carry no steps: they are written later, only for hearted meals
      const r = V.validateMeal(m, opts.index);
      if (!r.ok) { res.safety++; res.safetyErrors.push(r.errors); continue; }
      if (opts.mealType && m.mealType !== opts.mealType) { res.wrongType++; continue; }
      const tk = "t:" + titleKey(m.title), ik = "i:" + ingredientKey(m);
      if (seen.has(tk) || seen.has(ik)) { res.duplicates++; continue; }
      const reasons = V.contextCheck(r.meal, opts.ctx || {});
      if (reasons.length) { for (const x of reasons) res.context[x.key] = (res.context[x.key] || 0) + 1; continue; }
      seen.add(tk); seen.add(ik);
      res.meals.push({ meal: m, view: r.meal, keys: [tk, ik] });
    }
    return res;
  }

  function fmtIngredient(f, ing) {
    return `- ${ing.id}: ${f ? f.short : ing.id}, ${ing.qty} ${ing.unit}`;
  }

  /** Prompt for the full steps of a hearted meal. */
  function buildStepsPrompt(meal, index) {
    const tools = C.TOOLS.filter((t) => (meal.tools || []).includes(t.id));
    return [
      `Write the cooking steps for this low-FODMAP recipe. Reply with only one JSON object, no other text.`,
      ``,
      `RECIPE: ${meal.title}`,
      meal.description ? `ABOUT: ${meal.description}` : ``,
      `INGREDIENTS (for 1 serving; id: name, amount):`,
      ...(meal.ingredients || []).map((i) => fmtIngredient(index.byId.get(i.id), i)),
      `TOOLS: ${tools.length ? tools.map((t) => `${t.id} (${t.name})`).join(", ") : "none (only a knife, board, plates and cutlery)"}`,
      `PLANNED WORK BLOCKS: ${JSON.stringify(meal.phases || [])}`,
      ``,
      `HARD RULES. A program checks every rule and throws the steps away if one is broken:`,
      `1. Refer to every ingredient ONLY as [[id]], for example "Fry the [[salmon_fillet]] skin side down." Never write a food name in words, not even for ingredients of this recipe. Use every ingredient at least once ([[salt]], [[black_pepper]] and [[water]] may be left out).`,
      `2. Never write these words or words containing them: ${BANNED_WORDS.join(", ")}. Never mention any food that is not in the list, not even as a serving suggestion. Do not use vague food groups such as "vegetables", "fruit" or "greens", and avoid the words "seasoning", "stock", "broth", "juice", "glaze" and "syrup" (they are rejected; the [[id]] is enough).`,
      `3. Use only the tools listed. Do not write ingredient amounts (the app shows them); times and oven temperatures in °C are fine.`,
      `4. Each step: {"text": "...", "a": active minutes, "p": hands-off minutes, "k": "none"|"cook"|"oven"|"wait", "d": [indexes of earlier steps that must be finished first]}. Steps that can happen at the same time must not depend on each other (for example make a sauce while something cooks). Anything that must rest, chill or marinate for hours is its own step with "k": "wait". Whole minutes.`,
      `5. 3 to 10 steps, each one or two clear, friendly sentences (max 300 characters).`,
      `6. "tips": 0 to 2 short tips, same rules.`,
      ``,
      `Shape: {"steps":[{"text":"Heat the [[garlic_oil]] in the frying pan.","a":2,"p":0,"k":"none","d":[]}],"tips":["..."]}`,
    ].join("\n");
  }

  /** Check Claude's steps: same safety rules as the meal, and every ingredient must be used. */
  function acceptSteps(raw, meal, index) {
    const obj = Array.isArray(raw) ? { steps: raw } : raw && typeof raw === "object" ? raw : {};
    const m = cleanMeal({ ...meal, steps: obj.steps, tips: obj.tips });
    if (!m || !Array.isArray(m.steps)) return { ok: false, errors: ["no steps"] };
    m.steps = m.steps.map((s) => ({ text: s && s.text, a: s && s.a, p: s && s.p, k: s && s.k, ...(s && Array.isArray(s.d) ? { d: s.d } : {}) }));
    const r = V.validateMeal(m, index, { requireAllUsed: true });
    if (!r.ok) return { ok: false, errors: r.errors };
    return { ok: true, steps: m.steps, tips: m.tips || [] };
  }

  function buildDrawPrompt(meal, index) {
    const names = (meal.ingredients || []).map((i) => (index.byId.get(i.id) || {}).short).filter(Boolean);
    return [
      `Draw a simple, cheerful, flat illustration of this dish, seen from slightly above, served on a plate on a table: "${meal.title}".`,
      `It contains: ${names.join(", ")}.`,
      `Reply with only one SVG element: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"> ... </svg>`,
      `Rules: no text, letters or numbers anywhere; no <text>, <style>, <script>, <image>, <foreignObject>, <a> or animation elements; no links or external references; only basic shapes and paths with colours set as attributes (fill, stroke, opacity); a warm background that fills the whole picture; at most 60 elements; under 9000 characters.`,
    ].join("\n");
  }

  /** Deterministic check of a drawing before it is stored. It is only ever shown through an <img> element. */
  function checkSvg(text) {
    const t = String(text || "");
    const start = t.indexOf("<svg"), end = t.lastIndexOf("</svg>");
    if (start < 0 || end < start) return { ok: false, why: "no svg element" };
    const svg = t.slice(start, end + 6);
    if (svg.length > 40000) return { ok: false, why: "too large" };
    if (/<\s*(text|tspan|textpath|style|script|image|foreignobject|a|iframe|animate\w*|set)\b/i.test(svg)) return { ok: false, why: "contains a forbidden element" };
    if (/\bon[a-z]+\s*=/i.test(svg)) return { ok: false, why: "contains an event handler" };
    const hrefs = svg.match(/href\s*=\s*["'][^"']*["']/gi) || [];
    if (hrefs.some((h) => !/href\s*=\s*["']#/i.test(h))) return { ok: false, why: "contains an external reference" };
    if (/url\(\s*["']?(?!#)/i.test(svg)) return { ok: false, why: "contains an external url()" };
    if (!/viewBox/i.test(svg)) return { ok: false, why: "no viewBox" };
    const withNs = /xmlns=/.test(svg) ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    return { ok: true, svg: withNs };
  }

  const api = { usableFoods, buildMealPrompt, acceptMeals, cleanMeal, titleKey, ingredientKey, buildStepsPrompt, acceptSteps, buildDrawPrompt, checkSvg, BANNED_WORDS };
  if (isNode) module.exports = api;
  else root.FodmapAI = api;
})(typeof window !== "undefined" ? window : globalThis);
