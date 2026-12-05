// Browser test at iPhone size against dist-mock/ (the page with the clearly labelled MOCK of sample/db/assets).
// Run: python3 tools/build_page.py --mock && node tests/e2e.js   (screenshots go to the folder in $SHOTS, if set)
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium, devices } = require("playwright");
const { start } = require("./serve.js");

const SHOTS = process.env.SHOTS || "";
const POPUP = "Foods that are FODMAP-safe only in small amounts are treated as not allowed. They won't appear in any meal.";
let step = 0;
async function shot(page, name) { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${String(++step).padStart(2, "0")}-${name}.png`) }); }
function ok(name) { console.log("  ✓ " + name); }

(async () => {
  const { server, port } = await start(path.join(__dirname, "..", "dist-mock"), 0);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 14"] });
  const page = await ctx.newPage();
  const errors = [];
  const logs = [];
  page.on("console", (m) => { logs.push(m.type() + ": " + m.text()); if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  const url = `http://127.0.0.1:${port}/`;
  const S = () => page.evaluate(() => { const s = window.__fodmapApp.S; return { meals: [...s.meals.values()], profile: s.profile, kitchen: s.kitchen, shopping: s.shopping, queue: s.queue }; });
  const mockDb = () => page.evaluate(() => JSON.parse(localStorage.getItem("__mockdb") || "{}"));
  try {
    await page.goto(url);
    // 1. pop-up on every open, with the exact text
    await page.getByRole("alertdialog").waitFor();
    assert.equal((await page.getByRole("alertdialog").locator("p").first().textContent()).trim(), POPUP);
    await shot(page, "popup");
    await page.getByRole("button", { name: "Got it" }).click();
    ok("safety pop-up shown with the exact text");

    // 2. kitchen: add tools and a product through the searchable catalogue; animals never block taps
    await page.getByRole("button", { name: "Kitchen" }).click();
    await page.getByRole("button", { name: "Add", exact: true }).click();
    const search = page.getByRole("searchbox", { name: "Search" });
    for (const [q, name] of [["hob", "Add Hob (stovetop)"], ["frying", "Add Frying pan"], ["oven", "Add Oven"], ["saucepan", "Add Saucepan"]]) {
      await search.fill(q);
      await page.getByRole("button", { name, exact: true }).click();
    }
    await page.getByRole("button", { name: "Products" }).click();
    await search.fill("baby potatoes");
    await page.getByRole("button", { name: "Add baby potatoes" }).click();
    await search.fill("eggs");
    assert.equal(await page.getByRole("button", { name: "Add eggs" }).count(), 0, "a not-allowed food must not be in the catalogue");
    await search.fill("");
    await page.getByRole("button", { name: "Close" }).click();
    const k = await S();
    assert.deepEqual(k.kitchen.tools.sort(), ["frying_pan", "hob", "oven", "saucepan"]);
    assert.deepEqual(k.kitchen.products, ["baby_potatoes"]);
    const anim = await page.evaluate(() => [...document.querySelectorAll(".animals svg")].map((s) => getComputedStyle(s).pointerEvents));
    assert.ok(anim.length >= 2 && anim.every((p) => p === "none"), "animals must not take taps");
    assert.ok(await page.locator(".animals svg.cat").count() && await page.locator(".animals svg.parrot").count());
    // a tap where the cat walks still reaches the kitchen underneath
    const tapOk = await page.evaluate(async () => {
      // the cat walks on the floor: scroll down to it, wait until it is on screen, then tap through its middle
      document.querySelector(".kitchen").scrollIntoView({ block: "end" });
      for (let i = 0; i < 80; i++) {
        const c = document.querySelector(".animals .cat").getBoundingClientRect();
        const x = c.x + c.width / 2, y = c.y + c.height / 2;
        if (x > 10 && x < innerWidth - 10 && y > 0 && y < innerHeight) { const el = document.elementFromPoint(x, y); return !!el && !el.closest(".animals"); }
        await new Promise((r) => setTimeout(r, 250));
      }
      return "cat never on screen";
    });
    assert.equal(tapOk, true, "tap under the cat must reach the kitchen, not the cat");
    await page.waitForTimeout(1200);
    await shot(page, "kitchen");
    // the pans stand on the hob; the fridge opens and shows the product on a shelf, and closes again
    assert.equal(await page.locator(".scene .thing.onhob").count(), 2, "the pans stand on the hob");
    assert.equal(await page.locator(".scene .ctr, .scene .rail").count(), 0, "no other tools, so no shelves of tools");
    await page.getByRole("button", { name: "Fridge, 1 product. Open it" }).click();
    const fridge = page.locator(".inside.fridge");
    await fridge.waitFor();
    assert.equal(await fridge.getByRole("button", { name: "baby potatoes" }).count(), 1, "the product is inside the fridge");
    await shot(page, "fridge");
    await page.getByRole("button", { name: "Close the fridge" }).first().click();
    await fridge.waitFor({ state: "detached" });
    assert.equal(await page.locator(".door.open").count(), 0, "the fridge door closes again");
    ok("kitchen: catalogue search, tools and products saved, pans on the hob, fridge opens and closes, cat and parrot don't block taps");

    // 3. Discover: meal type, first call from a clear action, unsafe idea thrown away
    await page.getByRole("button", { name: "Discover" }).click();
    await page.getByRole("button", { name: "Dinner" }).first().click();
    await page.getByRole("button", { name: "Show dinner ideas" }).click();
    await page.locator(".swipecard:not(.back)").waitFor();
    await shot(page, "card");
    const calls = await page.evaluate(() => window.__mock.calls);
    const prompt = calls[0].prompt;
    assert.match(prompt, /FOOD LIST/);
    assert.ok(!/\neggs:/.test(prompt) && !/\nalmonds:/.test(prompt) && !/\naviko_ras:/.test(prompt), "the prompt must only list allowed foods");
    assert.match(prompt, /\nhob: Hob/);
    const titles = await page.locator(".swipecard h2").allTextContents();
    assert.ok(titles.every((t) => !/garlic|onion/i.test(t)), "the unsafe mock idea must never be shown");
    await page.getByText(/failed the FODMAP check/).waitFor();
    ok("meals generated, checked, unsafe idea discarded unseen");

    // 4. heart, undo, heart by dragging, trash
    const first = await page.locator(".swipecard:not(.back) h2").textContent();
    await page.getByRole("button", { name: "Heart this meal" }).click();
    await page.waitForTimeout(500);
    assert.equal((await S()).meals.length, 1);
    await page.getByRole("button", { name: "Undo last swipe" }).click();
    await page.waitForTimeout(300);
    assert.equal(await page.locator(".swipecard:not(.back) h2").textContent(), first, "undo puts the card back");
    assert.equal((await S()).meals.length, 0, "undo removes the hearted meal");
    const box = await page.locator(".swipecard:not(.back)").boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + box.width / 2 + i * 22, box.y + box.height / 2 + 4);
    await page.mouse.up();
    await page.waitForTimeout(600);
    assert.equal((await S()).meals.length, 1, "drag right hearts the meal");
    const trashedTitle = await page.locator(".swipecard:not(.back) h2").textContent();
    await page.getByRole("button", { name: "Trash this meal" }).click();
    await page.waitForTimeout(600);
    const st = await S();
    assert.ok(st.profile.trashed.length >= 2, "trash is remembered");
    assert.ok(!Object.values(st.queue).flat().some((q) => q.meal.title === trashedTitle), "a trashed meal is not proposed again");
    ok("heart, undo (last swipe only), drag to heart, trash remembered");

    // 5. heart list (icon only, accessible label) and favourites by hand
    await page.getByRole("button", { name: "Hearted meals" }).click();
    await page.locator('.topbar h1[aria-label="Hearted meals"]').waitFor();
    assert.equal(((await page.locator(".topbar h1").textContent()) || "").trim(), "", "the heart list title is the icon only");
    assert.equal(await page.locator(".topbar h1").getAttribute("aria-label"), "Hearted meals");
    await page.locator(".mealrow").first().waitFor();
    await shot(page, "heart-list");
    await page.getByRole("button", { name: "Add to favourites" }).first().click();
    await page.getByRole("button", { name: "Remove from favourites" }).first().waitFor();
    await page.getByRole("button", { name: "Favourites", exact: true }).click();
    await page.locator(".mealrow").first().waitFor();
    assert.equal(await page.locator(".mealrow").count(), 1);
    await page.getByRole("button", { name: "Hearted meals" }).click();
    assert.equal(await page.locator(".mealrow").count(), 1, "a favourite stays in the heart list");
    ok("heart list labelled by icon, favourite added by hand and kept in the heart list");

    // 6. recipe page: steps and drawing written for the hearted meal, servings rescale
    await page.locator(".mealrow .open").first().click();
    await page.locator(".steps li").first().waitFor({ timeout: 8000 });
    await page.locator(".hero img").waitFor({ timeout: 8000 });
    const src = await page.locator(".hero img").getAttribute("src");
    assert.match(src, /^\/_blob\//, "the drawing is an asset shown through <img>");
    const svgInline = await page.locator(".hero > svg").count();
    assert.equal(svgInline, 0, "Claude's drawing is never inlined as markup");
    const stepCalls = await page.evaluate(() => window.__mock.calls.filter((c) => c.kind !== "meals").map((c) => c.kind));
    assert.ok(stepCalls.includes("steps") && stepCalls.includes("draw"), "steps and drawing are written only after hearting");
    const q1 = await page.locator(".ingr .q").first().textContent();
    await page.getByRole("button", { name: "More servings" }).click();
    const q2 = await page.locator(".ingr .q").first().textContent();
    assert.notEqual(q1, q2, "servings rescale quantities");
    assert.equal(parseFloat(q2), parseFloat(q1) * 2);
    await shot(page, "recipe");
    ok("recipe: steps and drawing saved, servings rescale (" + q1 + " → " + q2 + ")");

    // 7. cooking mode with a timer
    await page.getByRole("button", { name: "Start cooking" }).click();
    await page.getByText("Step 1 of").waitFor();
    await page.getByRole("button", { name: "Next step" }).click();
    const timerBtn = page.getByRole("button", { name: /Start a .* timer/ });
    if (await timerBtn.count()) {
      await timerBtn.click();
      await page.locator(".timer").first().waitFor();
      const t1 = await page.locator(".timer .tv").first().textContent();
      await page.waitForTimeout(1600);
      const t2 = await page.locator(".timer .tv").first().textContent();
      assert.notEqual(t1, t2, "the timer counts down");
    }
    await page.getByText(/use the iPhone Clock app/).waitFor();
    await shot(page, "cooking");
    await page.getByRole("button", { name: "Leave cooking mode" }).click();
    ok("cooking mode with a running timer and the iPhone Clock hint");

    // 8. shopping list: choose items, kitchen items start unticked, ticking adds to the kitchen
    await page.getByRole("button", { name: "Shopping list", exact: true }).click();
    const checks = page.locator(".sheet .check");
    const n = await checks.count();
    assert.ok(n >= 2);
    const states = await page.locator(".sheet .check input").evaluateAll((els) => els.map((e) => [e.closest(".check").textContent, e.checked]));
    for (const [txt, on] of states) if (/in your kitchen/.test(txt)) assert.equal(on, false, "items already in the kitchen start unticked");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await page.getByRole("button", { name: "Back" }).click();
    await page.getByRole("button", { name: "Shopping" }).click();
    const item = page.locator(".shop li").first();
    const itemName = await item.locator(".nm b").textContent();
    await item.locator("input").check();
    await page.waitForTimeout(200);
    const after = await S();
    const fid = after.shopping.items.find((x) => x.ticked).id;
    assert.ok(after.kitchen.products.includes(fid), "ticked shopping items go to the kitchen");
    await shot(page, "shopping");
    ok("shopping list: ticked '" + itemName + "' went into the kitchen");

    // 9. cooked it: note, without moving the meal
    await page.getByRole("button", { name: "Hearted meals" }).click();
    await page.locator(".mealrow .open").first().click();
    await page.getByRole("button", { name: "Cooked it" }).click();
    await page.locator(".sheet textarea").fill("Lovely, more herbs next time");
    await page.getByRole("button", { name: "Save" }).click();
    await page.getByText(/Lovely, more herbs next time/).waitFor();
    await page.getByRole("button", { name: "Back" }).click();
    assert.equal(await page.locator(".mealrow").count(), 1, "cooked meal stays in the list");
    ok("cooked it with a note, the meal stays where it is");

    // 10. filters are checked in code
    await page.getByRole("button", { name: "Discover" }).click();
    await page.getByRole("button", { name: /^Filters/ }).click();
    await page.getByRole("group", { name: "Total time" }).getByRole("button", { name: "15 min" }).click();
    await page.getByRole("button", { name: "Done" }).click();
    await page.waitForTimeout(1500);
    const q = (await S()).queue.dinner;
    assert.ok(q.every((x) => x.view.times.total <= 15), "every waiting card fits the time filter");
    const lastPrompt = await page.evaluate(() => window.__mock.calls.filter((c) => c.kind === "meals").pop().prompt);
    assert.match(lastPrompt, /Total time at most 15 minutes/);
    await shot(page, "filtered");
    ok("filters: cards re-checked in code (" + q.length + " waiting) and sent to Claude");

    // 11. usage limit: generation stops with a message, saved meals still work, no automatic retry
    await page.evaluate(() => { window.__mock.mode = "usage_limit"; });
    const before = await page.evaluate(() => window.__mock.calls.length);
    // trash cards until the queue runs low, which asks Claude for more (one automatic batch per action at most)
    for (let i = 0; i < 8 && await page.getByRole("button", { name: "Trash this meal" }).isEnabled() && !(await page.getByText(/usage limit/).count()); i++) {
      await page.getByRole("button", { name: "Trash this meal" }).click();
      await page.waitForTimeout(700);
    }
    if (!(await page.getByText(/usage limit/).count())) {
      const btn = page.getByRole("button", { name: /Try again|Show dinner ideas/ });
      if (await btn.count()) await btn.click();
    }
    await page.getByText(/reached your Claude usage limit/).waitFor({ timeout: 5000 });
    await page.waitForTimeout(1500);
    const afterCalls = await page.evaluate(() => window.__mock.calls.length);
    assert.ok(afterCalls - before <= 1, "no automatic retry after the usage limit (" + (afterCalls - before) + " calls)");
    await shot(page, "usage-limit");
    await page.getByRole("button", { name: "Hearted meals" }).click();
    await page.getByText(/hidden by your filters/).waitFor();
    ok("saved lists use the same filters (the 25-minute meal is hidden by 'Total 15 min')");
    await page.getByRole("button", { name: "Change filters" }).click();
    await page.getByRole("button", { name: "Clear all" }).click();
    await page.getByRole("button", { name: "Done" }).click();
    await page.locator(".mealrow .open").first().click();
    await page.locator(".steps li").first().waitFor();
    await page.getByRole("button", { name: "Back" }).click();
    await page.evaluate(() => { window.__mock.mode = "normal"; });
    ok("usage limit: clear message, saved recipe still opens, no retry loop");

    // 12. foods list: approve and remove approval
    await page.getByRole("button", { name: /Foods list/ }).click();
    await page.getByRole("searchbox", { name: "Search foods" }).fill("eggs");
    await page.locator(".sheet .catrow", { hasText: "eggs" }).first().click();
    await page.getByRole("button", { name: "Approve for my meals" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Approve for my meals" }).click();
    await page.waitForTimeout(300);
    assert.equal((await S()).profile.approvals.eggs, true);
    await shot(page, "food-approved");
    await page.getByRole("button", { name: "Remove approval" }).click();
    await page.waitForTimeout(300);
    assert.equal((await S()).profile.approvals.eggs, undefined);
    await page.getByRole("button", { name: "Close" }).click();
    await page.getByRole("button", { name: "Back" }).click();
    ok("foods: approve and remove approval, saved in db");

    // 13. a saved meal that no longer passes the check is hidden when opened (list changes apply to old meals)
    await page.evaluate(() => {
      const db = JSON.parse(localStorage.getItem("__mockdb"));
      const key = Object.keys(db).find((k) => k.includes("/meals/"));
      const bad = JSON.parse(JSON.stringify(db[key]));
      bad.id = "mbadmeal"; bad.meal.ingredients.push({ id: "eggs", qty: 1, unit: "pcs" });
      db[key.replace(/[^/]+$/, "mbadmeal")] = bad;
      localStorage.setItem("__mockdb", JSON.stringify(db));
    });

    // 14. reload: data comes back from db (new phone = same db), pop-up again
    await page.waitForTimeout(600);
    await page.reload();
    await page.getByRole("alertdialog").waitFor();
    await page.getByRole("button", { name: "Got it" }).click();
    await page.getByRole("button", { name: "Hearted meals" }).click();
    await page.locator(".mealrow").first().waitFor();
    assert.equal(await page.locator(".mealrow:not(.blocked)").count(), 1, "hearted meal restored from db");
    assert.equal(await page.locator(".mealrow.blocked").count(), 1, "the unsafe saved meal is hidden");
    assert.equal(await page.getByText(/eggs/i).count(), 0, "nothing of the hidden meal is shown");
    await shot(page, "after-reload");
    const db = await mockDb();
    assert.ok(Object.keys(db).every((p) => p.startsWith("data/users/mock-user-1/")), "all data under the private per-user path");
    ok("reload restores everything from db; old meal re-checked and hidden; private path only");

    assert.deepEqual(errors, [], "no console errors");
    ok("no console errors");
    console.log("\nAll browser checks passed.");
  } catch (e) {
    await shot(page, "FAILED");
    console.error(e);
    console.error("console errors:", errors);
    console.error("console log:", logs.slice(-15).join("\n"));
    console.error("app state:", await page.evaluate(() => JSON.stringify({ jobs: [...window.__fodmapApp.S.jobs.state.entries()], meals: [...window.__fodmapApp.S.meals.values()] })).catch(() => "?"));
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
