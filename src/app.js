/*
 * FODMAP Meals: the app. Plain DOM, no framework.
 * Safety: every meal shown has passed FodmapValidator (when generated, when its steps are written, and every time it is opened).
 * Data: everything that must last is in `db` under data/users/<id>/ (private) and pictures in `assets`. localStorage is not used.
 * AI: only `sample`, started by a clear user action; errors are shown, never retried in a loop.
 */
(function () {
  "use strict";
  const V = window.FodmapValidator, C = window.FodmapCatalog, ART = window.FodmapArt, AI = window.FodmapAI;
  const TYPES = C.MEAL_TYPES;
  const TYPE_LABEL = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack" };
  const SEASON_LABEL = { spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter" };
  const STORE_LABEL = { pantry: "Cupboard", fridge: "Fridge", freezer: "Freezer" };
  const POPUP_TEXT = "Foods that are FODMAP-safe only in small amounts are treated as not allowed. They won't appear in any meal.";
  const BATCH = 5; // meals per call to Claude ("a few at a time"; some may be thrown away by the check)
  const AHEAD = 2; // fetch more when fewer than this many cards are waiting

  const defaultFilters = () => ({ totalMax: null, activeMax: null, ovenMax: null, waitMax: null, season: "any", stayHome: false });
  const S = {
    foods: null, index: null, foodsError: null,
    cap: { ready: false, inClaude: !!(window.claude && typeof window.claude.use === "function"), user: null, db: null, sample: null, assets: null, uid: null },
    persist: false, syncNote: null,
    profile: { v: 1, approvals: {}, dislikes: [], trashed: [], filters: defaultFilters(), mealType: null },
    kitchen: { v: 1, tools: [], products: [], photos: {} },
    shopping: { v: 1, items: [] },
    meals: new Map(),
    loaded: { profile: false, kitchen: false, shopping: false, meals: false },
    queue: { breakfast: [], lunch: [], dinner: [], snack: [] },
    last: {},
    lastSwipe: null,
    ai: { ok: false, busy: false, ctl: null, paused: null, off: null, msg: null, autoAllowed: false },
    jobs: { list: [], running: null, ctl: null, state: new Map() },
    tab: "discover", listType: { heart: "all", fav: "all" },
    servings: new Map(), timers: [], dragging: false, openStore: null,
  };

  // ---------------------------------------------------------------- helpers
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "art") el.innerHTML = v; // only constant art from FodmapArt, never data
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
    return el;
  }
  /** Append children, skipping null/false (Element.append would print "null"). */
  function put(el, ...kids) { for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c); return el; }
  const art = (str) => { const t = document.createElement("template"); t.innerHTML = str.trim(); return t.content.firstChild; };
  const ui = (name) => art(ART.ui(name));
  const $ = (s, el) => (el || document).querySelector(s);
  const food = (id) => S.index && S.index.byId.get(id);
  const shortName = (id) => (food(id) || {}).short || id;
  const toolById = new Map(C.TOOLS.map((t) => [t.id, t]));
  const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const newId = () => "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function fmtMin(m) {
    m = Math.round(m || 0);
    if (m < 60) return `${m} min`;
    if (m < 1440) return `${Math.floor(m / 60)} h${m % 60 ? " " + (m % 60) : ""}`;
    const d = Math.floor(m / 1440), r = Math.round((m % 1440) / 60);
    return `${d} day${d > 1 ? "s" : ""}${r ? " " + r + " h" : ""}`;
  }
  function fraction(x) {
    const w = Math.floor(x + 1e-9), r = x - w;
    const opts = [[0, ""], [0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"], [1, ""]];
    let best = opts[0];
    for (const o of opts) if (Math.abs(r - o[0]) < Math.abs(r - best[0])) best = o;
    const whole = w + (best[0] === 1 ? 1 : 0);
    if (!whole && !best[1]) return x > 0 ? "¼" : "0";
    return (whole ? String(whole) : "") + best[1];
  }
  function fmtQty(q, unit) {
    if (unit === "g" || unit === "ml") {
      if (q >= 1000) return `${Math.round(q / 100) / 10} ${unit === "g" ? "kg" : "l"}`;
      const r = q < 10 ? Math.round(q * 2) / 2 : q < 100 ? Math.round(q) : Math.round(q / 5) * 5;
      return `${r} ${unit}`;
    }
    if (unit === "pinch") { const n = Math.max(1, Math.round(q)); return `${n} ${n > 1 ? "pinches" : "pinch"}`; }
    const f = fraction(q);
    if (unit === "pcs") return f;
    if (unit === "slice") return `${f} ${q > 1 ? "slices" : "slice"}`;
    return `${f} ${unit}`;
  }

  function toast(msg) {
    const old = $(".toast"); if (old) old.remove();
    const t = h("div", { class: "toast", role: "status" }, msg);
    document.body.append(t);
    setTimeout(() => t.remove(), 2600);
  }

  // ---------------------------------------------------------------- sheets and dialogs
  const sheets = [];
  function openSheet(opts) {
    const scrim = h("div", { class: "scrim" });
    const titleEl = h("h2", { id: "sh" + Date.now() });
    const sheet = h("div", { class: "sheet" + (opts.full ? " full" : "") + (opts.cls ? " " + opts.cls : ""), role: "dialog", "aria-modal": "true", "aria-labelledby": titleEl.id });
    const head = h("div", { class: "sh" }, titleEl, ...(opts.headExtra || []),
      h("button", { class: "iconbtn plain", "aria-label": opts.closeLabel || "Close", onclick: () => api.close() }, ui(opts.full ? "back" : "close")));
    if (opts.full) head.prepend(head.lastChild); // back arrow on the left for full-screen pages
    const top = h("div", { class: "sbtop" });
    const body = h("div", { class: "sb" });
    const foot = h("div", { class: "sf" });
    sheet.append(head, top, body, foot);
    scrim.append(sheet);
    scrim.addEventListener("click", (e) => { if (e.target === scrim && !opts.full) api.close(); });
    const api = {
      el: sheet, body, foot, top, titleEl,
      setTitle(t) { titleEl.textContent = t; },
      refresh() {
        const y = body.scrollTop;
        body.replaceChildren(); foot.replaceChildren();
        opts.build(api);
        foot.hidden = !foot.childNodes.length;
        body.scrollTop = y;
      },
      close() {
        const i = sheets.indexOf(api); if (i < 0) return;
        sheets.splice(i, 1);
        const finish = () => { scrim.remove(); if (opts.onClose) opts.onClose(); if (sheets.length && canFocus()) sheets[sheets.length - 1].el.focus?.(); };
        // a sheet that zoomed out of something (the fridge, the cupboard) shrinks back into it
        if (opts.from && motionOK()) { sheet.classList.remove("zoom"); sheet.classList.add("unzoom"); scrim.classList.add("out"); setTimeout(finish, 200); } else finish();
      },
      live: !!opts.live,
    };
    titleEl.textContent = opts.title || "";
    if (opts.buildTop) opts.buildTop(api); else top.remove();
    api.refresh();
    document.body.append(scrim);
    sheets.push(api);
    if (opts.from && motionOK()) {
      const r = sheet.getBoundingClientRect(), f = opts.from;
      sheet.style.transformOrigin = `${f.left + f.width / 2 - r.left}px ${f.top + f.height / 2 - r.top}px`;
      sheet.classList.add("zoom"); scrim.classList.add("fade");
    }
    sheet.tabIndex = -1; if (canFocus()) sheet.focus({ preventScroll: true });
    return api;
  }
  function refreshSheets() { for (const s of sheets) if (s.live) s.refresh(); }

  function ask(o) {
    return new Promise((resolve) => {
      const scrim = h("div", { class: "scrim center" });
      const done = (v) => { scrim.remove(); resolve(v); };
      const d = h("div", { class: "dialog", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "dlgt" },
        h("h2", { id: "dlgt" }, o.title),
        ...(Array.isArray(o.body) ? o.body : [o.body]).map((b) => (typeof b === "string" ? h("p", null, b) : b)),
        h("div", { class: "row" },
          o.cancel === false ? null : h("button", { class: "btn grow", onclick: () => done(false) }, o.cancel || "Cancel"),
          h("button", { class: "btn grow " + (o.danger ? "danger" : "primary"), onclick: () => done(true) }, o.ok || "OK")));
      scrim.append(d);
      document.body.append(scrim);
      if (canFocus()) d.querySelector(".btn.primary, .btn.danger").focus();
    });
  }
  // claude.ai only lets a page move focus right after a tap; the pop-up on open has none, so it is not focused then
  function canFocus() { const u = navigator.userActivation; return !u || u.isActive; }
  function motionOK() { return !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }

  // ---------------------------------------------------------------- data: db sync
  const writers = new Map();
  function docRef(kind, id) {
    const base = "data/users/" + S.cap.uid;
    if (kind === "meal") return S.cap.db.doc(base + "/profile").collection("meals").doc(id);
    return S.cap.db.doc(base + "/" + kind);
  }
  function localData(kind, id) {
    if (kind === "meal") { const m = S.meals.get(id); return m ? clone(m) : null; }
    return clone(S[kind]);
  }
  function writerFor(kind, id) {
    const key = kind + ":" + (id || "");
    let w = writers.get(key);
    if (!w) { w = { key, kind, id, busy: false, timer: null, again: false, last: null }; writers.set(key, w); }
    return w;
  }
  const pendingWrite = (kind, id) => { const w = writers.get(kind + ":" + (id || "")); return !!(w && (w.busy || w.timer)); };
  /** Save one document soon: coalesced, one write at a time per document, only when it changed. */
  function persist(kind, id) {
    if (!S.persist) return;
    if (kind !== "meal" && !S.loaded[kind]) return; // never overwrite data we have not seen yet
    const w = writerFor(kind, id);
    clearTimeout(w.timer);
    w.timer = setTimeout(() => { w.timer = null; flush(w); }, 250);
  }
  /** Write everything that is waiting right now (the app is being hidden or closed). */
  function flushAll() {
    for (const w of writers.values()) if (w.timer) { clearTimeout(w.timer); w.timer = null; flush(w); }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushAll(); });
  window.addEventListener("pagehide", flushAll);
  async function flush(w) {
    if (w.busy) { w.again = true; return; }
    w.busy = true;
    try {
      do {
        w.again = false;
        const data = localData(w.kind, w.id);
        const json = JSON.stringify(data);
        if (json === w.last) continue;
        const ref = docRef(w.kind, w.id);
        await withRetry(() => (data === null ? ref.delete() : ref.set(data)));
        w.last = json;
      } while (w.again);
    } catch (e) {
      reportDbError(e);
    } finally { w.busy = false; }
  }
  async function withRetry(fn) {
    try { return await fn(); } catch (e) {
      if (e && e.code === "unavailable") { await sleep(400 + Math.random() * 800); return fn(); }
      throw e;
    }
  }
  function reportDbError(e) {
    const c = e && e.code;
    if (c === "quota_exceeded") toast("Storage is full: remove some saved meals or photos.");
    else if (c === "revoked") { S.persist = false; S.syncNote = "The connection to your saved data was lost. Changes are not being saved."; render(); }
    else if (c === "invalid_argument") toast("This change could not be saved.");
    else toast("Saving failed. Your change may not be stored.");
  }

  function subscribeAll() {
    const timer = setTimeout(() => {
      if (!S.loaded.profile || !S.loaded.meals || !S.loaded.kitchen || !S.loaded.shopping) {
        S.syncNote = "Your saved data can't be reached yet. What you change now may not be saved.";
        render();
      }
    }, 10000);
    const done = () => { if (S.loaded.profile && S.loaded.meals && S.loaded.kitchen && S.loaded.shopping) { clearTimeout(timer); if (S.syncNote && S.syncNote.startsWith("Your saved data can't")) S.syncNote = null; } };
    const fail = (what) => (e) => { S.loaded[what] = true; S.syncNote = "Some saved data could not be loaded" + (e && e.code === "revoked" ? " (access was lost)." : "."); done(); render(); };
    for (const kind of ["profile", "kitchen", "shopping"]) {
      docRef(kind).onSnapshot((snap) => {
        if (snap.metadata.fromCache && !snap.exists && !S.loaded[kind]) return; // wait for the store's answer
        if (!pendingWrite(kind)) {
          if (snap.exists) S[kind] = normalize(kind, snap.data());
          writerFor(kind).last = snap.exists ? JSON.stringify(S[kind]) : null;
        }
        if (!snap.metadata.fromCache || snap.exists) S.loaded[kind] = true;
        done(); afterDataChange(kind);
      }, fail(kind));
    }
    S.cap.db.doc("data/users/" + S.cap.uid + "/profile").collection("meals").onSnapshot((qs) => {
      if (qs.metadata.fromCache && qs.empty && !S.loaded.meals) return;
      for (const ch of qs.docChanges()) {
        const id = ch.doc.id;
        if (pendingWrite("meal", id)) continue;
        if (ch.type === "removed") S.meals.delete(id);
        else { const d = clone(ch.doc.data() || {}); d.id = id; S.meals.set(id, d); writerFor("meal", id).last = JSON.stringify(d); }
      }
      if (!qs.metadata.fromCache || !qs.empty) S.loaded.meals = true;
      done(); afterDataChange("meals");
    }, fail("meals"));
  }
  function normalize(kind, d) {
    d = clone(d || {});
    if (kind === "profile") {
      d.approvals = d.approvals && typeof d.approvals === "object" ? d.approvals : {};
      d.dislikes = Array.isArray(d.dislikes) ? d.dislikes : [];
      d.trashed = Array.isArray(d.trashed) ? d.trashed : [];
      d.filters = { ...defaultFilters(), ...(d.filters || {}) };
      if (!TYPES.includes(d.mealType)) d.mealType = null;
    } else if (kind === "kitchen") {
      d.tools = Array.isArray(d.tools) ? d.tools : [];
      d.products = Array.isArray(d.products) ? d.products : [];
      d.photos = d.photos && typeof d.photos === "object" ? d.photos : {};
    } else if (kind === "shopping") {
      d.items = Array.isArray(d.items) ? d.items.filter((i) => i && typeof i.id === "string") : [];
    }
    d.v = 1;
    return d;
  }
  let lastApprovals = "{}";
  function afterDataChange(kind) {
    if (kind === "profile") {
      const a = JSON.stringify(S.profile.approvals || {});
      if (a !== lastApprovals && S.foods) { lastApprovals = a; S.index = V.buildIndex(S.foods, S.profile.approvals, C); }
    }
    recheckQueues();
    render();
    refreshSheets();
  }

  // ---------------------------------------------------------------- context, keys, queues
  function ctx() {
    return {
      tools: new Set(S.kitchen.tools),
      dislikes: new Set(S.profile.dislikes),
      filters: S.profile.filters,
      products: new Set([...S.kitchen.products, "water"]),
    };
  }
  function seenKeys() {
    const keys = new Set(S.profile.trashed);
    for (const m of S.meals.values()) if (m.meal) { keys.add("t:" + AI.titleKey(m.meal.title)); keys.add("i:" + AI.ingredientKey(m.meal)); }
    for (const t of TYPES) for (const q of S.queue[t]) q.keys.forEach((k) => keys.add(k));
    return keys;
  }
  function avoidTitles(type) {
    const out = [];
    for (const q of S.queue[type]) out.push(q.meal.title);
    const saved = [...S.meals.values()].filter((m) => m.mealType === type && m.meal).sort((a, b) => b.savedAt - a.savedAt);
    for (const m of saved.slice(0, 30)) out.push(m.meal.title);
    for (const k of S.profile.trashed.slice(-40)) if (k.startsWith("t:")) out.push(k.slice(2));
    return out;
  }
  function recheckQueues() {
    if (!S.index) return;
    const c = ctx();
    for (const t of TYPES) {
      S.queue[t] = S.queue[t].filter((item) => {
        const r = V.validateMeal(item.meal, S.index);
        if (!r.ok) return false;
        item.view = r.meal;
        return V.contextCheck(r.meal, c).length === 0;
      });
    }
  }
  /** Validate a saved meal now (list changes and approvals apply to old meals). */
  function checkSaved(doc) {
    const base = { ...doc.meal }; delete base.steps; delete base.tips;
    const r = V.validateMeal(base, S.index);
    if (!r.ok) return { ok: false, errors: r.errors };
    let steps = null, view = r.meal, stepsBad = false;
    if (Array.isArray(doc.meal.steps) && doc.meal.steps.length) {
      const r2 = V.validateMeal(doc.meal, S.index, { requireAllUsed: true });
      if (r2.ok) { steps = doc.meal.steps; view = r2.meal; } else stepsBad = true;
    }
    return { ok: true, view, steps, tips: steps ? doc.meal.tips || [] : [], stepsBad };
  }

  // ---------------------------------------------------------------- AI
  const OFF_CODES = ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"];
  function aiErrorText(e) {
    const c = e && e.code;
    if (c === "cancelled") return null;
    if (OFF_CODES.includes(c)) { S.ai.off = c; return "Claude isn't available here, so no new meals, steps or drawings can be made. Your saved meals and recipes still work."; }
    if (c === "rate_limited") {
      if (e.reason === "usage_limit") { S.ai.paused = "usage"; return "You've reached your Claude usage limit. New meals, steps and drawings wait until it resets. Everything you saved still works."; }
      S.ai.paused = "rate"; return "Claude has had too many requests just now. Wait a minute, then tap Try again.";
    }
    if (c === "session_expired") { S.ai.paused = "session"; return "Please sign in to Claude again, then tap Try again."; }
    if (c === "refused") return "Claude declined this request. Tap Try again or change your filters.";
    if (c === "invalid_json" || c === "empty_completion") return "Claude's answer could not be read. Tap Try again.";
    if (c === "prompt_too_large") return "The request was too large. Try again with fewer filters.";
    return "Claude could not be reached. Tap Try again.";
  }
  const aiReady = () => !!(S.cap.sample && !S.ai.off && S.index);
  const sampleOpts = (signal) => ({ signal, cache: false, modelTier: "default", fast: false });

  async function generate(type) {
    if (S.ai.busy || !aiReady()) return;
    S.ai.busy = true; S.ai.msg = null; S.ai.paused = null;
    const ctl = new AbortController(); S.ai.ctl = ctl;
    render();
    const c = ctx();
    const prompt = AI.buildMealPrompt({ index: S.index, mealType: type, n: BATCH, tools: c.tools, dislikes: c.dislikes, products: c.products, filters: S.profile.filters, avoid: avoidTitles(type) });
    try {
      const raw = await S.cap.sample.json(prompt, sampleOpts(ctl.signal));
      S.ai.ok = true;
      const res = AI.acceptMeals(raw, { index: S.index, ctx: ctx(), mealType: type, seenKeys: seenKeys() });
      S.queue[type].push(...res.meals);
      S.last[type] = { added: res.meals.length, safety: res.safety, context: res.context, duplicates: res.duplicates + res.wrongType };
      if (res.safetyErrors.length) console.info("Meals discarded by the FODMAP check:", res.safetyErrors);
    } catch (e) {
      S.ai.msg = aiErrorText(e);
      S.last[type] = null;
    } finally {
      S.ai.busy = false; S.ai.ctl = null; render();
    }
  }
  function userActed() { S.ai.autoAllowed = true; maybeTopUp(); }
  /** At most one automatic batch per user action, only after Claude has answered once in this visit. */
  function maybeTopUp() {
    const type = S.profile.mealType;
    if (!type || S.tab !== "discover" || !S.ai.autoAllowed || !S.ai.ok || S.ai.busy || S.ai.paused || !aiReady()) return;
    if (S.queue[type].length >= AHEAD) return;
    S.ai.autoAllowed = false;
    generate(type);
  }

  // Steps and drawings for hearted meals: one job at a time, each tried once.
  function queueDetails(id, front) {
    const j = S.jobs;
    j.list = j.list.filter((x) => x !== id);
    if (front) j.list.unshift(id); else j.list.push(id);
    runJobs();
  }
  async function runJobs() {
    const j = S.jobs;
    if (j.running) return;
    while (j.list.length && aiReady() && !S.ai.paused) {
      const id = j.list.shift();
      const doc = S.meals.get(id);
      if (!doc) continue;
      j.running = id;
      const chk = checkSaved(doc);
      if (chk.ok && !chk.steps && !(j.state.get(id + ":steps") || {}).error) await writeSteps(id);
      const d2 = S.meals.get(id);
      if (d2 && !S.ai.paused && !S.ai.off && !d2.drawing && !d2.drawingSvg && !(j.state.get(id + ":draw") || {}).error) await drawMeal(id);
      j.running = null;
    }
    j.running = null;
    render(); refreshSheets();
  }
  function setJob(id, what, st) { S.jobs.state.set(id + ":" + what, st); render(); refreshSheets(); }
  async function writeSteps(id) {
    const doc = S.meals.get(id);
    if (!doc || !aiReady()) return;
    const ctl = new AbortController(); S.jobs.ctl = ctl;
    setJob(id, "steps", { busy: true });
    try {
      const base = { ...doc.meal }; delete base.steps; delete base.tips;
      const raw = await S.cap.sample.json(AI.buildStepsPrompt(base, S.index), sampleOpts(ctl.signal));
      S.ai.ok = true;
      const res = AI.acceptSteps(raw, base, S.index);
      const cur = S.meals.get(id);
      if (!cur) return;
      if (res.ok) {
        cur.meal = { ...base, steps: res.steps, tips: res.tips };
        persist("meal", id);
        setJob(id, "steps", null);
      } else {
        console.info("Steps discarded by the FODMAP check:", res.errors);
        setJob(id, "steps", { error: "The steps Claude wrote did not pass the FODMAP check, so they were thrown away." });
      }
    } catch (e) {
      const t = aiErrorText(e);
      setJob(id, "steps", t ? { error: t } : null);
    } finally { S.jobs.ctl = null; }
  }
  async function drawMeal(id) {
    const doc = S.meals.get(id);
    if (!doc || !aiReady()) return;
    const ctl = new AbortController(); S.jobs.ctl = ctl;
    setJob(id, "draw", { busy: true });
    try {
      const { text } = await S.cap.sample(AI.buildDrawPrompt(doc.meal, S.index), sampleOpts(ctl.signal));
      S.ai.ok = true;
      const chk = AI.checkSvg(text);
      if (!chk.ok) { setJob(id, "draw", { error: "Claude's drawing could not be used (" + chk.why + ")." }); return; }
      const cur = S.meals.get(id);
      if (!cur) return;
      if (S.cap.assets) {
        const up = await uploadAsset(new Blob([chk.svg], { type: "image/svg+xml" }), "image/svg+xml");
        if (!up) { setJob(id, "draw", { error: "The drawing could not be stored." }); return; }
        const now = S.meals.get(id);
        if (!now) { S.cap.assets.delete(up.id).catch(() => {}); return; }
        now.drawing = up.id;
      } else {
        cur.drawingSvg = chk.svg; // no asset storage in this view: keep the (checked) SVG text, still shown only through <img>
      }
      persist("meal", id);
      setJob(id, "draw", null);
    } catch (e) {
      const t = aiErrorText(e);
      setJob(id, "draw", t ? { error: t } : null);
    } finally { S.jobs.ctl = null; }
  }

  // ---------------------------------------------------------------- assets
  async function uploadAsset(blob, type) {
    if (!S.cap.assets) return null;
    const go = () => S.cap.assets.upload(blob, type ? { type } : undefined);
    try { return await go(); } catch (e) {
      if (e && e.code === "store_unavailable") { await sleep(800); try { return await go(); } catch (e2) { e = e2; } }
      const c = e && e.code;
      toast(c === "too_large" ? "That picture is too large." : c === "unsupported_type" ? "That file type can't be used. Pick a JPEG or PNG photo." :
        c === "quota_or_state" ? "Picture storage is full. Remove some photos first." : c === "rate_limited" ? "Too many uploads. Try again in a minute." : "The picture could not be saved.");
      return null;
    }
  }
  const assetUrl = (id) => "/_blob/" + encodeURIComponent(id);
  const svgUrls = new Map();
  function imgFor(doc) {
    if (doc.photo) return assetUrl(doc.photo);
    if (doc.drawing) return assetUrl(doc.drawing);
    if (doc.drawingSvg) {
      if (!svgUrls.has(doc.id + doc.drawingSvg.length)) svgUrls.set(doc.id + doc.drawingSvg.length, URL.createObjectURL(new Blob([doc.drawingSvg], { type: "image/svg+xml" })));
      return svgUrls.get(doc.id + doc.drawingSvg.length);
    }
    return null;
  }
  function pickImage() {
    return new Promise((resolve) => {
      const inp = h("input", { type: "file", accept: "image/*", style: "position:fixed;left:-999px" });
      inp.addEventListener("change", () => { resolve(inp.files && inp.files[0] || null); inp.remove(); }, { once: true });
      document.body.append(inp);
      inp.click();
    });
  }
  async function shrinkPhoto(file) {
    try {
      const bmp = await createImageBitmap(file);
      const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const cv = h("canvas"); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
      const b = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.85));
      return b || file;
    } catch { return file; }
  }
  async function choosePhoto() {
    const f = await pickImage();
    if (!f) return null;
    toast("Saving your photo…");
    const blob = await shrinkPhoto(f);
    return uploadAsset(blob, blob.type && blob.type.startsWith("image/") ? blob.type : "image/jpeg");
  }
  function dropAsset(id) { if (id && S.cap.assets) S.cap.assets.delete(id).catch(() => {}); }

  // ---------------------------------------------------------------- shell
  const root = document.getElementById("app");
  const els = {};
  function shell() {
    els.title = h("h1");
    els.filterBtn = h("button", { class: "iconbtn", "aria-label": "Filters", onclick: openFilters }, ui("filter"));
    els.foodsBtn = h("button", { class: "btn small ghost", onclick: openFoods, "aria-label": "Foods list: what is allowed" }, ui("shield"), "Foods");
    els.top = h("header", { class: "topbar" }, els.title, els.filterBtn, els.foodsBtn);
    els.banners = h("div");
    els.main = h("main", { id: "main" });
    const tab = (id, label, icon, extra) => h("button", { "data-tab": id, onclick: () => go(id), ...extra }, ui(icon), label ? h("span", null, label) : null);
    els.tabs = h("nav", { class: "tabbar", "aria-label": "Sections" },
      tab("discover", "Discover", "discover"),
      tab("heart", null, "heart", { class: "heart", "aria-label": "Hearted meals" }),
      tab("fav", "Favourites", "star", { class: "fav" }),
      tab("kitchen", "Kitchen", "kitchen"),
      tab("shopping", "Shopping", "cart"));
    root.replaceChildren(els.top, els.banners, els.main, els.tabs);
  }
  function go(tab) {
    if (S.tab === tab) { window.scrollTo({ top: 0 }); return; }
    S.tab = tab; window.scrollTo({ top: 0 });
    render();
    if (tab === "discover") maybeTopUp();
  }

  let rq = 0;
  function render() {
    if (rq) return;
    rq = requestAnimationFrame(() => { rq = 0; if (S.dragging) { S.renderAfterDrag = true; return; } renderNow(); });
  }
  function renderNow() {
    for (const b of els.tabs.querySelectorAll("button")) b.setAttribute("aria-current", b.dataset.tab === S.tab ? "page" : "false");
    renderBanners();
    els.filterBtn.hidden = !["discover", "heart", "fav"].includes(S.tab);
    const n = activeFilterCount();
    els.filterBtn.setAttribute("aria-label", n ? `Filters (${n} on)` : "Filters");
    els.filterBtn.style.borderColor = n ? "var(--terra)" : "";
    const t = els.title; t.className = ""; t.replaceChildren();
    if (S.tab === "heart") { t.append(ui("heart")); t.setAttribute("aria-label", "Hearted meals"); }
    else if (S.tab === "fav") { t.className = "fav"; t.removeAttribute("aria-label"); t.append(ui("star"), h("span", { class: "tt" }, "Favourites")); }
    else { t.removeAttribute("aria-label"); t.append(h("span", { class: "tt" }, { discover: "Discover", kitchen: "My kitchen", shopping: "Shopping list" }[S.tab])); }
    const main = els.main;
    const keep = S.tab === "kitchen" ? [...main.querySelectorAll(".items")].map((x) => x.scrollLeft) : null;
    main.replaceChildren();
    if (!S.index) { put(main, loadingView()); return; }
    if (S.cap.uid && !(S.loaded.profile && S.loaded.meals) && !S.syncNote) { put(main, h("div", { class: "loading" }, art(ART.placeholder({ title: "", ingredients: [] }, new Map())), h("p", { class: "muted" }, "Fetching your saved meals…"))); return; }
    ({ discover: viewDiscover, heart: () => viewSaved("heart"), fav: () => viewSaved("fav"), kitchen: viewKitchen, shopping: viewShopping })[S.tab](main);
    if (keep) main.querySelectorAll(".items").forEach((x, i) => { x.scrollLeft = keep[i] || 0; });
  }
  function loadingView() {
    if (S.foodsError) return h("div", { class: "loading" }, h("p", null, "The food list could not be loaded."), h("button", { class: "btn primary", onclick: loadFoods }, "Try again"));
    return h("div", { class: "loading" }, h("p", { class: "muted" }, "Setting the table…"));
  }
  function renderBanners() {
    const out = [];
    if (!S.cap.inClaude) out.push(h("div", { class: "note warn banner" }, "Open this page in Claude (signed in) to get meal ideas and to save anything. Right now nothing is saved."));
    else if (S.cap.ready && !S.persist) out.push(h("div", { class: "note warn banner" }, "Your data can't be saved in this view (are you signed in to Claude?). Meals you heart will be lost when you close the app."));
    if (S.syncNote) out.push(h("div", { class: "note warn banner" }, S.syncNote));
    if (S.ai.paused === "usage" && S.tab !== "discover") out.push(h("div", { class: "note warn banner" }, "Claude usage limit reached: new meals, steps and drawings wait until it resets. Your saved meals still work."));
    const running = S.timers.filter((t) => !t.dismissed);
    if (running.length && !sheets.some((s) => s.cooking)) {
      out.push(h("div", { class: "banner" }, ...running.map((t) => timerRow(t))));
    }
    els.banners.replaceChildren(...out);
  }

  // ---------------------------------------------------------------- Discover
  function activeFilterCount() {
    const f = S.profile.filters;
    return ["totalMax", "activeMax", "ovenMax", "waitMax"].filter((k) => f[k] != null).length + (f.season && f.season !== "any" ? 1 : 0) + (f.stayHome ? 1 : 0);
  }
  function filterChips() {
    const f = S.profile.filters, out = [];
    if (f.totalMax != null) out.push(`Total ≤ ${fmtMin(f.totalMax)}`);
    if (f.activeMax != null) out.push(`Active ≤ ${fmtMin(f.activeMax)}`);
    if (f.ovenMax != null) out.push(f.ovenMax === 0 ? "No oven" : `Oven ≤ ${fmtMin(f.ovenMax)}`);
    if (f.waitMax != null) out.push(f.waitMax === 0 ? "No waiting" : `Waiting ≤ ${fmtMin(f.waitMax)}`);
    if (f.season && f.season !== "any") out.push(SEASON_LABEL[f.season]);
    if (f.stayHome) out.push("Don't wanna leave the house");
    if (!out.length) return null;
    return h("div", { class: "filterchips" }, ...out.map((t) => h("button", { class: "chip", onclick: openFilters }, t)));
  }
  function typeSeg(current, onPick, withAll, counts) {
    const opts = (withAll ? ["all"] : []).concat(TYPES);
    return h("div", { class: "seg", role: "group", "aria-label": "Meal type" }, ...opts.map((t) =>
      h("button", { "aria-pressed": String(current === t), onclick: () => onPick(t) }, t === "all" ? "All" : TYPE_LABEL[t], counts ? ` ${counts[t] || 0}` : "")));
  }
  function setMealType(t) {
    if (S.profile.mealType === t) return;
    S.profile.mealType = t; S.lastSwipe = null; persist("profile");
    render(); maybeTopUp();
  }

  function viewDiscover(main) {
    const type = S.profile.mealType;
    if (!type) {
      put(main, 
        h("h2", null, "What are you in the mood for?"),
        h("p", { class: "muted small", style: "margin-top:6px" }, "Claude makes fresh low-FODMAP ideas on the spot. Every idea is checked against your food list before you see it."),
        h("div", { class: "typepick" }, ...TYPES.map((t) => h("button", { onclick: () => setMealType(t) }, art(ART.placeholder({ title: t, mealType: t, ingredients: [] }, new Map())), TYPE_LABEL[t]))));
      return;
    }
    put(main, typeSeg(type, setMealType), filterChips());
    if (!S.kitchen.tools.length) {
      put(main, h("div", { class: "note warn", style: "margin-top:8px" }, "Your kitchen has no tools yet, so only no-cook ideas fit. ",
        h("button", { class: "btn small", onclick: () => go("kitchen") }, "Add your tools")));
    }
    const q = S.queue[type];
    const deck = h("div", { class: "deck" });
    if (q.length) {
      if (q[1]) deck.append(card(q[1], true));
      const front = card(q[0], false);
      deck.append(front);
      attachSwipe(front);
    } else deck.append(emptyCard(type));
    put(main, deck);
    put(main, h("div", { class: "swipebar" },
      h("button", { class: "big no", "aria-label": "Trash this meal", disabled: !q.length, onclick: () => commitSwipe("trash") }, ui("trash")),
      h("button", { class: "iconbtn", "aria-label": "Undo last swipe", disabled: !S.lastSwipe, onclick: undoSwipe }, ui("undo")),
      h("button", { class: "big yes", "aria-label": "Heart this meal", disabled: !q.length, onclick: () => commitSwipe("heart") }, ui("heart"))));
    put(main, statusLine(type));
  }
  function statusLine(type) {
    const box = h("div", { class: "stack", style: "margin-top:14px" });
    if (S.ai.busy) {
      put(box, h("div", { class: "thinking", role: "status" }, potArt(), h("div", { class: "grow" }, h("b", null, "Claude is thinking up meals…"), h("div", { class: "small muted" }, "This can take up to a minute.")),
        h("button", { class: "btn small", onclick: () => S.ai.ctl && S.ai.ctl.abort() }, "Stop")));
    } else if (S.ai.msg && S.queue[type].length) {
      put(box, h("div", { class: "note warn" }, S.ai.msg));
    }
    const last = S.last[type];
    if (last && !S.ai.busy && last.safety) put(box, h("p", { class: "small muted" }, `${last.safety} idea${last.safety > 1 ? "s" : ""} failed the FODMAP check and ${last.safety > 1 ? "were" : "was"} thrown away unseen.`));
    return box;
  }
  function potArt() {
    return art(`<svg class="pot" viewBox="0 0 48 48" aria-hidden="true"><path class="steam" d="M18 14q-3-4 0-8" stroke="#9aa7b0" stroke-width="2.5" fill="none" stroke-linecap="round"/><path class="steam s2" d="M28 14q-3-4 0-8" stroke="#9aa7b0" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="8" y="18" width="32" height="22" rx="5" fill="#b9472f"/><rect x="5" y="16" width="38" height="5" rx="2.5" fill="#8f3522"/></svg>`);
  }
  function timesChips(t, compact) {
    if (!t) return null;
    const c = [h("span", { class: "chip" }, ui("clock"), fmtMin(t.total))];
    if (!compact) c.push(h("span", { class: "chip" }, ui("hand"), `${fmtMin(t.active)} active`));
    if (t.oven) c.push(h("span", { class: "chip" }, ui("oven"), `${fmtMin(t.oven)} oven`));
    if (t.wait) c.push(h("span", { class: "chip" }, ui("hourglass"), `${fmtMin(t.wait)} waiting`));
    if (t.dayAhead) c.push(h("span", { class: "chip ahead" }, ui("moon"), "Start a day ahead"));
    return h("div", { class: "chips" }, ...c);
  }
  function seasonChips(seasons) {
    const s = seasons || [];
    return h("span", { class: "chip" }, ui("leaf"), s.length === 4 ? "All seasons" : s.map((x) => SEASON_LABEL[x]).join(", "));
  }
  function card(item, back) {
    const m = item.view;
    const names = m.ingredients.map((i) => shortName(i.id));
    return h("article", { class: "swipecard card" + (back ? " back" : ""), "aria-label": m.title },
      h("div", { class: "pic" }, art(ART.placeholder(m, S.index.byId)),
        h("div", { class: "stamp yes", "aria-hidden": "true" }, "Heart"), h("div", { class: "stamp no", "aria-hidden": "true" }, "Trash")),
      h("div", { class: "body" },
        h("h2", null, m.title),
        m.description ? h("p", { class: "muted small" }, m.description) : null,
        timesChips(m.times, false),
        h("div", { class: "chips" }, seasonChips(m.seasons)),
        h("p", { class: "ings" }, names.join(" · "))));
  }
  function emptyCard(type) {
    const box = h("div", { class: "card pad", style: "position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:14px;text-align:center" });
    if (!S.cap.sample || S.ai.off) {
      put(box, h("h2", null, "No new ideas here"), h("p", { class: "muted" }, S.ai.off ? S.ai.msg || "Claude isn't available here." : S.cap.inClaude ? (S.cap.ready ? "Claude isn't available in this view, so new meals can't be made. Your saved meals still work." : "Connecting to Claude…") : "Open this page in Claude to get meal ideas."));
      return box;
    }
    if (S.ai.busy) {
      put(box, potArt(), h("h2", null, "Cooking up ideas…"), h("p", { class: "muted" }, "Claude is writing a few " + TYPE_LABEL[type].toLowerCase() + " ideas. Each one is checked before you see it."));
      return box;
    }
    const why = noMealReasons(type);
    if (S.ai.msg) put(box, h("div", { class: "note warn" }, S.ai.msg));
    else if (why.length) put(box, h("h2", null, "No meal fits right now"), h("ul", { style: "text-align:left;margin:0;padding-left:20px" }, ...why.map((w) => h("li", null, w))));
    else put(box, art(ART.placeholder({ title: type, mealType: type, ingredients: [] }, new Map())), h("h2", null, `Find ${TYPE_LABEL[type].toLowerCase()} ideas`),
      h("p", { class: "muted small" }, "Claude will ask your permission the first time. Each batch of ideas uses a little of your Claude usage."));
    const pre = prechecks(type);
    if (pre) { put(box, h("div", { class: "note warn" }, pre.text), pre.action || null); return box; }
    put(box, h("button", { class: "btn primary block", onclick: () => { S.ai.msg = null; generate(type); } }, S.ai.msg || why.length ? "Try again" : `Show ${TYPE_LABEL[type].toLowerCase()} ideas`));
    return box;
  }
  /** Reasons Claude cannot even try (checked in code before asking). */
  function prechecks(type) {
    const f = S.profile.filters;
    if (f.stayHome) {
      const have = AI.usableFoods(S.index, { dislikes: new Set(S.profile.dislikes), stayHome: true, products: new Set(S.kitchen.products) }).filter((x) => x.id !== "water");
      if (have.length < 2) return { text: "\"Don't wanna leave the house\" is on, but your kitchen has " + (have.length ? "only one product" : "no products") + " that can go in a meal. Add products in My kitchen, or turn the filter off.", action: h("button", { class: "btn", onclick: () => go("kitchen") }, "Open my kitchen") };
    }
    return null;
  }
  function noMealReasons(type) {
    const last = S.last[type];
    if (!last || last.added) return [];
    const out = [];
    const ctxCounts = last.context || {};
    const filterText = { "filter:total": "the total time filter", "filter:active": "the active time filter", "filter:oven": "the oven time filter", "filter:wait": "the waiting time filter", "filter:season": "the season filter", "filter:home": "\"Don't wanna leave the house\" (not everything was in your kitchen)" };
    const tools = [], filters = [];
    for (const k of Object.keys(ctxCounts)) {
      if (k.startsWith("tool:")) tools.push((toolById.get(k.slice(5)) || {}).name || k.slice(5));
      else if (filterText[k]) filters.push(filterText[k]);
    }
    if (filters.length) out.push("Ideas didn't fit " + filters.join(", ") + ".");
    if (tools.length) out.push("Ideas needed tools that aren't in your kitchen: " + tools.join(", ") + ".");
    if (Object.keys(ctxCounts).some((k) => k.startsWith("dislike:"))) out.push("Ideas contained something you dislike.");
    if (last.safety) out.push(`${last.safety} idea${last.safety > 1 ? "s" : ""} failed the FODMAP check and ${last.safety > 1 ? "were" : "was"} thrown away.`);
    if (last.duplicates) out.push("Some ideas repeated meals you already saw.");
    if (!out.length) out.push("Claude sent no usable ideas.");
    return out;
  }

  function attachSwipe(el) {
    let x0 = 0, y0 = 0, dx = 0, t0 = 0, id = null, horiz = null;
    const yes = $(".stamp.yes", el), no = $(".stamp.no", el);
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || id !== null) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = Date.now(); horiz = null;
    });
    el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== id) return;
      const ddx = e.clientX - x0, ddy = e.clientY - y0;
      if (horiz === null && Math.hypot(ddx, ddy) > 8) {
        horiz = Math.abs(ddx) > Math.abs(ddy);
        if (horiz) { el.setPointerCapture(id); el.classList.add("dragging"); S.dragging = true; } else { id = null; return; }
      }
      if (!horiz) return;
      dx = ddx;
      el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
      yes.style.opacity = String(Math.max(0, Math.min(1, dx / 90)));
      no.style.opacity = String(Math.max(0, Math.min(1, -dx / 90)));
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      el.classList.remove("dragging");
      const fast = Math.abs(dx) / Math.max(1, Date.now() - t0) > 0.6 && Math.abs(dx) > 40;
      const was = S.dragging; S.dragging = false;
      if (horiz && (Math.abs(dx) > 100 || fast)) commitSwipe(dx > 0 ? "heart" : "trash", el);
      else { el.style.transform = ""; yes.style.opacity = no.style.opacity = "0"; if (was && S.renderAfterDrag) { S.renderAfterDrag = false; render(); } }
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }
  let swiping = false;
  function commitSwipe(dir, el) {
    const type = S.profile.mealType;
    const item = S.queue[type][0];
    if (!item || swiping) return;
    swiping = true;
    el = el || $(".swipecard:not(.back)", els.main);
    if (el) {
      el.style.transform = `translateX(${dir === "heart" ? 140 : -140}%) rotate(${dir === "heart" ? 18 : -18}deg)`;
      el.style.opacity = "0";
      const st = $(dir === "heart" ? ".stamp.yes" : ".stamp.no", el); if (st) st.style.opacity = "1";
    }
    setTimeout(() => {
      swiping = false;
      S.queue[type].shift();
      const rec = { dir, item, type };
      if (dir === "heart") {
        const id = newId();
        S.meals.set(id, { v: 1, id, savedAt: Date.now(), mealType: type, fav: false, meal: clone(item.meal), drawing: null, photo: null, cooked: [] });
        persist("meal", id);
        rec.mealId = id;
        toast("Saved to your hearted meals");
        if (S.ai.ok) queueDetails(id, false);
      } else {
        S.profile.trashed = S.profile.trashed.concat(item.keys).slice(-1200);
        persist("profile");
      }
      S.lastSwipe = rec;
      S.renderAfterDrag = false;
      render();
      userActed();
    }, el ? 230 : 0);
  }
  function undoSwipe() {
    const r = S.lastSwipe;
    if (!r) return;
    S.lastSwipe = null;
    if (r.dir === "heart") {
      const doc = S.meals.get(r.mealId);
      S.jobs.list = S.jobs.list.filter((x) => x !== r.mealId);
      if (S.jobs.running === r.mealId && S.jobs.ctl) S.jobs.ctl.abort();
      if (doc) { dropAsset(doc.drawing); dropAsset(doc.photo); }
      S.meals.delete(r.mealId); persist("meal", r.mealId);
    } else {
      const drop = new Set(r.item.keys);
      let removed = 0;
      S.profile.trashed = S.profile.trashed.slice().reverse().filter((k) => { if (drop.has(k) && removed < r.item.keys.length) { removed++; drop.delete(k); return false; } return true; }).reverse();
      persist("profile");
    }
    if (S.profile.mealType !== r.type) S.profile.mealType = r.type;
    S.queue[r.type].unshift(r.item);
    toast("Undone");
    render();
  }

  // ---------------------------------------------------------------- Filters
  function openFilters() {
    const opt = (label, key, values) => {
      const f = S.profile.filters;
      return h("div", { class: "section" }, h("h3", null, label),
        h("div", { class: "seg", role: "group", "aria-label": label }, ...values.map(([v, t]) =>
          h("button", { "aria-pressed": String(f[key] === v), onclick: () => setFilter(key, v) }, t))));
    };
    openSheet({
      title: "Filters", live: true,
      build(s) {
        const f = S.profile.filters;
        put(s.body, 
          h("p", { class: "small muted" }, "Filters apply to Discover and to your saved lists. They are checked in the app, not only asked of Claude."),
          opt("Total time", "totalMax", [[null, "Any"], [15, "15 min"], [30, "30 min"], [45, "45 min"], [60, "1 h"], [90, "1½ h"]]),
          opt("Active time", "activeMax", [[null, "Any"], [10, "10 min"], [20, "20 min"], [30, "30 min"], [45, "45 min"]]),
          opt("Oven time", "ovenMax", [[null, "Any"], [0, "No oven"], [20, "20 min"], [45, "45 min"], [90, "1½ h"]]),
          opt("Waiting time", "waitMax", [[null, "Any"], [0, "No waiting"], [30, "30 min"], [120, "2 h"], [720, "12 h"]]),
          opt("Season", "season", [["any", "Any"], ...C.SEASONS.map((x) => [x, SEASON_LABEL[x] + (x === currentSeason() ? " (now)" : "")])]),
          h("div", { class: "section" }, h("label", { class: "toggle" },
            h("span", null, h("b", null, "Don't wanna leave the house"), h("br"), h("span", { class: "small muted" }, "Only meals made from what's in your kitchen (water always counts).")),
            h("input", { type: "checkbox", role: "switch", checked: f.stayHome || null, onchange: (e) => setFilter("stayHome", e.target.checked) }))));
        put(s.foot, h("button", { class: "btn grow", onclick: () => { S.profile.filters = defaultFilters(); filtersChanged(); } }, "Clear all"), h("button", { class: "btn primary grow", onclick: () => s.close() }, "Done"));
      },
    });
  }
  function currentSeason() {
    const m = new Date().getMonth();
    return m >= 2 && m <= 4 ? "spring" : m >= 5 && m <= 7 ? "summer" : m >= 8 && m <= 10 ? "autumn" : "winter";
  }
  function setFilter(k, v) { S.profile.filters = { ...S.profile.filters, [k]: v }; filtersChanged(); }
  function filtersChanged() {
    persist("profile");
    recheckQueues();
    for (const t of TYPES) if (S.last[t] && !S.last[t].added) S.last[t] = null;
    render(); refreshSheets(); userActed();
  }

  // ---------------------------------------------------------------- Saved lists
  function viewSaved(which) {
    const main = els.main;
    const all = [...S.meals.values()].filter((m) => m.meal && (which === "heart" || m.fav)).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    const counts = {}; for (const m of all) counts[m.mealType] = (counts[m.mealType] || 0) + 1; counts.all = all.length;
    const cur = S.listType[which];
    put(main, typeSeg(cur, (t) => { S.listType[which] = t; render(); }, true, counts), filterChips());
    const list = all.filter((m) => cur === "all" || m.mealType === cur);
    if (!all.length) {
      put(main, h("div", { class: "empty" }, art(ART.placeholder({ title: which, ingredients: [] }, new Map())).cloneNode(true),
        which === "heart" ? h("p", null, "Meals you heart in Discover land here, sorted by breakfast, lunch, dinner and snack.")
          : h("p", null, "Add favourites by hand: open a hearted meal, or tap its star in the heart list. Favourites stay in the heart list too.")));
      els.main.querySelector(".empty svg")?.classList.add("big");
      return;
    }
    const c = ctx(), shown = [], hidden = [], blocked = [];
    for (const m of list) {
      const chk = checkSaved(m);
      if (!chk.ok) { blocked.push(m); continue; }
      const why = V.contextCheck(chk.view, { ...c, tools: null });
      if (why.length) hidden.push(why); else shown.push([m, chk]);
    }
    const ul = h("ul", { class: "list", style: "margin-top:10px" });
    for (const [m, chk] of shown) ul.append(mealRow(m, chk, which));
    for (const m of blocked) ul.append(blockedRow(m));
    put(main, ul);
    if (hidden.length) {
      const keys = new Map();
      for (const w of hidden) for (const r of w) keys.set(r.key, r.text);
      put(main, h("div", { class: "note", style: "margin-top:6px" }, `${hidden.length} meal${hidden.length > 1 ? "s are" : " is"} hidden by your filters (${[...new Set(keys.values())].join(", ")}). `,
        h("button", { class: "btn small", onclick: openFilters }, "Change filters")));
    }
    if (!shown.length && !hidden.length && !blocked.length) put(main, h("p", { class: "empty" }, "No " + TYPE_LABEL[cur].toLowerCase() + " meals here yet."));
  }
  function thumb(doc, view) {
    const url = imgFor(doc);
    return h("div", { class: "thumb" }, url ? h("img", { src: url, alt: "", loading: "lazy" }) : art(ART.placeholder(view, S.index.byId)));
  }
  function mealRow(doc, chk, which) {
    const t = chk.view.times || {};
    const meta = [fmtMin(t.total)];
    if (t.dayAhead) meta.push("start a day ahead");
    if ((doc.cooked || []).length) meta.push(`cooked ${doc.cooked.length}×`);
    if (which === "fav" || S.listType[which] === "all") meta.unshift(TYPE_LABEL[doc.mealType] || "");
    return h("li", { class: "mealrow" }, thumb(doc, chk.view),
      h("button", { class: "open", onclick: () => openRecipe(doc.id) }, h("span", { class: "t" }, chk.view.title), h("span", { class: "m" }, meta.join(" · "))),
      h("button", { class: "iconbtn plain star", "aria-pressed": String(!!doc.fav), "aria-label": doc.fav ? "Remove from favourites" : "Add to favourites", onclick: () => toggleFav(doc.id) }, ui(doc.fav ? "star" : "starline")));
  }
  function blockedRow(doc) {
    return h("li", { class: "mealrow blocked" }, h("div", { class: "thumb" }, art(ART.placeholder({ title: "", ingredients: [] }, new Map()))),
      h("div", { class: "grow" }, h("b", null, "Hidden meal"), h("div", { class: "small muted" }, "It no longer passes the FODMAP check (your food list or approvals changed).")),
      h("button", { class: "iconbtn plain", "aria-label": "Remove hidden meal", onclick: () => removeMeal(doc.id) }, ui("trash")));
  }
  function toggleFav(id) {
    const d = S.meals.get(id); if (!d) return;
    d.fav = !d.fav; persist("meal", id);
    toast(d.fav ? "Added to favourites" : "Removed from favourites");
    render(); refreshSheets();
  }
  async function removeMeal(id, sheet) {
    const d = S.meals.get(id); if (!d) return;
    const ok = await ask({ title: "Remove this meal?", body: "It will be removed from your hearted meals" + (d.fav ? " and favourites" : "") + ". This can't be undone.", ok: "Remove", danger: true });
    if (!ok) return;
    dropAsset(d.drawing); dropAsset(d.photo);
    S.meals.delete(id); persist("meal", id);
    if (S.lastSwipe && S.lastSwipe.mealId === id) S.lastSwipe = null;
    if (sheet) sheet.close();
    toast("Meal removed");
    render();
  }

  // ---------------------------------------------------------------- Recipe
  function openRecipe(id) {
    const sheet = openSheet({
      full: true, live: true, closeLabel: "Back",
      headExtra: [h("button", { class: "iconbtn plain star", id: "rstar" })],
      build(s) { buildRecipe(s, id); },
    });
    const doc = S.meals.get(id);
    if (doc && S.ai.ok && !S.ai.paused) {
      const chk = checkSaved(doc);
      if (chk.ok && (!chk.steps || (!doc.drawing && !doc.drawingSvg))) queueDetails(id, true);
    }
    return sheet;
  }
  function buildRecipe(s, id) {
    const doc = S.meals.get(id);
    const star = $("#rstar", s.el);
    if (!doc) { s.setTitle("Meal removed"); star.hidden = true; put(s.body, h("p", { class: "empty" }, "This meal is no longer saved.")); return; }
    star.hidden = false;
    star.setAttribute("aria-pressed", String(!!doc.fav)); star.setAttribute("aria-label", doc.fav ? "Remove from favourites" : "Add to favourites");
    star.replaceChildren(ui(doc.fav ? "star" : "starline")); star.onclick = () => toggleFav(id);
    const chk = checkSaved(doc);
    if (!chk.ok) {
      s.setTitle("Hidden meal");
      put(s.body, h("div", { class: "note bad" }, h("b", null, "This meal no longer passes the FODMAP check, "), "so it isn't shown. This happens when your food list or your approvals change."),
        h("details", { style: "margin-top:12px" }, h("summary", null, "Why exactly?"), h("ul", null, ...chk.errors.slice(0, 8).map((e) => h("li", { class: "small" }, e)))),
        h("button", { class: "btn danger block", style: "margin-top:16px", onclick: () => removeMeal(id, s) }, ui("trash"), "Remove this meal"));
      return;
    }
    const m = chk.view;
    s.setTitle(TYPE_LABEL[doc.mealType] || "Recipe");
    const servings = S.servings.get(id) || 1;
    const kit = ctx();
    const url = imgFor(doc);
    const draw = S.jobs.state.get(id + ":draw");
    const heroBtns = h("div", { class: "heroact" });
    if (S.cap.assets) heroBtns.append(h("button", { class: "btn small", onclick: () => setMealPhoto(id) }, ui("camera"), doc.photo ? "New photo" : "Your photo"));
    if (doc.photo) heroBtns.append(h("button", { class: "btn small", onclick: () => { dropAsset(doc.photo); doc.photo = null; persist("meal", id); refreshSheets(); render(); } }, "Use drawing"));
    else if (!doc.drawing && !doc.drawingSvg && aiReady() && !(draw && draw.busy)) heroBtns.append(h("button", { class: "btn small", onclick: () => drawMeal(id) }, "Draw it with Claude"));
    put(s.body, h("div", { class: "hero" }, url ? h("img", { src: url, alt: doc.photo ? "Your photo of this meal" : "Drawing of this meal by Claude" }) : art(ART.placeholder(m, S.index.byId)), heroBtns));
    if (draw && draw.busy) put(s.body, h("p", { class: "small muted", style: "margin-top:6px" }, "Claude is drawing this meal…"));
    else if (draw && draw.error) put(s.body, h("p", { class: "small muted", style: "margin-top:6px" }, draw.error));
    put(s.body, h("div", { class: "section" }, h("h1", null, m.title), m.description ? h("p", { class: "muted", style: "margin-top:6px" }, m.description) : null,
      h("p", { class: "tiny muted", style: "margin-top:6px" }, "The picture may not match exactly. The ingredient list is what counts.")));
    const t = m.times;
    put(s.body, h("div", { class: "section" },
      h("div", { class: "times" }, ...[["Total", t.total], ["Active", t.active], ["Oven", t.oven], ["Waiting", t.wait]].map(([l, v]) => h("div", null, h("b", null, fmtMin(v)), h("span", null, l)))),
      h("div", { class: "chips", style: "margin-top:8px" }, t.dayAhead ? h("span", { class: "chip ahead" }, ui("moon"), "Start a day ahead") : null, seasonChips(m.seasons)),
      h("p", { class: "tiny muted", style: "margin-top:6px" }, chk.steps ? "Total time counts steps that overlap only once." : "Times are estimates until the steps are written.")));
    // servings + ingredients
    const setServ = (n) => { S.servings.set(id, Math.max(1, Math.min(12, n))); refreshSheets(); };
    put(s.body, h("div", { class: "section" },
      h("div", { class: "row between" }, h("h2", null, "Ingredients"),
        h("div", { class: "stepper", role: "group", "aria-label": "Servings" },
          h("button", { class: "iconbtn plain", "aria-label": "Fewer servings", onclick: () => setServ(servings - 1), disabled: servings <= 1 || null }, ui("minus")),
          h("output", { "aria-live": "polite", "aria-label": `${servings} servings` }, String(servings)),
          h("button", { class: "iconbtn plain", "aria-label": "More servings", onclick: () => setServ(servings + 1), disabled: servings >= 12 || null }, ui("plus")))),
      h("p", { class: "tiny muted" }, `For ${servings} serving${servings > 1 ? "s" : ""}.`),
      h("ul", { class: "list ingr" }, ...m.ingredients.map((ing) => {
        const f = food(ing.id) || {};
        const have = kit.products.has(ing.id);
        return h("li", null, h("div", { class: "ic", art: ART.foodIcon(f) }),
          h("button", { class: "grow ingbtn", onclick: () => openFood(ing.id), "aria-label": `${f.short || ing.id}: details, dislike` },
            h("div", null, f.short || ing.id), h("div", { class: "nl" }, f.nl || "", have ? " · in your kitchen" : "")),
          h("div", { class: "q" }, fmtQty(ing.qty * servings, ing.unit)));
      }))));
    // tools
    put(s.body, h("div", { class: "section" }, h("h2", null, "Tools"),
      m.tools.length ? h("div", { class: "toolgrid" }, ...m.tools.map((tid) => {
        const tool = toolById.get(tid) || { name: tid };
        const missing = !kit.tools.has(tid);
        return h("div", { class: missing ? "missing" : "" }, h("div", { class: "ic", art: ART.toolIcon(tool) }), tool.name, missing ? h("div", { class: "tiny" }, "not in your kitchen") : null);
      })) : h("p", { class: "muted" }, "No tools needed.")));
    // steps
    const st = S.jobs.state.get(id + ":steps");
    const stepsBox = h("div", { class: "section" }, h("h2", null, "Steps"));
    if (chk.steps) {
      put(stepsBox, h("ol", { class: "steps" }, ...chk.steps.map((x) => h("li", null, stepText(x.text, m, servings, false),
        h("div", { class: "tiny muted", style: "margin-top:4px" }, stepTime(x))))));
      if (chk.tips.length) put(stepsBox, h("div", { class: "note", style: "margin-top:10px" }, h("b", null, "Tips"), h("ul", { style: "margin:4px 0 0;padding-left:18px" }, ...chk.tips.map((tp) => h("li", null, stepText(tp, m, servings, false))))));
    } else if (st && st.busy) {
      put(stepsBox, h("div", { class: "thinking" }, potArt(), h("div", { class: "grow" }, "Claude is writing the steps…"), h("button", { class: "btn small", onclick: () => S.jobs.ctl && S.jobs.ctl.abort() }, "Stop")));
    } else {
      if (chk.stepsBad) put(stepsBox, h("div", { class: "note warn" }, "The saved steps no longer pass the FODMAP check, so they are hidden."));
      if (st && st.error) put(stepsBox, h("div", { class: "note warn" }, st.error));
      if (aiReady()) put(stepsBox, h("button", { class: "btn primary block", style: "margin-top:8px", onclick: () => { S.ai.paused = null; setJob(id, "steps", null); writeSteps(id).then(() => { render(); }); } }, "Write the steps with Claude"),
        h("p", { class: "tiny muted", style: "margin-top:6px" }, "Uses a little of your Claude usage. The steps are checked and saved with the meal."));
      else put(stepsBox, h("p", { class: "muted" }, "Steps can be written when Claude is available."));
    }
    put(s.body, stepsBox);
    // cooked log
    if ((doc.cooked || []).length) {
      put(s.body, h("div", { class: "section" }, h("h2", null, "Cooked"), h("ul", { class: "list" }, ...doc.cooked.slice().reverse().map((c) =>
        h("li", { class: "src" }, new Date(c.at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }), c.note ? " · " : "", c.note || "")))));
    }
    put(s.body, h("div", { class: "section actions" },
      h("button", { class: "btn primary", disabled: !chk.steps || null, onclick: () => openCooking(id) }, ui("play"), "Start cooking"),
      h("button", { class: "btn", onclick: () => addToShopping(id) }, ui("cart"), "Shopping list"),
      h("button", { class: "btn", onclick: () => cookedIt(id) }, ui("check"), "Cooked it"),
      h("button", { class: "btn danger", onclick: () => removeMeal(id, s) }, ui("trash"), "Remove")));
  }
  function stepTime(x) {
    const p = [];
    if (x.a) p.push(`${fmtMin(x.a)} hands-on`);
    if (x.p) p.push(`${fmtMin(x.p)} ${x.k === "oven" ? "in the oven" : x.k === "wait" ? "waiting" : "cooking"}`);
    return p.join(" · ");
  }
  /** Render step text: [[id]] becomes the ingredient's name (and amount); everything else is plain text. */
  function stepText(text, meal, servings, withQty) {
    const span = h("span");
    const ingById = new Map(meal.ingredients.map((i) => [i.id, i]));
    String(text).split(/(\[\[\s*[a-z0-9_]+\s*\]\])/i).forEach((part) => {
      const mm = part.match(/^\[\[\s*([a-z0-9_]+)\s*\]\]$/i);
      if (mm) {
        const ing = ingById.get(mm[1]);
        span.append(h("span", { class: "ingref" }, shortName(mm[1]) + (withQty && ing ? ` (${fmtQty(ing.qty * servings, ing.unit)})` : "")));
      } else if (part) span.append(part);
    });
    return span;
  }
  async function setMealPhoto(id) {
    const up = await choosePhoto();
    if (!up) return;
    const d = S.meals.get(id);
    if (!d) { dropAsset(up.id); return; }
    const old = d.photo; d.photo = up.id; persist("meal", id); dropAsset(old);
    toast("Photo saved"); refreshSheets(); render();
  }

  // ---------------------------------------------------------------- Cooked it
  function cookedIt(id) {
    const doc = S.meals.get(id); if (!doc) return;
    const inKitchen = doc.meal.ingredients.map((i) => i.id).filter((x) => x !== "water" && S.kitchen.products.includes(x));
    const used = new Set();
    let note = "";
    openSheet({
      title: "Cooked it",
      build(s) {
        put(s.body, h("p", { class: "muted small" }, "This marks the meal as made. It stays where it is."),
          h("label", { class: "section", style: "display:block" }, h("h3", { style: "margin-bottom:6px" }, "Note (optional)"),
            h("textarea", { placeholder: "e.g. a bit more ginger next time", maxlength: "500", oninput: (e) => { note = e.target.value; } }, note)));
        if (inKitchen.length) {
          put(s.body, h("div", { class: "section" }, h("h3", null, "Used up?"), h("p", { class: "small muted" }, "Tick what's finished. It will be taken out of your kitchen."),
            ...inKitchen.map((x) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: used.has(x) || null, onchange: (e) => { if (e.target.checked) used.add(x); else used.delete(x); } }),
              h("span", { class: "grow" }, shortName(x))))));
        }
        put(s.foot, h("button", { class: "btn grow", onclick: () => s.close() }, "Cancel"), h("button", { class: "btn primary grow", onclick: () => {
          const d = S.meals.get(id); if (!d) return s.close();
          d.cooked = (d.cooked || []).concat({ at: Date.now(), note: note.trim().slice(0, 500) || null }).slice(-100);
          persist("meal", id);
          if (used.size) { S.kitchen.products = S.kitchen.products.filter((x) => !used.has(x)); persist("kitchen"); recheckQueues(); }
          s.close(); toast("Nice! Marked as cooked"); render(); refreshSheets();
        } }, "Save"));
      },
    });
  }

  // ---------------------------------------------------------------- Cooking mode with timers
  let audio = null, wake = null;
  function beep() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      for (let i = 0; i < 3; i++) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
        const t = audio.currentTime + i * 0.35;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        o.start(t); o.stop(t + 0.3);
      }
    } catch { /* sound is optional */ }
  }
  let tickTimer = null;
  function startTimer(label, minutes) {
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume && audio.resume(); } catch { /* ignore */ }
    S.timers.push({ id: Date.now() + Math.random(), label, end: Date.now() + minutes * 60000, dur: minutes, done: false, dismissed: false });
    ensureTick(); render(); refreshSheets();
  }
  function ensureTick() {
    if (tickTimer) return;
    tickTimer = setInterval(() => {
      const now = Date.now();
      let any = false;
      for (const t of S.timers) {
        if (t.dismissed) continue;
        any = true;
        if (!t.done && now >= t.end) { t.done = true; beep(); render(); refreshSheets(); }
      }
      document.querySelectorAll("[data-timer]").forEach((el) => {
        const t = S.timers.find((x) => String(x.id) === el.dataset.timer);
        if (t) el.textContent = timerText(t);
      });
      if (!any) { clearInterval(tickTimer); tickTimer = null; }
    }, 500);
  }
  function timerText(t) {
    const ms = Math.max(0, t.end - Date.now());
    if (t.done) return "Done!";
    const s = Math.ceil(ms / 1000), hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    return (hh ? hh + ":" + String(mm).padStart(2, "0") : mm) + ":" + String(ss).padStart(2, "0");
  }
  function timerRow(t) {
    return h("div", { class: "timer" + (t.done ? " done" : ""), role: t.done ? "alert" : null },
      ui("clock"), h("div", { class: "tl" }, t.label), h("div", { class: "tv", "data-timer": String(t.id) }, timerText(t)),
      h("button", { class: "iconbtn plain", "aria-label": t.done ? "Dismiss timer" : "Cancel timer", onclick: () => { t.dismissed = true; render(); refreshSheets(); } }, ui("close")));
  }
  function openCooking(id) {
    let i = 0;
    const sheet = openSheet({
      full: true, live: true, closeLabel: "Leave cooking mode",
      onClose: () => { if (wake) { wake.release().catch(() => {}); wake = null; } render(); },
      build(s) {
        s.cooking = true;
        const doc = S.meals.get(id);
        const chk = doc && checkSaved(doc);
        if (!chk || !chk.ok || !chk.steps) { s.setTitle("Cooking"); put(s.body, h("p", { class: "empty" }, "This recipe can't be cooked right now (it has no checked steps).")); return; }
        const steps = chk.steps, m = chk.view, servings = S.servings.get(id) || 1;
        i = Math.min(i, steps.length - 1);
        const step = steps[i];
        s.setTitle(`Step ${i + 1} of ${steps.length}`);
        const used = [...new Set([...String(step.text).matchAll(/\[\[\s*([a-z0-9_]+)\s*\]\]/gi)].map((x) => x[1]))];
        put(s.body, 
          h("div", { class: "progress", style: "margin:-14px -18px 14px" }, h("div", { style: `width:${((i + 1) / steps.length) * 100}%` })),
          h("p", { class: "small muted" }, m.title + ` · ${servings} serving${servings > 1 ? "s" : ""}`),
          h("p", { class: "big", style: "font-size:22px;line-height:1.4;font-family:var(--head);margin-top:8px" }, stepText(step.text, m, servings, true)),
          used.length ? h("ul", { class: "list ingr", style: "margin-top:12px" }, ...used.map((uid) => {
            const ing = m.ingredients.find((x) => x.id === uid);
            return ing ? h("li", null, h("div", { class: "ic", art: ART.foodIcon(food(uid) || {}) }), h("div", { class: "grow" }, shortName(uid)), h("div", { class: "q" }, fmtQty(ing.qty * servings, ing.unit))) : null;
          })) : null,
          h("p", { class: "small muted", style: "margin-top:10px" }, stepTime(step)));
        const mins = step.p || 0;
        if (mins > 0) {
          put(s.body, h("button", { class: "btn block", style: "margin-top:12px", onclick: () => startTimer(`Step ${i + 1}: ${mins >= 60 ? fmtMin(mins) : mins + " min"}`, mins) }, ui("clock"), `Start a ${fmtMin(mins)} timer`));
          if (mins >= 60) put(s.body, h("div", { class: "note warn", style: "margin-top:10px" }, "That's a long wait. Timers here only run while this app is open, so set one in the iPhone Clock app too."));
        }
        const timers = S.timers.filter((t) => !t.dismissed);
        if (timers.length) put(s.body, h("div", { class: "timers", style: "padding:14px 0 0" }, ...timers.map(timerRow)));
        put(s.body, h("p", { class: "tiny muted", style: "margin-top:14px" }, "Timers work while this app is open and the screen is on. They don't send notifications: for long waits use the iPhone Clock app."));
        put(s.foot, h("button", { class: "btn grow", disabled: i === 0 || null, onclick: () => { i--; s.refresh(); } }, "Back"),
          i < steps.length - 1 ? h("button", { class: "btn primary grow", onclick: () => { i++; s.refresh(); } }, "Next step")
            : h("button", { class: "btn primary grow", onclick: () => { s.close(); cookedIt(id); } }, "Finish"));
      },
    });
    if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request("screen").then((w) => { wake = w; }).catch(() => {});
    return sheet;
  }

  // ---------------------------------------------------------------- Shopping list
  function addToShopping(id) {
    const doc = S.meals.get(id); if (!doc) return;
    const chk = checkSaved(doc); if (!chk.ok) return;
    const servings = S.servings.get(id) || 1;
    const items = chk.view.ingredients.filter((i) => i.id !== "water");
    const pick = new Map(items.map((i) => [i.id, !S.kitchen.products.includes(i.id)])); // already in the kitchen: start unticked
    openSheet({
      title: "Add to shopping list",
      build(s) {
        put(s.body, h("p", { class: "small muted" }, `Amounts for ${servings} serving${servings > 1 ? "s" : ""}. Things already in your kitchen start unticked.`),
          ...items.map((ing) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: pick.get(ing.id) || null, onchange: (e) => pick.set(ing.id, e.target.checked) }),
            h("span", { class: "grow" }, shortName(ing.id), S.kitchen.products.includes(ing.id) ? h("span", { class: "tiny muted" }, " · in your kitchen") : null),
            h("b", { class: "small" }, fmtQty(ing.qty * servings, ing.unit)))));
        put(s.foot, h("button", { class: "btn grow", onclick: () => s.close() }, "Cancel"), h("button", { class: "btn primary grow", onclick: () => {
          let n = 0;
          for (const ing of items) {
            if (!pick.get(ing.id)) continue;
            n++;
            const ex = S.shopping.items.find((x) => x.id === ing.id && x.unit === ing.unit && !x.ticked);
            if (ex) { ex.qty = Math.round((ex.qty + ing.qty * servings) * 100) / 100; if (!ex.meals.includes(id)) ex.meals.push(id); }
            else S.shopping.items.push({ id: ing.id, unit: ing.unit, qty: Math.round(ing.qty * servings * 100) / 100, ticked: false, added: false, meals: [id] });
          }
          persist("shopping"); s.close(); toast(n ? `${n} item${n > 1 ? "s" : ""} added to your shopping list` : "Nothing added"); render();
        } }, "Add"));
      },
    });
  }
  function viewShopping(main) {
    const items = S.shopping.items;
    put(main, h("div", { class: "row between" }, h("p", { class: "small muted grow" }, "Tick what you bought: it goes into your kitchen."),
      h("button", { class: "btn small", onclick: () => openCatalog("products", "shopping") }, ui("plus"), "Add")));
    if (!items.length) {
      put(main, h("div", { class: "empty" }, art(ART.toolIcon({ icon: "bowl" })), h("p", null, "Your shopping list is empty. Open a saved meal and tap Shopping list.")));
      main.querySelector(".empty svg").classList.add("big");
      return;
    }
    const groups = { pantry: [], fridge: [], freezer: [] };
    items.forEach((it, idx) => { const f = food(it.id) || {}; (groups[f.store] || groups.pantry).push([it, idx, f]); });
    for (const [store, list] of Object.entries(groups)) {
      if (!list.length) continue;
      put(main, h("div", { class: "section" }, h("h3", null, STORE_LABEL[store]),
        h("ul", { class: "list shop" }, ...list.map(([it, idx, f]) => {
          const meals = it.meals.map((mid) => S.meals.get(mid)).filter(Boolean).map((d) => d.meal.title);
          const brands = [...new Set((f.src || []).map((x) => x[2]).filter(Boolean))].slice(0, 3);
          return h("li", { class: it.ticked ? "ticked" : "" },
            h("input", { type: "checkbox", "aria-label": `Bought ${f.short || it.id}`, checked: it.ticked || null, onchange: (e) => tickShopping(idx, e.target.checked) }),
            h("div", { class: "ic", art: ART.foodIcon(f) }),
            h("div", { class: "nm" }, h("b", null, f.short || it.id), " ", h("span", { class: "small" }, it.qty ? fmtQty(it.qty, it.unit) : ""),
              h("small", null, [f.nl, brands.length ? "e.g. " + brands.join(", ") : null, meals.length ? "for " + meals.slice(0, 2).join(", ") : null].filter(Boolean).join(" · "))),
            h("button", { class: "iconbtn plain", "aria-label": `Remove ${f.short || it.id}`, onclick: () => { S.shopping.items.splice(idx, 1); persist("shopping"); render(); } }, ui("close")));
        }))));
    }
    if (items.some((x) => x.ticked)) put(main, h("button", { class: "btn block", style: "margin-top:16px", onclick: () => { S.shopping.items = items.filter((x) => !x.ticked); persist("shopping"); render(); } }, "Clear ticked items"));
  }
  function tickShopping(idx, on) {
    const it = S.shopping.items[idx]; if (!it) return;
    it.ticked = on;
    if (on && !S.kitchen.products.includes(it.id)) { S.kitchen.products = S.kitchen.products.concat(it.id); it.added = true; persist("kitchen"); }
    else if (!on && it.added) { S.kitchen.products = S.kitchen.products.filter((x) => x !== it.id); it.added = false; persist("kitchen"); }
    persist("shopping"); render();
  }

  // ---------------------------------------------------------------- Kitchen
  function itemIcon(kind, x) {
    const key = kind + ":" + x.id, ph = S.kitchen.photos[key];
    if (ph) return h("div", { class: "ic" }, h("img", { src: assetUrl(ph), alt: "" }));
    return h("div", { class: "ic", art: kind === "tool" ? ART.toolIcon(x) : ART.foodIcon(x) });
  }
  // The kitchen is one drawing: a wall cupboard, a counter with the hob, an oven below, and a fridge-freezer. Tools stand
  // on the counter, sit on the hob or hang from the rail; products live behind the cupboard, fridge and freezer doors.
  const K = window.FodmapKitchen;
  const COOKWARE = ["frying_pan", "saucepan", "stockpot", "wok", "casserole", "pressure_cooker", "steamer"];
  const HANGING = new Set(["whisk", "grater", "peeler", "sieve", "thermometer", "skewers", "frying_pan", "wok", "saucepan"]);
  const HANG_TURNED = new Set(["frying_pan", "wok", "saucepan", "sieve"]); // these hang by their handle
  const storeOf = (f) => (f && STORE_LABEL[f.store] ? f.store : "pantry");
  const pct = (v, of) => `${(v / of) * 100}%`;
  const at = ([x, y, w, hh]) => `left:${pct(x, K.ROOM.w)};top:${pct(y, K.ROOM.h)};width:${pct(w, K.ROOM.w)};height:${pct(hh, K.ROOM.h)}`;
  const ru = (n) => `${((n / K.ROOM.w) * 100).toFixed(3)}cqw`; // room units, in widths of the drawing
  /** A tool as it stands or hangs in the kitchen: its drawing at a lifelike size, or your photo in a little frame. */
  function toolThing(t, cls, style) {
    const ph = S.kitchen.photos["tool:" + t.id];
    const w = K.size(t.icon) * (cls === "stand" ? 1.15 : 1), hgt = (w * K.bottom(t.icon)) / 48; // things on the counter are nearer, so a bit larger
    const turned = cls === "hang" && !ph && HANG_TURNED.has(t.id);
    const look = ph ? h("span", { class: "frame", style: `width:${ru(Math.min(w, 40))}` }, h("img", { src: assetUrl(ph), alt: "" }))
      : h("span", { class: "spr-w", style: `width:${ru(w)}` + (turned ? `;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg)` : ""), art: ART.toolSprite(t, K.bottom(t.icon)) });
    const box = turned ? `width:${ru(hgt)};height:${ru(w)};` : "";
    return h("button", { class: "thing " + cls, style: box + (style || ""), "aria-label": t.name, onclick: () => openItem("tool", t.id) }, look);
  }
  function viewKitchen(main) {
    const has = (id) => S.kitchen.tools.includes(id);
    const tools = S.kitchen.tools.map((t) => toolById.get(t)).filter(Boolean);
    const n = { pantry: 0, fridge: 0, freezer: 0 };
    for (const id of S.kitchen.products) { const f = food(id); if (f) n[storeOf(f)]++; }
    const onHob = has("hob") ? COOKWARE.filter(has).slice(0, 2) : [];
    const rail = [], counter = [];
    for (const t of tools) {
      if (t.id === "hob" || t.id === "oven" || onHob.includes(t.id)) continue;
      (HANGING.has(t.id) ? rail : counter).push(t);
    }
    const door = (store, box, leaves) => h("button", {
      class: "door d-" + store + (S.openStore === store ? " open" : ""), "data-store": store, style: at(box),
      "aria-label": `${STORE_LABEL[store]}, ${n[store] ? n[store] + (n[store] > 1 ? " products" : " product") : "empty"}. Open it`,
      onclick: (e) => openStore(store, e.currentTarget),
    }, leaves, n[store] ? h("span", { class: "kbadge", "aria-hidden": "true" }, String(n[store])) : null);
    const pan = (id, i) => {
      const t = toolById.get(id), [cx, base] = K.ROOM.hobSlots[i], w = K.size(t.icon);
      return toolThing(t, "onhob", `left:${pct(cx - w / 2, K.ROOM.w)};bottom:${pct(K.ROOM.h - base, K.ROOM.h)}`);
    };
    const strip = (cls, label, box, list, kind) => [h("div", { class: cls, role: "list", "aria-label": label, style: at(box) },
      list.map((t) => h("div", { role: "listitem", class: kind }, toolThing(t, kind === "hook" ? "hang" : "stand")))),
      // a little tag at the end of a full shelf: how many more stand further along (swipe, or tap it to slide along)
      h("button", { class: "kmore", hidden: true, tabindex: "-1", "aria-hidden": "true", style: `left:${pct(box[0] + box[2], K.ROOM.w)};top:${pct(box[1] + (kind === "hook" ? 14 : box[3] + 5), K.ROOM.h)}` })];
    const scene = h("div", { class: "scene", role: "group", "aria-label": "Your kitchen" },
      art(K.room({ hob: has("hob"), oven: has("oven") })),
      door("pantry", K.ROOM.cupboard, [h("span", { class: "leaf l", art: K.cupboardDoor("L") }), h("span", { class: "leaf r", art: K.cupboardDoor("R") })]),
      door("fridge", K.ROOM.fridge, h("span", { class: "leaf", art: K.fridgeDoor() })),
      door("freezer", K.ROOM.freezer, h("span", { class: "leaf", art: K.freezerDoor() })),
      has("hob") ? h("button", { class: "builtin", style: at(K.ROOM.hob), "aria-label": toolById.get("hob").name, onclick: () => openItem("tool", "hob") }) : null,
      has("oven") ? h("button", { class: "builtin", style: at(K.ROOM.oven), "aria-label": toolById.get("oven").name, onclick: () => openItem("tool", "oven") }) : null,
      onHob.map(pan),
      rail.length ? strip("rail", "Hanging on the rail", K.ROOM.rail, rail, "hook") : null,
      counter.length ? strip("ctr", "On the counter", has("hob") ? K.ROOM.counterHob : K.ROOM.counterFull, counter, "spot") : null,
      tools.length ? null : h("button", { class: "knote", style: `left:${pct(34, K.ROOM.w)};top:${pct(246, K.ROOM.h)};width:${pct(210, K.ROOM.w)}`, onclick: () => openCatalog("tools", "kitchen") },
        h("b", null, "Your counter is empty."), " Tap here to add the tools you have."),
      h("div", { class: "night", "aria-hidden": "true" }),
      h("div", { class: "animals", "aria-hidden": "true" }, art(ART.cat()), art(ART.parrot())));
    put(main,
      h("div", { class: "row between", style: "margin-bottom:10px" }, h("p", { class: "small muted grow" }, "Your tools decide which meals Claude may suggest. Products count for \"Don't wanna leave the house\"; water is always there."),
        h("button", { class: "btn primary small", onclick: () => openCatalog("tools", "kitchen") }, ui("plus"), "Add")),
      h("div", { class: "kitchen" }, scene),
      h("p", { class: "small muted khint" }, "Tap the cupboard, fridge or freezer to look inside. Tap a tool to add your own photo of it or to remove it."));
    // fade the edge of a shelf that holds more than fits; it scrolls sideways
    requestAnimationFrame(() => {
      for (const el of scene.querySelectorAll(".ctr, .rail")) {
        const tag = el.nextElementSibling;
        tag.onclick = () => el.scrollBy({ left: el.clientWidth * 0.8, behavior: motionOK() ? "smooth" : "auto" });
        const upd = () => {
          const end = el.scrollLeft + el.clientWidth;
          el.classList.toggle("more", end < el.scrollWidth - 4); el.classList.toggle("less", el.scrollLeft > 4);
          const later = [...el.children].filter((c) => c.offsetLeft + c.offsetWidth / 2 > end).length;
          tag.hidden = !later; tag.textContent = "+" + later + " \u203a";
        };
        upd(); el.addEventListener("scroll", upd, { passive: true });
      }
    });
  }

  // What goes on which shelf inside the cupboard, fridge and freezer (by food group). A shelf with no groups takes the rest.
  // The fridge and freezer always show all their shelves, like a real appliance; the cupboard shows the shelves in use.
  const SHELVES = {
    pantry: [["Pasta, rice and grains", ["pasta", "noodle", "grain", "potato", "legume"]], ["Bread and breakfast", ["bread", "cracker", "cereal", "spread"]],
      ["Baking and sugar", ["flour", "baking", "sugar", "dessert", "chocolate"]], ["Snacks and nuts", ["snack", "cookie", "sweets", "nut", "icecream"]],
      ["Oils, sauces and stock", ["oil", "sauce", "fat", "cream", "stock"]], ["Herbs and spices", ["herb", "spice"]],
      ["Tins and jars", []], ["Drinks", ["drink", "tea", "coffee", "water"]]],
    fridge: [["Cheese, butter and spreads", ["cheese", "fat", "spread"]], ["Yoghurt and desserts", ["yoghurt", "dessert"]],
      ["Meat, fish and tofu", ["meat", "fish", "tofu"]], ["Ready to cook", []], ["Vegetables and fruit", ["veg", "fruit"]]],
    freezer: [["Ice cream", ["icecream", "dessert"]], ["Fish and meat", ["fish", "meat", "tofu"]], ["Potatoes, vegetables and more", []]],
  };
  const FRIDGE_DOOR = new Set(["milk", "cream", "sauce", "drink", "egg"]);
  function openStore(store, btn) {
    if (S.openStore) return;
    S.openStore = store;
    btn.classList.add("open");
    if (motionOK()) setTimeout(() => openInside(store, btn), 300); else openInside(store, btn);
  }
  function openInside(store, btn) {
    const label = STORE_LABEL[store], lower = label.toLowerCase();
    openSheet({
      title: label, full: true, live: true, cls: "inside-sheet", from: btn.isConnected ? btn.getBoundingClientRect() : null, closeLabel: "Close the " + lower,
      onClose: () => { S.openStore = null; const d = $(`.door[data-store="${store}"]`); if (d) d.classList.remove("open"); },
      build(s) {
        const items = S.kitchen.products.map(food).filter((f) => f && storeOf(f) === store);
        const shelves = SHELVES[store].map(([name, cats]) => ({ name, cats, list: [] }));
        const inDoor = [];
        for (const f of items) {
          if (store === "fridge" && FRIDGE_DOOR.has(f.cat)) inDoor.push(f);
          else (shelves.find((x) => x.cats.includes(f.cat)) || shelves.find((x) => !x.cats.length)).list.push(f);
        }
        const prod = (f) => h("button", { class: "prod", "aria-label": f.short, onclick: () => openItem("food", f.id) }, itemIcon("food", f), h("span", { class: "nm", "aria-hidden": "true" }, f.short));
        const shelf = (x, cls) => h("section", x.list.length ? { class: "ish " + cls, "aria-label": x.name } : { class: "ish " + cls, "aria-hidden": "true" },
          h("h3", { class: "tag" }, x.name), h("div", { class: "row" }, x.list.map(prod)));
        const used = store === "pantry" ? shelves.filter((x) => x.list.length) : items.length ? shelves : [];
        const kind = store === "freezer" ? "basket" : store === "fridge" ? "glass" : "plank";
        const cav = h("div", { class: "cav" }, store === "fridge" ? h("div", { class: "lamp", "aria-hidden": "true" }) : null,
          used.length ? used.map((x, i) => shelf(x, (store === "fridge" && i === used.length - 1 ? "crisper" : kind) + (x.list.length ? "" : " unused")))
            : [h("div", { class: "ish blank " + kind, "aria-hidden": "true" }, h("div", { class: "row" })), h("p", { class: "inote" }, `Nothing in the ${lower} yet.`, h("br"), "Tap Add products and choose what you have."), h("div", { class: "ish blank " + kind, "aria-hidden": "true" }, h("div", { class: "row" }))]);
        put(s.body, h("div", { class: "inside " + store },
          store === "pantry" ? h("div", { class: "jamb l", "aria-hidden": "true" }) : null,
          cav,
          store === "fridge" ? h("div", { class: "doorin", role: "group", "aria-label": "Door shelves" }, inDoor.length ? inDoor.map(prod) : h("p", { class: "dnote" }, "Milk, cream and sauces stand in the door.")) : null,
          store === "pantry" ? h("div", { class: "jamb r", "aria-hidden": "true" }) : null));
        put(s.foot, h("button", { class: "btn grow", onclick: () => openCatalog("products", "kitchen") }, ui("plus"), "Add products"),
          h("button", { class: "btn primary grow", onclick: () => s.close() }, "Close the " + lower));
      },
    });
  }
  function openItem(kind, id) {
    const x = kind === "tool" ? toolById.get(id) : food(id);
    if (!x) return;
    const key = kind + ":" + id;
    openSheet({
      title: kind === "tool" ? x.name : x.short, live: true,
      build(s) {
        const ph = S.kitchen.photos[key];
        put(s.body, h("div", { style: "width:140px;height:140px;margin:0 auto;border-radius:18px;overflow:hidden" }, ph ? h("img", { src: assetUrl(ph), alt: "Your photo", style: "width:100%;height:100%;object-fit:cover" }) : h("div", { art: kind === "tool" ? ART.toolIcon(x) : ART.foodIcon(x), style: "width:100%;height:100%" })));
        if (kind === "food") put(s.body, h("p", { class: "muted", style: "text-align:center;margin-top:8px" }, x.name, h("br"), h("span", { class: "small" }, "Dutch: " + x.nl)));
        if (S.cap.assets) put(s.body, h("div", { class: "row", style: "justify-content:center;margin-top:14px" },
          h("button", { class: "btn", onclick: async () => { const up = await choosePhoto(); if (!up) return; const old = S.kitchen.photos[key]; S.kitchen.photos = { ...S.kitchen.photos, [key]: up.id }; persist("kitchen"); dropAsset(old); render(); refreshSheets(); } }, ui("camera"), ph ? "New photo" : "Add your photo"),
          ph ? h("button", { class: "btn", onclick: () => { const p = { ...S.kitchen.photos }; dropAsset(p[key]); delete p[key]; S.kitchen.photos = p; persist("kitchen"); render(); refreshSheets(); } }, "Use icon") : null));
        put(s.foot, h("button", { class: "btn danger grow", onclick: () => { toggleKitchen(kind, id, false); s.close(); } }, "Remove from kitchen"));
      },
    });
  }
  function toggleKitchen(kind, id, on) {
    const k = kind === "tool" ? "tools" : "products";
    const has = S.kitchen[k].includes(id);
    if (on === undefined) on = !has;
    if (on === has) return;
    S.kitchen[k] = on ? S.kitchen[k].concat(id) : S.kitchen[k].filter((x) => x !== id);
    if (!on && S.kitchen.photos[(kind === "tool" ? "tool:" : "food:") + id]) {
      const p = { ...S.kitchen.photos }; dropAsset(p[(kind === "tool" ? "tool:" : "food:") + id]); delete p[(kind === "tool" ? "tool:" : "food:") + id]; S.kitchen.photos = p;
    }
    persist("kitchen"); recheckQueues(); render(); refreshSheets(); userActed();
  }
  function openCatalog(tab, purpose) {
    let q = "", limit = 60;
    const search = h("input", { type: "search", placeholder: "Search tools and products", "aria-label": "Search", oninput: (e) => { q = e.target.value; limit = 60; sheet.refresh(); } });
    const segBox = h("div");
    const sheet = openSheet({
      title: purpose === "shopping" ? "Add to shopping list" : "Add to my kitchen", live: true,
      buildTop(s) { s.top.style.padding = "10px 18px 0"; put(s.top, search, segBox); },
      build(s) {
        segBox.replaceChildren(purpose === "shopping" ? h("div") : h("div", { class: "seg", style: "margin-top:8px", role: "group", "aria-label": "Catalogue" },
          h("button", { "aria-pressed": String(tab === "tools"), onclick: () => { tab = "tools"; limit = 60; s.refresh(); } }, "Tools"),
          h("button", { "aria-pressed": String(tab === "products"), onclick: () => { tab = "products"; limit = 60; s.refresh(); } }, "Products")));
        const words = V.tokens(q);
        const match = (txt) => { const t = " " + V.tokens(txt).join(" ") + " "; return words.every((w) => t.includes(" " + w) || t.includes(w)); };
        let rows;
        if (tab === "tools" && purpose !== "shopping") {
          rows = C.TOOLS.filter((t) => match(t.name)).map((t) => {
            const on = S.kitchen.tools.includes(t.id);
            return h("div", { class: "catrow" }, itemIcon("tool", t), h("div", { class: "nm" }, h("b", null, t.name)),
              h("button", { class: "iconbtn" + (on ? " on" : ""), "aria-pressed": String(on), "aria-label": (on ? "Remove " : "Add ") + t.name, onclick: () => toggleKitchen("tool", t.id) }, ui(on ? "check" : "plus")));
          });
        } else {
          const list = [...S.index.byId.values()].filter((f) => S.index.isAllowed(f.id) && f.id !== "water" && match([f.short, f.name, f.nl, ...(f.syn || [])].join(" ")));
          list.sort((a, b) => a.short.localeCompare(b.short));
          rows = list.slice(0, limit).map((f) => {
            const on = purpose === "shopping" ? S.shopping.items.some((x) => x.id === f.id && !x.ticked) : S.kitchen.products.includes(f.id);
            return h("div", { class: "catrow" }, itemIcon("food", f), h("div", { class: "nm" }, h("b", null, f.short), h("span", null, f.nl + (f.meal ? "" : " · not for meals"))),
              h("button", { class: "iconbtn" + (on ? " on" : ""), "aria-pressed": String(on), "aria-label": (on ? "Remove " : "Add ") + f.short, onclick: () => {
                if (purpose === "shopping") {
                  if (on) S.shopping.items = S.shopping.items.filter((x) => !(x.id === f.id && !x.ticked));
                  else S.shopping.items.push({ id: f.id, unit: f.unit, qty: 0, ticked: false, added: false, meals: [] });
                  persist("shopping"); render(); s.refresh();
                } else toggleKitchen("food", f.id);
              } }, ui(on ? "check" : "plus")));
          });
          if (list.length > limit) rows.push(h("button", { class: "btn block", style: "margin-top:10px", onclick: () => { limit += 100; s.refresh(); } }, `Show more (${list.length - limit})`));
          if (!list.length) rows.push(h("p", { class: "muted", style: "margin-top:12px" }, "No allowed product matches. Only foods from your FODMAP list can be added."));
        }
        put(s.body, h("div", { class: "catalog" }, ...rows));
      },
    });
    return sheet;
  }

  // ---------------------------------------------------------------- Foods (the list, approvals, dislikes)
  function openFoods() {
    let q = "", mode = "all", limit = 80;
    const search = h("input", { type: "search", placeholder: "Search in English or Dutch", "aria-label": "Search foods", oninput: (e) => { q = e.target.value; limit = 80; sheet.refresh(); } });
    const segBox = h("div");
    const sheet = openSheet({
      title: "Foods", full: true, live: true, closeLabel: "Back",
      buildTop(s) { s.top.style.padding = "10px 18px 0"; put(s.top, search, segBox); },
      build(s) {
        segBox.replaceChildren(h("div", { class: "seg", style: "margin-top:8px", role: "group", "aria-label": "Show" }, ...[["all", "All"], ["allowed", "Allowed"], ["not", "Not allowed"], ["mine", "Approved by me"], ["dislike", "Disliked"]].map(([k, t]) =>
          h("button", { "aria-pressed": String(mode === k), onclick: () => { mode = k; limit = 80; s.refresh(); } }, t))));
        const dis = new Set(S.profile.dislikes);
        const words = V.tokens(q);
        const list = [...S.index.byId.values()].filter((f) => {
          const allowed = S.index.isAllowed(f.id), mine = f.status !== "allowed" && allowed;
          if (mode === "allowed" && !allowed) return false;
          if (mode === "not" && allowed) return false;
          if (mode === "mine" && !mine) return false;
          if (mode === "dislike" && !dis.has(f.id)) return false;
          if (!words.length) return true;
          const t = " " + V.tokens([f.short, f.name, f.nl, ...(f.syn || [])].join(" ")).join(" ");
          return words.every((w) => t.includes(" " + w));
        }).sort((a, b) => a.short.localeCompare(b.short));
        if (mode === "all" && !q) put(s.body, h("div", { class: "note", style: "margin-bottom:10px" }, h("b", null, `${S.foods.counts.allowed} allowed, ${S.foods.counts.not_allowed} not allowed`), " in your FODMAP file. ",
          "Foods not in the file, and foods that are only safe in small amounts, are not allowed. You can approve one yourself."));
        put(s.body, ...list.slice(0, limit).map((f) => {
          const allowed = S.index.isAllowed(f.id), mine = f.status !== "allowed" && allowed;
          return h("button", { class: "catrow", style: "width:100%;background:none;border-left:0;border-right:0;border-top:0;text-align:left;cursor:pointer", onclick: () => openFood(f.id) },
            h("div", { class: "ic", art: ART.foodIcon(f) }), h("div", { class: "nm" }, h("b", null, f.short), h("span", null, f.nl)),
            dis.has(f.id) ? h("span", { class: "badge mine" }, "disliked") : null,
            h("span", { class: "badge " + (mine ? "mine" : allowed ? "allowed" : "not") }, mine ? "approved by you" : allowed ? "allowed" : "not allowed"));
        }));
        if (list.length > limit) put(s.body, h("button", { class: "btn block", style: "margin-top:10px", onclick: () => { limit += 200; s.refresh(); } }, `Show more (${list.length - limit})`));
        if (!list.length) put(s.body, h("p", { class: "empty" }, "Nothing found. A food that isn't in this list is not allowed."));
      },
    });
  }
  const REASON_TEXT = {
    file: "Listed as suitable in your FODMAP file.",
    file_rule: "Allowed by a rule in your FODMAP file (all unprocessed, unseasoned meat and fish).",
    file_limit_normal: "Listed as suitable in normal portions. The app keeps each serving under the cap.",
    small_amount_file: "Your FODMAP file says this is only safe in small amounts, so it is not allowed.",
    small_amount_candidate: "Possibly only safe in small amounts (the file doesn't say), so it is not allowed until you approve it.",
    unclear: "The Dutch name in the file was unclear to translate, so it is not allowed until you approve it.",
    not_in_file: "Not in your FODMAP file, so it is not allowed.",
    prompt: "Always allowed (water).",
  };
  function openFood(id) {
    openSheet({
      title: "Food", live: true,
      build(s) {
        const f = food(id); if (!f) return;
        const allowed = S.index.isAllowed(id), approved = S.profile.approvals[id] === true && f.status !== "allowed";
        const disliked = S.profile.dislikes.includes(id);
        s.setTitle(f.short);
        put(s.body, h("div", { class: "row" }, h("div", { style: "width:64px;height:64px", art: ART.foodIcon(f) }),
          h("div", { class: "grow" }, h("h2", null, f.name), h("p", { class: "muted" }, "Dutch: " + f.nl))),
          h("div", { class: "chips", style: "margin-top:10px" }, h("span", { class: "badge " + (approved ? "mine" : allowed ? "allowed" : "not") }, approved ? "approved by you" : allowed ? "allowed" : "not allowed"), f.meal ? null : h("span", { class: "chip" }, "not used in meals"), disliked ? h("span", { class: "badge mine" }, "disliked") : null),
          h("p", { style: "margin-top:10px" }, approved ? "You approved this for your meals. Without your approval it is not allowed. Why: " + (REASON_TEXT[f.reason] || "") : REASON_TEXT[f.reason] || ""),
          f.note ? h("p", { class: "small muted", style: "margin-top:6px" }, f.note) : null,
          f.cap ? h("p", { class: "small", style: "margin-top:6px" }, `Max per serving: ${f.cap.qty} ${f.cap.unit}.`) : null,
          (f.syn || []).length ? h("p", { class: "small muted", style: "margin-top:6px" }, "Also called: " + f.syn.slice(0, 12).join(", ")) : null);
        if ((f.src || []).length) put(s.body, h("div", { class: "section" }, h("h3", null, "In your FODMAP file"), ...f.src.slice(0, 30).map((x) => h("p", { class: "src" }, `${x[0]} · ${x[1]}`)),
          f.src.length > 30 ? h("p", { class: "small muted" }, `…and ${f.src.length - 30} more lines.`) : null));
        else put(s.body, h("div", { class: "section" }, h("p", { class: "src" }, "This food is not in the file.")));
        const acts = [];
        if (f.meal && allowed) acts.push(h("button", { class: "btn grow", onclick: () => toggleDislike(id) }, disliked ? "I like it again" : "I dislike this"));
        if (f.status !== "allowed") {
          if (approved) acts.push(h("button", { class: "btn danger grow", onclick: () => setApproval(id, false) }, "Remove approval"));
          else acts.push(h("button", { class: "btn grow", onclick: async () => {
            const ok = await ask({ title: `Approve ${f.short}?`, body: ["Only do this if you are sure it is safe for you.", "Claude may then use it in meals, and the safety check will accept it. You can remove the approval at any time."], ok: "Approve for my meals" });
            if (ok) setApproval(id, true);
          } }, "Approve for my meals"));
        }
        put(s.foot, ...acts);
      },
    });
  }
  function toggleDislike(id) {
    const d = new Set(S.profile.dislikes);
    if (d.has(id)) d.delete(id); else d.add(id);
    S.profile.dislikes = [...d]; persist("profile");
    toast(d.has(id) ? "It won't be proposed again" : "It can be proposed again");
    recheckQueues(); render(); refreshSheets(); userActed();
  }
  function setApproval(id, on) {
    const a = { ...S.profile.approvals };
    if (on) a[id] = true; else delete a[id];
    S.profile.approvals = a; persist("profile");
    lastApprovals = JSON.stringify(a);
    S.index = V.buildIndex(S.foods, a, C);
    toast(on ? "Approved for your meals" : "Approval removed");
    recheckQueues(); render(); refreshSheets(); userActed();
  }

  // ---------------------------------------------------------------- boot
  function safetyPopup() {
    ask({ title: "Before you start", body: [h("p", { style: "font-size:18px;line-height:1.4" }, POPUP_TEXT), h("p", { class: "small muted", style: "margin-top:10px" }, "Every meal is checked against your FODMAP list before you see it.")], ok: "Got it", cancel: false });
  }
  async function loadFoods() {
    S.foodsError = null; render();
    try {
      const r = await fetch("foods.json", { cache: "no-cache" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      S.foods = await r.json();
      S.index = V.buildIndex(S.foods, S.profile.approvals, C);
      lastApprovals = JSON.stringify(S.profile.approvals);
      recheckQueues();
    } catch (e) {
      console.error(e);
      S.foodsError = true;
    }
    render();
  }
  async function connect() {
    if (!S.cap.inClaude) { S.cap.ready = true; render(); return; }
    const use = (n) => Promise.resolve().then(() => window.claude.use(n)).catch(() => null);
    const [user, db, sample, assets] = await Promise.all([use("user"), use("db"), use("sample"), use("assets")]);
    Object.assign(S.cap, { user, db, sample, assets });
    let uid = null;
    try { uid = user ? await user.id() : null; } catch { uid = null; }
    S.cap.uid = uid;
    S.persist = !!(db && uid);
    S.cap.ready = true;
    if (S.persist) subscribeAll();
    else Object.keys(S.loaded).forEach((k) => (S.loaded[k] = true));
    render();
  }
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheets.length) sheets[sheets.length - 1].close(); });
  shell();
  render();
  safetyPopup();
  loadFoods();
  connect();
  window.__fodmapApp = { S, render }; // for the browser tests
})();
