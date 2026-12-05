# FODMAP Meals

A private meal-idea app for one person on an iPhone. Claude makes breakfast, lunch, dinner and snack ideas, and every meal is checked in code against the FODMAP shopping guide before you see it. You swipe ideas to keep or bin them, and you can then cook from them, shop for them and keep a kitchen of your tools and products.

**Open it:** https://claude.ai/artifact/7RBw49fMHFyLv1q5ZvFLY8 (private: only you can open it, while signed in to claude.ai).

It runs inside claude.ai as an artifact. It uses only your normal Claude subscription: no API key, server, hosting or paid service.

## How to open it on your iPhone

1. Open the link above on your iPhone, in Safari or in the Claude app. Sign in with the same Claude account you use now.
2. A pop-up explains that foods which are FODMAP-safe only in small amounts are treated as not allowed. Tap **Got it**. It shows every time the app opens.
3. Tap **Kitchen** (bottom bar), then **Add**, and add the tools you have, such as hob, frying pan, saucepan and oven. Meals that need a tool you don't have are never proposed. The kitchen starts empty on purpose.
4. Tap **Discover**, choose **Breakfast**, **Lunch**, **Dinner** or **Snack**, and tap **Show … ideas**. The first time, claude.ai asks whether this page may use Claude, and notes that this counts toward your usage limits. Tap **Allow use of Claude**.
5. Swipe right (or tap the heart) to keep a meal and left (or tap the bin) to drop it. **Undo** brings back your last swipe.
6. Kept meals are under the **red heart** tab. After you keep a meal, Claude writes its full steps and a drawing, once, and saves them. Tap the star to add a meal to **Favourites**.

A shortcut that may work: in Safari, tap Share → Add to Home Screen. I could not test this.

## Things to do before you rely on it

- **Read `FODMAP-REVIEW.md`.** It lists every food I was unsure about. Unsure means not allowed. Some everyday basics are not in the guide, so they are **not allowed** until you approve them: eggs, plain rice, and most fresh vegetables and fruit. This makes the meals fairly samey. To approve a food, open the app, tap **Foods** (top right), search for it, open it and tap **Approve for my meals**. Section 2 of the review file explains this and a second way.
- **Keep paid extra usage switched off** in your claude.ai account settings. Then, when you reach your plan's limit, the app simply says so and stops making new meals. Your saved meals, recipes, kitchen and shopping list keep working. The app never offers anything paid.
- **Make the GitHub repository private if you can.** It is public now. I kept the PDF and its full text out of it, but `data/foods.json` still quotes the guide's product lines.

## What works

All of this was tested in a browser at iPhone size, against a test stand-in for Claude and storage:

- **Safety:**
  - The pop-up, with the exact sentence, on every open.
  - Claude chooses ingredients only by id from the allowed list.
  - The page throws away any meal with an unknown or disallowed food, or a title, step or tip that names one (synonyms and Dutch names included).
  - Saved meals are checked again whenever they are opened. A meal that no longer passes shows as "Hidden meal".
- **Discover:**
  - Ideas are made 5 at a time and fetched ahead.
  - Filters are checked in code: total, active, oven and waiting time, season, and "Don't wanna leave the house". So are kitchen tools and dislikes.
  - The app says why when nothing fits.
  - Heart, trash and undo of the last swipe work. Trashed meals don't come back.
- **Saved meals:**
  - Hearted meals sit in a list marked by a red heart icon, grouped by meal type. Favourites are added by hand and stay in the heart list.
  - "Cooked it" saves a note and lets you tick what is used up; the meal stays where it is.
  - You can remove a meal.
- **Recipe:**
  - Ingredients and steps, with total, active, oven and waiting time; the total accounts for steps that overlap.
  - A "Start a day ahead" label, and seasons.
  - Servings (default 1) rescale every quantity.
  - The Claude drawing is shown as an image; you can replace it with your own photo.
- **Cooking mode:** step by step with timers while the app is open. For long waits, use the iPhone Clock app.
- **Shopping list:**
  - Add a recipe's ingredients and choose which ones go on the list; quantities follow servings.
  - Things already in your kitchen start unticked.
  - Ticking an item adds it to the kitchen.
- **Kitchen:**
  - A drawn Italian kitchen with a wall cupboard, a counter, a hob, an oven and a fridge-freezer.
  - Your tools appear in it: pans on the hob, utensils on a rail, the rest on the counter. A "+3 ›" tag shows when more stand further along.
  - Tap the cupboard, fridge or freezer: the door swings open and you see your products on its shelves.
  - A searchable catalogue of 40 tools and every allowed product, each with an icon, and your own photos.
  - A cat walks and hops and a parrot flies; neither blocks taps.
- **Your data:**
  - Everything is saved in your private claude.ai storage for this app, pictures included, so signing in on a new phone brings it all back.
  - Nothing important lives only in the browser.
- **Usage limit:** a clear message, no retry loop, and saved things keep working.

I also checked the published page in claude.ai's own artifact viewer:
- It loads with no errors and loads the food list.
- It connects to Claude and to storage.
- It shows claude.ai's permission dialog on the first "Show ideas" tap.
- It handles an unusable answer with a "Try again" message.

## What I could not test

- **Real answers from Claude.** In this build session the app's Claude calls went to a test stand-in. I don't know yet how good the ideas are, or how many fail the strict FODMAP check. In a trial with realistic answers, 2 of 5 passed. The check rejects loose words like "potato", "cream" or "berries" on purpose.
- **The Claude app on a real iPhone:**
  - touch swiping
  - the permission dialog
  - taking or choosing photos
  - the timer sound, and keeping the screen awake
  - the animals' smoothness
  - dark mode
- **Storage across two devices.** Saving and reloading works, but not across two real phones.
- **Usage counting.** How much of your plan each batch uses.

## For developers

- `npm test`: unit tests for the validator, the prompts and the checks on Claude's answers, including attempts to sneak disallowed foods in.
- `npm run e2e`: builds a **MOCK** version (`dist-mock/`, with a banner saying so) and runs the browser test at iPhone 14 size.
- `npm run build`: rebuilds the food list and review from the PDF and builds `dist/`. This needs `source/Boodschappenboek FODMAP-2022-0.1.pdf`, which is not in the repository. Run `python3 tools/parse_pdf.py` first.
- `python3 tools/build_page.py`: builds only `dist/index.html` and `dist/foods.json`, which are the two files that are published.
- Read `DECISIONS.md` for every choice I made, and `design.md` for the design (exported from your claude.ai doc "FODMAP Meal App Design").
