# Decisions

Choices I made without asking, as the build prompt told me to. Where the prompt and `design.md` differ, the prompt wins.

## Inputs

- **design.md was not in the folder.** I used your claude.ai doc "FODMAP Meal App Design" (revision 53) and exported it to `design.md`. I removed the byline with your name, because this GitHub repository is public.
- **The FODMAP file** is the only source for food status. Everything about it, including every doubtful entry, is in `FODMAP-REVIEW.md`.
- **The PDF stays out of the repository.** It and the text taken from it (`source/` and `data/source-lines.json`) are listed in `.gitignore`, because the repository is public and the file belongs to its publisher. The derived food list (`data/foods.json`) is committed, because the app and the tests need it. To rebuild the list, put the PDF in `source/` and run `python3 tools/parse_pdf.py`, then `npm run build`.

## FODMAP safety

- **The food list:** 500 entries, 392 allowed and 108 not allowed. 372 of the allowed foods can go in meals; the others are drinks, sweets, ice cream and similar. A food on neither list is not allowed. A food that is low FODMAP only in small amounts is not allowed. Doubtful translations are not allowed. Basics the file does not mention (eggs, plain rice, fresh vegetables) are listed in the review as not allowed. I did not add any of them.
- **Normal-portion limits.** When the file says "normal portions" (for example 2 to 3 slices of bread), the food stays allowed with a cap per serving, set at the lower number. The validator rejects a meal that goes over the cap. These caps are listed in section 4 of the review.
- **Approving a food:** you do this in the app (Foods → open a food → Approve for my meals). The approval is stored in your private `db` data, so it survives a new phone. Editing `data/foods.json` and rebuilding also works. Both ways are explained in section 2 of the review.
- **How the AI's answer is checked.** A tool schema can hold at most 4 KB, too small for an enum of 372 ids. So the AI gets a JSON format and the allowed list grouped as `id: name | unit | max`. The page then checks every answer in code. Any unknown or disallowed id rejects the whole meal.
- **Text check (strict on purpose):**
  - Titles, descriptions, steps and tips are scanned for every disallowed name and synonym, in English and Dutch, plus a blocklist of loose food words such as "berries", "jam", "seeds" and "fruit". The blocklist enforces "a food on neither list is not allowed".
  - Bare words that could mean a disallowed variant are also rejected: "potato" (which kind?), "cream", "milk", "rice", "pasta", "tomato". The AI is told to use exact short names such as "lemon juice" or "lactose-free milk".
  - A safe variant passes only as its own allowed entry. Example: "onion-free stock" passes because it is an allowed entry, so its name is not rejected for containing "onion".
  - This strictness throws away some good ideas. In a test with realistic Claude-style answers, 2 of 5 passed. That is why each batch asks for 5 meals.
- **Steps refer to ingredients as `[[id]]`**, and the page shows the names. Every listed ingredient must be used, and steps may not use an ingredient that is not listed.
- **When the check runs:** at generation, when steps are written, and every time a saved meal is opened or the lists are shown. A saved meal that no longer passes, for example after you remove an approval, is shown as "Hidden meal" without its contents.
- **The safety pop-up** shows on every app open with the exact sentence from the prompt.

## Using Claude (`sample`) and costs

- **Only `sample` is used.** No API key, server, paid service or paid library. Fonts come from Google Fonts, which is free and allowed by the artifact rules.
- **Consent comes from a clear first action.** Choosing Breakfast, Lunch, Dinner or Snack on Discover is the first call. After that, the app fetches more only when fewer than 2 cards are waiting. It makes at most one automatic batch per thing you do, and only after a call has worked in this visit.
- **What each call makes:**
  - A batch is 5 meals with title, ingredients, tools, times and seasons, but no steps.
  - Steps and the drawing are written only for hearted meals, one job at a time, each tried once, and saved.
- **Call settings:** `modelTier: "default"`, `fast: false`, `cache: false`. These do not switch to anything paid. Whether a call counts toward your plan limit is decided by claude.ai.
- **Usage limit:** the app says so, stops generating and never retries by itself. Saved meals, recipes, the kitchen and the shopping list keep working. Other errors (rate limit, refusal, unreadable answer, signed out) show a short message and a Try again button. Nothing retries in a loop.
- **Claude has no memory,** so every call sends:
  - the rules and the allowed food list (minus your dislikes)
  - your kitchen tools and filters
  - recent titles to avoid repeats

## Discover, swiping and lists

- **Generated a few at a time.** 5 meals are generated per call, and more are fetched when fewer than 2 are waiting. When filters, kitchen tools or dislikes change, the waiting cards are checked again in code; cards that no longer fit are dropped and new ones are requested.
- **Filters, tools, dislikes, meal type and "Don't wanna leave the house" are checked in code** on each meal, not only asked of Claude.
  - "Don't wanna leave the house" means every ingredient is in your kitchen; water always counts as present.
  - Season "Any" shows everything. Picking a season shows meals that fit it.
- **When there is nothing to show,** the app says why: the filter, missing tools, dislikes, ideas that failed the FODMAP check, or repeats.
- **Undo** restores only the last swipe. Trashed meals are remembered by title and ingredient set (the newest 1200), so they are not proposed again.
- **The heart list** is labelled only with a red heart icon (`aria-label="Hearted meals"`). You add favourites by hand from a recipe or the heart list, and a favourite stays in the heart list. "Cooked it" never moves a meal.
- **The saved lists use the same filters as Discover** (time, season, "Don't wanna leave the house"), as design.md says. Kitchen tools and dislikes do **not** hide saved meals, because you chose those meals yourself. The recipe marks tools you don't have. A note says how many meals the filters hide.

## Recipe page and cooking

- **Times.** Each step has active minutes, passive minutes, a kind (prep, cook, oven, wait) and the steps it depends on. Total time is the longest path through those dependencies (and never less than the active time), so steps can overlap. Oven time counts only oven steps. Waiting time counts only passive steps of kind "wait" (rising, chilling, marinating).
- **"Start a day ahead"** shows when one hands-off wait (marinating, chilling, soaking, rising) is 6 hours or more.
- **Servings** start at 1 (range 1 to 12) and rescale every quantity, including the quantities shown in cooking mode and on the shopping list.
- **Cooking mode** goes step by step with timers that run while the page is open, plus a short beep. It asks to keep the screen awake, and says to use the iPhone Clock app for long waits. There are no notifications.

## Pictures

- **Swipe cards** show a simple drawn placeholder. It is made in the page, with colours from the meal's ingredient groups and a motif per meal type.
- **Claude drawings, hearted meals only:**
  - design.md says each meal gets a drawing, but the prompt limits this to hearted meals to save usage. The prompt wins.
  - The drawing is SVG. It is checked in code: no text, scripts, styles, links or animation. It is stored as an asset and shown only through `<img>`.
  - If assets are not available, the checked SVG text is stored in `db` and still shown only through `<img>`, using a blob URL.
- **Your own photo** can replace the drawing. Photos are scaled to at most 1600 px and stored in `assets`.

## Kitchen and shopping

- **The kitchen** starts empty (design.md: no pre-filled kitchen). The catalogue offers 40 tools and every allowed food. Not-allowed foods are not offered.
- **The kitchen is one drawing** of an Italian country kitchen, original SVG:
  - a sage wall cupboard, an arched window with hills and cypresses, painted plates, soft majolica tiles and a marble counter
  - a gas hob and an oven, drawn only when you have them
  - a butter-yellow fridge with the freezer below
  - in dark mode the same kitchen in the evening, with the moon and stars in the window
- **Tools are drawn where they would be in a real kitchen:**
  - Up to two pans stand on the hob.
  - Whisk, grater, peeler, sieve, thermometer, skewers, frying pan, wok and saucepan hang from a brass rail.
  - Everything else stands on the counter, at a size that matches the room.
  - When more tools stand on the counter or the rail than fit, it scrolls sideways. A small tag such as "+3 ›" says how many more there are; tapping it slides along.
  - Tap a tool to add your own photo of it (it then shows in a little frame) or to remove it.
- **Products are behind doors.** The cupboard, fridge and freezer show how many products are inside. Tap one: the door swings open and the inside fills the screen.
  - Whether a product goes in the cupboard, fridge or freezer depends on where the file's product belongs.
  - Inside, products are sorted onto shelves by food group. The fridge has shelves for cheese, butter and spreads; yoghurt and desserts; meat, fish and tofu; ready to cook; a crisper drawer for vegetables and fruit; and milk, cream, sauces and eggs in the door. The freezer has three baskets. The cupboard shows only the shelves in use.
  - Tap a product to add your own photo or to remove it.
- **The animals** are a cat (walks across the floor to its bowl and hops) and a parrot (flies between the top of the fridge and the window sill).
  - Their layers have `pointer-events: none`, so taps go through them.
  - With "reduce motion" on they move slower but stay, since design.md leaves out any off switch. Doors then open without swinging or zooming.
- **The shopping list:**
  - Items are grouped by cupboard, fridge and freezer, with the brands the file lists.
  - Ingredients you already have start unticked.
  - Ticking an item adds it to the kitchen; unticking removes it again, but only if the tick added it.
  - After "Cooked it" you can tick what is used up, which removes it from the kitchen.

## Data and backup

- **Everything that must last is in `db` under `data/users/<your id>/`:**
  - `profile`: approvals, dislikes, trashed meals and filters
  - `kitchen`
  - `shopping`
  - `profile/meals/<id>`: one document per saved meal, with steps, notes and the cooked log
- **Pictures are in `assets`,** and `db` stores their ids.
- **localStorage is not used.** Signing in to claude.ai on a new phone restores everything. There is no separate export file.
- **Writes:** one write at a time per document, only when something changed, 250 ms after the last change. Waiting writes are flushed when the page is hidden. A failed write is retried once.

## Testing

- **Unit tests** (`npm test`, 30 tests) cover the validator, the prompts and the answer checks. This includes attempts to slip disallowed foods in through synonyms, spelling tricks, steps, titles and tips.
- **Checked in claude.ai's artifact viewer** after publishing. The page loads, connects to `user`, `db`, `sample` and `assets`, shows the permission dialog on the first "Show ideas" tap, and logs no errors. claude.ai only lets a page move focus right after a tap, so dialogs take focus only then; the opening pop-up is not focused automatically.
- **The browser test** (`npm run e2e`) runs the page at iPhone 14 size against a clearly labelled MOCK of `sample`, `db`, `user` and `assets`. The mock lives in `tests/mock-claude.js` and is shown with a "MOCK MODE" banner. It is never part of the published page. It also opens the fridge, finds the product inside and closes it again.
