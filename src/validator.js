/*
 * FODMAP meal validator. Deterministic, no network, no AI.
 *
 * A meal is shown only if validateMeal() returns ok. The same check runs when a meal is generated,
 * when its steps are written, and every time a saved meal is opened (so list changes apply to old meals).
 *
 * Safety rules (never relaxed):
 *  1. Every ingredient id exists in the food list and is allowed (base list + the user's own approvals).
 *  2. Quantities are positive, use a known unit, and stay under the file's per-serving caps.
 *  3. Title, description, steps and tips may not name any food that is not allowed, nor any food that is
 *     not among the meal's own ingredients. Longest phrase wins, so a safe variant passes only under its
 *     own allowed name ("garlic-infused oil"), never because a shorter dangerous word is hidden in it.
 *  4. High-risk words (garlic, onion, wheat, ...) are rejected even inside other words ("garlicky").
 *  5. Steps refer to ingredients as [[id]]; the id must be one of the meal's ingredients.
 */
(function (root) {
  const RISK_SUBSTRINGS = ["garlic", "onion", "shallot", "scallion", "leek", "wheat", "honey", "agave", "inulin", "chicory",
    "sorbitol", "mannitol", "xylitol", "maltitol", "isomalt", "cashew", "pistachio", "knoflook", "sjalot"];
  const IRREGULAR = { leaves: "leaf", loaves: "loaf", halves: "half", knives: "knife" };

  function singular(w) {
    if (IRREGULAR[w]) return IRREGULAR[w];
    if (w.length <= 3) return w;
    if (w.endsWith("ies") && w.length > 5) return w.slice(0, -3) + "y";
    if (w.endsWith("oes") && w.length > 4) return w.slice(0, -2);
    if (w.endsWith("sses")) return w.slice(0, -2);
    if (/(ches|shes|xes)$/.test(w)) return w.slice(0, -2);
    if (w.endsWith("s") && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function tokens(text) {
    return String(text || "")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/['’`´]/g, "")
      .replace(/[^a-z0-9|]+/g, " ")
      .trim().split(/\s+/).filter(Boolean).map(singular);
  }
  const phraseKey = (text) => tokens(text).join(" ");

  /** Build the lookup index from the food list, the user's approvals and the catalogue. */
  function buildIndex(foodData, approvals, catalog) {
    approvals = approvals || {};
    const byId = new Map();
    const status = new Map();
    for (const f of foodData.foods) {
      byId.set(f.id, f);
      const approved = f.status !== "allowed" && approvals[f.id] === true;
      status.set(f.id, f.status === "allowed" || approved ? "allowed" : "not_allowed");
    }
    const vocab = new Map(); // phrase -> { ids:Set, blocked:boolean, neutral:boolean, label }
    const add = (phrase, id, label) => {
      const k = phraseKey(phrase);
      if (!k) return;
      let v = vocab.get(k);
      if (!v) { v = { ids: new Set(), blocked: false, neutral: false, label: label || phrase }; vocab.set(k, v); }
      if (id === "__block") v.blocked = true;
      else if (id === "__neutral") v.neutral = true;
      else v.ids.add(id);
    };
    for (const f of foodData.foods) {
      const phrases = new Set([f.short, ...(f.syn || [])]);
      phrases.add(f.name);
      phrases.add(f.name.split(" (")[0]);
      for (const p of phrases) add(p, f.id, p);
    }
    for (const w of foodData.blocklist || []) add(w, "__block", w);
    for (const p of (catalog && catalog.NEUTRAL_PHRASES) || []) add(p, "__neutral", p);
    for (const t of (catalog && catalog.TOOLS) || []) add(t.name.split(" (")[0], "__neutral", t.name);
    for (const v of vocab.values()) {
      if (v.neutral && (v.blocked || v.ids.size)) v.neutral = false; // a real food name always wins over "neutral"
      for (const id of v.ids) if (status.get(id) !== "allowed") v.blocked = true;
    }
    let maxLen = 1;
    for (const k of vocab.keys()) maxLen = Math.max(maxLen, k.split(" ").length);
    return { byId, status, vocab, maxLen, catalog, isAllowed: (id) => status.get(id) === "allowed" };
  }

  /**
   * Scan free text. mealIds: ids of the meal's ingredients. Returns a list of problems (empty = ok).
   * [[id]] placeholders are checked against mealIds and then removed before scanning.
   */
  function scanText(text, mealIds, index, where) {
    const problems = [];
    const ids = mealIds instanceof Set ? mealIds : new Set(mealIds);
    const raw = String(text || "");
    const cleaned = raw.replace(/\[\[\s*([a-z0-9_]+)\s*\]\]/gi, (m, id) => {
      if (!ids.has(id)) problems.push(`${where}: refers to [[${id}]] which is not one of this meal's ingredients`);
      return " | ";
    });
    if (/\[\[|\]\]/.test(cleaned)) problems.push(`${where}: has a broken [[...]] reference`);
    const plain = cleaned.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (/[^\x00-\x7f]/.test(plain) && /\p{L}/u.test(plain.replace(/[\x00-\x7f]/g, ""))) problems.push(`${where}: contains unusual letters`);
    // Words split by hyphens, dots or invisible characters ("gar-lic") are joined again for the high-risk check.
    const joined = plain.toLowerCase().replace(/-(heat)\b/g, " $1")
      .replace(/([a-z])[\-\u00ad\u200b-\u200d\u2060\u00b7._*]+(?=[a-z])/g, "$1");
    for (const r of RISK_SUBSTRINGS) {
      if (joined.includes(r) && !plain.toLowerCase().includes(r)) problems.push(`${where}: hides the high-risk word "${r}"`);
    }
    const t = tokens(cleaned);
    let i = 0;
    while (i < t.length) {
      let hit = null, len = 0;
      for (let L = Math.min(index.maxLen, t.length - i); L >= 1; L--) {
        const k = t.slice(i, i + L).join(" ");
        if (k.includes("|")) continue;
        const v = index.vocab.get(k);
        if (v) { hit = v; len = L; break; }
      }
      if (hit) {
        if (hit.blocked) problems.push(`${where}: names "${hit.label}", which is not allowed`);
        else if (!hit.neutral) {
          let ok = false;
          for (const id of hit.ids) if (ids.has(id) || id === "water") ok = true;
          if (!ok) problems.push(`${where}: names "${hit.label}", which is not one of this meal's ingredients`);
        }
        i += len;
        continue;
      }
      const tok = t[i];
      for (const r of RISK_SUBSTRINGS) if (tok.includes(r)) problems.push(`${where}: contains "${tok}" (high-risk word "${r}")`);
      i++;
    }
    return problems;
  }

  const isInt = (n, min, max) => Number.isFinite(n) && Math.round(n) === n && n >= min && n <= max;

  /** Times from steps or phases: [{a, p, k:'none'|'cook'|'oven'|'wait', d:[indices]}]. */
  function computeTimes(steps) {
    const errors = [];
    if (!Array.isArray(steps) || steps.length === 0 || steps.length > 30) return { errors: ["timing: needs 1 to 30 steps"] };
    const finish = [];
    let active = 0, oven = 0, wait = 0, longestWait = 0;
    steps.forEach((s, i) => {
      s = s && typeof s === "object" ? s : {};
      const a = Number(s.a), p = Number(s.p || 0), k = s.k || "none";
      if (!isInt(a, 0, 600)) errors.push(`timing: step ${i + 1} active minutes must be a whole number 0-600`);
      if (!isInt(p, 0, 2880)) errors.push(`timing: step ${i + 1} waiting minutes must be a whole number 0-2880`);
      if (!["none", "cook", "oven", "wait"].includes(k)) errors.push(`timing: step ${i + 1} has unknown kind "${k}"`);
      if (p > 0 && k === "none") errors.push(`timing: step ${i + 1} has hands-off minutes but no kind`);
      const deps = Array.isArray(s.d) ? s.d : (i > 0 ? [i - 1] : []);
      let start = 0;
      for (const d of deps) {
        if (!isInt(d, 0, i - 1)) { errors.push(`timing: step ${i + 1} depends on an invalid step`); continue; }
        start = Math.max(start, finish[d]);
      }
      finish[i] = start + (a || 0) + (p || 0);
      active += a || 0;
      if (k === "oven") oven += p || 0;
      if (k === "wait") { wait += p || 0; longestWait = Math.max(longestWait, p || 0); }
    });
    const critical = Math.max(0, ...finish);
    const total = Math.max(critical, active);
    if (total > 2880) errors.push("timing: total time over 48 hours");
    // A single hands-off wait of 6 hours or more (marinating, chilling, soaking, rising) needs a day-ahead start.
    return { errors, active, oven, wait, total, dayAhead: longestWait >= 360 };
  }

  const SUGAR_TBSP = { tsp: 1 / 3, tbsp: 1, g: 1 / 12.5, ml: 1 / 15, pcs: 1 / 3, pinch: 0, slice: 1 };

  /**
   * Full safety check of a meal. Does not look at the user's kitchen, dislikes or filters (see contextCheck).
   * Returns { ok, errors, meal } where meal has computed times and seasons.
   */
  function validateMeal(input, index, opts) {
    opts = opts || {};
    const errors = [];
    const cat = index.catalog || {};
    const m = input && typeof input === "object" ? input : {};
    const out = { ...m };
    if (typeof m.title !== "string" || !m.title.trim() || m.title.length > 90) errors.push("title: missing or too long");
    if (m.description != null && (typeof m.description !== "string" || m.description.length > 300)) errors.push("description: too long");
    if (!cat.MEAL_TYPES.includes(m.mealType)) errors.push("mealType: must be breakfast, lunch, dinner or snack");

    // 1-2. Ingredients
    const ings = Array.isArray(m.ingredients) ? m.ingredients : [];
    if (ings.length < 1 || ings.length > 25) errors.push("ingredients: needs 1 to 25 ingredients");
    const ids = new Set();
    let sugar = 0;
    for (const [n, ing] of ings.entries()) {
      const id = ing && ing.id;
      const f = index.byId.get(id);
      if (!f) { errors.push(`ingredient ${n + 1}: unknown id "${id}"`); continue; }
      if (!index.isAllowed(id)) { errors.push(`ingredient ${n + 1}: "${id}" is not allowed`); continue; }
      if (!f.meal) { errors.push(`ingredient ${n + 1}: "${id}" is not a meal ingredient`); continue; }
      if (ids.has(id)) errors.push(`ingredient ${n + 1}: "${id}" is listed twice`);
      ids.add(id);
      const qty = Number(ing.qty), unit = ing.unit;
      if (!cat.UNITS.includes(unit)) { errors.push(`ingredient ${n + 1}: unknown unit "${unit}"`); continue; }
      if (!(qty > 0) || qty > cat.UNIT_MAX[unit]) errors.push(`ingredient ${n + 1}: quantity ${ing.qty} ${unit} is not sensible per serving`);
      if (f.cap) {
        const same = unit === f.cap.unit || (["slice", "pcs"].includes(unit) && ["slice", "pcs"].includes(f.cap.unit));
        if (!same) errors.push(`ingredient ${n + 1}: "${id}" must be measured in ${f.cap.unit} (it has a cap)`);
        else if (qty > f.cap.qty) errors.push(`ingredient ${n + 1}: ${qty} ${unit} of "${id}" is over the cap of ${f.cap.qty} ${f.cap.unit} per serving`);
      }
      if (f.cat === "sugar") sugar += qty * (SUGAR_TBSP[unit] ?? 1);
    }
    ings.forEach((ing, n) => { if (ing && ing.note != null) errors.push(...scanText(ing.note, ids, index, `ingredient ${n + 1} note`)); });
    if (sugar > 2 + 1e-9) errors.push("ingredients: more than one portion of sugar per serving (max 2 tbsp of sugars and syrups)");

    // Tools
    const toolIds = new Set(cat.TOOLS.map((t) => t.id));
    const tools = Array.isArray(m.tools) ? m.tools : [];
    for (const t of tools) if (!toolIds.has(t)) errors.push(`tools: unknown tool "${t}"`);
    if (new Set(tools).size !== tools.length) errors.push("tools: listed twice");

    // Seasons: meal seasons ∩ every ingredient's seasons
    let seasons = Array.isArray(m.seasons) && m.seasons.length ? m.seasons.filter((s) => cat.SEASONS.includes(s)) : cat.SEASONS.slice();
    if (Array.isArray(m.seasons) && m.seasons.some((s) => !cat.SEASONS.includes(s))) errors.push("seasons: unknown season");
    for (const id of ids) {
      const f = index.byId.get(id);
      if (f.season) seasons = seasons.filter((s) => f.season.includes(s));
    }
    if (!seasons.length) errors.push("seasons: the ingredients are never in season together");
    out.seasons = seasons;

    // 3-5. Text
    errors.push(...scanText(m.title, ids, index, "title"));
    if (m.description) errors.push(...scanText(m.description, ids, index, "description"));
    const timing = Array.isArray(m.steps) && m.steps.length ? m.steps : m.phases;
    if (!timing) errors.push("timing: needs phases or steps");
    else {
      const t = computeTimes(timing);
      errors.push(...t.errors);
      out.times = { active: t.active, oven: t.oven, wait: t.wait, total: t.total, dayAhead: t.dayAhead };
      if (t.oven > 0 && !tools.includes("oven") && !tools.includes("airfryer")) errors.push("tools: uses oven time but no oven or airfryer");
    }
    if (Array.isArray(m.phases)) m.phases.forEach((p, i) => { if (p && p.label) errors.push(...scanText(p.label, ids, index, `phase ${i + 1}`)); });
    if (m.steps) {
      if (!Array.isArray(m.steps)) errors.push("steps: must be a list");
      else m.steps.forEach((s, i) => {
        if (typeof s.text !== "string" || !s.text.trim() || s.text.length > 600) errors.push(`step ${i + 1}: text missing or too long`);
        errors.push(...scanText(s.text, ids, index, `step ${i + 1}`));
      });
      // every ingredient should be used somewhere in the steps (not a safety rule, a quality rule)
      if (opts.requireAllUsed) {
        const used = new Set();
        m.steps.forEach((s) => String(s.text || "").replace(/\[\[\s*([a-z0-9_]+)\s*\]\]/gi, (x, id) => used.add(id)));
        for (const id of ids) if (!used.has(id) && id !== "salt" && id !== "black_pepper" && id !== "water") errors.push(`steps: ingredient "${id}" is never used`);
      }
    }
    if (m.tips) (Array.isArray(m.tips) ? m.tips : [m.tips]).forEach((tip, i) => errors.push(...scanText(tip, ids, index, `tip ${i + 1}`)));
    return { ok: errors.length === 0, errors, meal: out };
  }

  /**
   * Checks that depend on the user: kitchen tools, dislikes, filters. Returns a list of reasons the meal
   * does not fit (empty = fits). Each reason has a key so the app can explain "nothing to show".
   */
  function contextCheck(meal, ctx) {
    const reasons = [];
    const f = ctx.filters || {};
    const t = meal.times || {};
    if (ctx.tools) for (const tool of meal.tools || []) if (!ctx.tools.has(tool)) reasons.push({ key: "tool:" + tool, text: "needs a tool you don't have" });
    if (ctx.dislikes) for (const ing of meal.ingredients || []) if (ctx.dislikes.has(ing.id)) reasons.push({ key: "dislike:" + ing.id, text: "contains something you dislike" });
    if (f.totalMax != null && t.total > f.totalMax) reasons.push({ key: "filter:total", text: "total time" });
    if (f.activeMax != null && t.active > f.activeMax) reasons.push({ key: "filter:active", text: "active time" });
    if (f.ovenMax != null && t.oven > f.ovenMax) reasons.push({ key: "filter:oven", text: "oven time" });
    if (f.waitMax != null && t.wait > f.waitMax) reasons.push({ key: "filter:wait", text: "waiting time" });
    if (f.season && f.season !== "any" && !(meal.seasons || []).includes(f.season)) reasons.push({ key: "filter:season", text: "season" });
    if (f.stayHome) {
      for (const ing of meal.ingredients || []) {
        if (ing.id === "water") continue;
        if (!ctx.products || !ctx.products.has(ing.id)) { reasons.push({ key: "filter:home", text: "not everything is in your kitchen" }); break; }
      }
    }
    return reasons;
  }

  const api = { buildIndex, scanText, validateMeal, contextCheck, computeTimes, tokens, singular, RISK_SUBSTRINGS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.FodmapValidator = api;
})(typeof window !== "undefined" ? window : globalThis);
