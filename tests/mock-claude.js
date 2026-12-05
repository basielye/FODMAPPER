/*
 * ===================================================================================
 *  MOCK of the claude.ai artifact runtime, FOR TESTS OUTSIDE CLAUDE.AI ONLY.
 *  It fakes `sample` (Claude), `db` (saved data), `assets` (uploads) and `user`.
 *  It is only included in dist-mock/ (built with `python3 tools/build_page.py --mock`),
 *  never in dist/, and the page shows a striped "MOCK MODE" banner while it is active.
 * ===================================================================================
 *
 * Controls for tests: window.__mock.mode = "normal" | "usage_limit" | "rate_limited" | "not_granted" | "bad_only"
 *                     window.__mock.calls  (list of {kind, prompt} sent to the fake Claude)
 * The fake db keeps its data in localStorage ("__mockdb") so a reload behaves like the real store.
 */
(function () {
  "use strict";
  const M = (window.__mock = { mode: "normal", calls: [], delay: 400, consentAsked: false });
  const wait = (ms, signal) => new Promise((res, rej) => {
    const t = setTimeout(res, ms);
    if (signal) signal.addEventListener("abort", () => { clearTimeout(t); rej({ code: "cancelled", message: "aborted" }); }, { once: true });
  });

  // ------------------------------------------------------------------ fake db
  const KEY = "__mockdb";
  const store = (() => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } })();
  const save = () => localStorage.setItem(KEY, JSON.stringify(store));
  const listeners = new Set();
  const segs = (p) => p.split("/").filter(Boolean);
  const meta = { fromCache: false, hasPendingWrites: false };
  const snapOf = (path) => {
    const id = segs(path).pop();
    const has = Object.prototype.hasOwnProperty.call(store, path);
    const body = has ? JSON.parse(JSON.stringify(store[path])) : undefined;
    return { id, exists: has, data: () => body, metadata: meta };
  };
  const inColl = (coll) => Object.keys(store).filter((p) => p.startsWith(coll + "/") && segs(p).length === segs(coll).length + 1).sort();
  function notify() { for (const l of listeners) l(); }
  function docRef(path) {
    if (segs(path).length % 2) throw new TypeError("doc path needs an even number of segments: " + path);
    return {
      id: segs(path).pop(), path,
      async get() { await wait(20); return snapOf(path); },
      async set(data) { await wait(30); store[path] = JSON.parse(JSON.stringify(data)); save(); notify(); },
      async update(data) { await wait(30); if (!store[path]) throw { code: "invalid_argument", message: "missing" }; Object.assign(store[path], data); save(); notify(); },
      async delete() { await wait(30); delete store[path]; save(); notify(); },
      onSnapshot(next) {
        let last;
        const fire = () => { const s = snapOf(path); const j = JSON.stringify([s.exists, s.data()]); if (j !== last) { last = j; next(s); } };
        listeners.add(fire); setTimeout(fire, 60);
        return () => listeners.delete(fire);
      },
      collection(sub) { return collRef(path + "/" + sub); },
    };
  }
  function collRef(path) {
    if (segs(path).length % 2 === 0) throw new TypeError("collection path needs an odd number of segments: " + path);
    const q = {
      path,
      doc(id) { return docRef(path + "/" + (id || Math.random().toString(36).slice(2))); },
      async add(data) { const r = q.doc(); await r.set(data); return r; },
      where() { return q; }, orderBy() { return q; }, limit() { return q; },
      async get() { await wait(20); const docs = inColl(path).map(snapOf); return { docs, size: docs.length, empty: !docs.length, docChanges: () => docs.map((d, i) => ({ type: "added", doc: d, oldIndex: -1, newIndex: i })), metadata: meta }; },
      onSnapshot(next) {
        let prev = new Map();
        const fire = () => {
          const now = new Map(inColl(path).map((p) => [p, JSON.stringify(store[p])]));
          const changes = [];
          for (const [p, j] of now) if (!prev.has(p)) changes.push({ type: "added", doc: snapOf(p) }); else if (prev.get(p) !== j) changes.push({ type: "modified", doc: snapOf(p) });
          for (const [p, j] of prev) if (!now.has(p)) changes.push({ type: "removed", doc: { id: segs(p).pop(), exists: true, data: () => JSON.parse(j), metadata: meta } });
          const first = prev.size === 0 && !fire.done;
          prev = now;
          if (!changes.length && !first) return;
          fire.done = true;
          const docs = [...now.keys()].map(snapOf);
          next({ docs, size: docs.length, empty: !docs.length, docChanges: () => changes, metadata: meta });
        };
        listeners.add(fire); setTimeout(fire, 80);
        return () => listeners.delete(fire);
      },
    };
    return q;
  }
  const db = Object.freeze({ doc: docRef, collection: collRef });

  // ------------------------------------------------------------------ fake user
  const user = Object.freeze({
    id: async () => "mock-user-1",
    me: async () => ({ id: "mock-user-1", name: "Mock user" }),
    isOwner: async () => true, canEdit: async () => true, can: async () => true,
  });

  // ------------------------------------------------------------------ fake assets (stored by tests/serve.js)
  const assets = Object.freeze({
    async upload(blob, opts) {
      const type = (opts && opts.type) || blob.type;
      const r = await fetch("/__mock_upload", { method: "POST", headers: { "content-type": type }, body: blob });
      if (!r.ok) throw { code: "upstream_error", message: "mock upload failed" };
      const { id } = await r.json();
      return { id, url: "/_blob/" + id, sizeBytes: blob.size, contentType: type };
    },
    async list() { return { assets: [], usage: { files: 0, bytes: 0, maxFiles: 1000, maxBytes: 1e9 } }; },
    async delete(id) { await fetch("/__mock_delete?id=" + encodeURIComponent(id), { method: "POST" }); return { deleted: true }; },
  });

  // ------------------------------------------------------------------ fake Claude
  function section(prompt, head) {
    const i = prompt.indexOf(head);
    if (i < 0) return [];
    const out = [];
    for (const line of prompt.slice(i + head.length).split("\n").slice(1)) {
      if (!line.trim()) break;
      out.push(line);
    }
    return out;
  }
  function parseFoods(prompt) {
    const foods = [];
    let cat = "";
    const i = prompt.indexOf("FOOD LIST");
    for (const line of prompt.slice(i).split("\n").slice(1)) {
      if (line.startsWith("# ")) { cat = line.slice(2); continue; }
      const m = line.match(/^([a-z0-9_]+): (.+?) \| (\w+)(?: \| max ([\d.]+) (\w+))?/);
      if (m) foods.push({ id: m[1], short: m[2], unit: m[3], max: m[4] ? Number(m[4]) : null, cat });
    }
    return foods;
  }
  const pick = (arr, r) => arr.length ? arr[Math.floor(r() * arr.length) % arr.length] : null;
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const QTY = { g: 120, ml: 150, pcs: 1, slice: 2, tsp: 1, tbsp: 1, pinch: 1 };
  const ing = (f, q) => ({ id: f.id, qty: Math.min(q || QTY[f.unit] || 1, f.max || Infinity), unit: f.unit });
  const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function fakeMeals(prompt) {
    const type = (prompt.match(/Create \d+ different (\w+) ideas/) || [])[1] || "dinner";
    const n = Number((prompt.match(/Create (\d+) different/) || [])[1] || 4);
    const tools = new Set(section(prompt, "TOOL LIST (id: name):").map((l) => l.split(":")[0]).filter((x) => /^[a-z_]+$/.test(x)));
    const foods = parseFoods(prompt);
    const avoid = new Set(section(prompt, "Do not repeat these dishes:").map((l) => l.replace(/^- /, "").toLowerCase()));
    const totalMax = Number((prompt.match(/Total time at most (\d+)/) || [])[1] || 999);
    const noOven = /No oven or airfryer time/.test(prompt);
    const by = (re) => foods.filter((f) => re.test(f.cat));
    const r = rng(M.calls.length * 7919 + prompt.length);
    const proteins = by(/^(Fish|Meat|Tofu|Cheese)/), starch = by(/^(Potatoes|Pasta|Grains|Bread|Crackers)/), veg = by(/^Vegetables/),
      oil = by(/^Oil/), herb = by(/^Herbs/), dairy = by(/^Yoghurt/), fruit = by(/^Fruit/), cereal = by(/^(Breakfast cereal|Crackers)/);
    const meals = [];
    for (let k = 0; k < n * 4 && meals.length < n; k++) {
      let parts, title;
      if (type === "breakfast" || type === "snack") {
        const a = pick(dairy.length ? dairy : proteins, r), b = pick(fruit.length ? fruit : cereal, r), c = pick(cereal, r);
        parts = [a, b, c].filter(Boolean);
        if (parts.length < 2) parts = foods.slice(0, 2);
        title = `${up(parts[0].short)} with ${parts.slice(1).map((x) => x.short).join(" and ")}`;
      } else {
        const a = pick(proteins, r), b = pick(starch, r), c = pick(veg, r), d = pick(oil, r), e = pick(herb, r);
        parts = [a, b, c, d, e].filter(Boolean);
        if (parts.length < 2) parts = foods.slice(0, 2);
        title = `${up(parts[0].short)} with ${parts[1].short}${c ? " and " + c.short : ""}`;
      }
      parts = [...new Map(parts.map((p) => [p.id, p])).values()];
      if (avoid.has(title.toLowerCase()) || meals.some((m) => m.title === title) || title.length > 80) continue;
      const hot = (type === "dinner" || type === "lunch") && (tools.has("hob") || tools.has("oven"));
      const useOven = hot && !noOven && tools.has("oven") && r() < 0.4;
      const mtools = hot ? (useOven ? ["oven"] : ["hob", ...(tools.has("frying_pan") ? ["frying_pan"] : [])]) : [];
      let phases = hot ? (useOven ? [{ a: 10, p: 0, k: "none", d: [] }, { a: 0, p: 25, k: "oven", d: [0] }] : [{ a: 5, p: 0, k: "none", d: [] }, { a: 5, p: 15, k: "cook", d: [0] }, { a: 5, p: 0, k: "none", d: [0] }])
        : [{ a: 5, p: 0, k: "none", d: [] }];
      if (totalMax < 35 && hot && useOven) continue;
      if (totalMax < 25) phases = [{ a: Math.min(10, totalMax), p: 0, k: "none", d: [] }];
      meals.push({ title, description: `A simple ${type} of ${parts.map((p) => p.short).join(", ")}.`, mealType: type,
        ingredients: parts.map((p, i) => ing(p, i === 0 ? 150 : undefined)), tools: mtools, seasons: ["spring", "summer", "autumn", "winter"], phases });
    }
    if (meals.length && M.mode !== "bad_only") {
      // one deliberately unsafe idea per batch, to show that the page throws it away
      const bad = JSON.parse(JSON.stringify(meals[0]));
      bad.title = "Garlic and onion " + bad.title.toLowerCase();
      meals.push(bad);
    }
    if (M.mode === "bad_only") return meals.map((m) => ({ ...m, ingredients: m.ingredients.concat({ id: "onion", qty: 50, unit: "g" }) }));
    return meals;
  }
  function fakeSteps(prompt) {
    const ids = section(prompt, "INGREDIENTS (for 1 serving; id: name, amount):").map((l) => (l.match(/^- ([a-z0-9_]+):/) || [])[1]).filter(Boolean);
    const main = ids[0], rest = ids.slice(1);
    const toolLine = (prompt.match(/^TOOLS: (.*)$/m) || [])[1] || "";
    const hot = /\b(hob|oven)\b/.test(toolLine);
    const steps = [{ text: `Get everything ready: ${ids.map((i) => `[[${i}]]`).join(", ")}.`, a: 5, p: 0, k: "none", d: [] }];
    if (hot) steps.push({ text: `Cook the [[${main}]] until done, turning once.`, a: 5, p: 15, k: /\boven\b/.test(toolLine) && !/\bhob\b/.test(toolLine) ? "oven" : "cook", d: [0] });
    steps.push({ text: `Serve the [[${main}]]${rest[0] ? ` with the [[${rest[0]}]]` : ""}.`, a: 2, p: 0, k: "none", d: [steps.length - 1] });
    return { steps, tips: ["Taste before serving and adjust to your liking."] };
  }
  const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f6e3c3"/><ellipse cx="200" cy="170" rx="140" ry="70" fill="#fff"/><ellipse cx="200" cy="165" rx="100" ry="45" fill="#f3efe6"/><circle cx="170" cy="160" r="28" fill="#e8907a"/><circle cx="230" cy="168" r="24" fill="#e3b46b"/><circle cx="205" cy="140" r="14" fill="#5f9a46"/></svg>';

  async function sample(input, opts) {
    opts = opts || {};
    const prompt = typeof input === "string" ? input : input.map((t) => t.content).join("\n\n");
    const kind = /You invent meal ideas/.test(prompt) ? "meals" : /Write the cooking steps/.test(prompt) ? "steps" : /Draw a simple/.test(prompt) ? "draw" : "other";
    M.calls.push({ kind, prompt });
    await wait(M.delay, opts.signal);
    if (M.mode === "not_granted") throw { code: "not_granted", message: "mock: declined" };
    if (M.mode === "usage_limit") throw { code: "rate_limited", reason: "usage_limit", message: "mock: usage limit reached" };
    if (M.mode === "rate_limited") throw { code: "rate_limited", message: "mock: too many requests" };
    const text = kind === "meals" ? JSON.stringify(fakeMeals(prompt)) : kind === "steps" ? JSON.stringify(fakeSteps(prompt)) : kind === "draw" ? SVG : "Mock answer.";
    if (opts.onText) opts.onText({ text, delta: text });
    return { text, truncated: false, modelTierApplied: opts.modelTier || "default" };
  }
  sample.json = async (input, opts) => JSON.parse((await sample(input, opts)).text);
  sample.limits = async () => ({ maxPromptBytes: 262144 });

  const caps = { sample, db, user, assets };
  window.claude = Object.freeze({ use: (name) => new Promise((r) => setTimeout(() => r(caps[name] || null), 50)) });
  console.warn("MOCK MODE: window.claude is a test double (tests/mock-claude.js).");
})();
