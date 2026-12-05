<!-- Exported from the claude.ai doc "FODMAP Meal App Design" (revision 53) on 2026-12-05. The build prompt asked for design.md; this doc is used as design.md. See DECISIONS.md. -->

# FODMAP Meal App Design

Dec 5, 2026

The app gives new ideas for breakfast, lunch, dinner and snacks, and every meal is FODMAP-proof. Only you will use it, on an iPhone, signed in to Claude, with no costs beyond your subscription. It will be an artifact, a page inside Claude; "app" is a working name.

## To decide

These points are open, and the proposals are not part of the design yet.

1. **Small amounts.** Some foods are only safe in small amounts: [ripe banana is low FODMAP at 35 g but high in larger servings](https://fodmapeveryday.com/what-is-a-low-fodmap-serving-size/). Decided: they are on the not-allowed list, and a pop-up says so.
2. **Form.** Decided: an artifact. It needs no server or API key, and saves your data with it.
3. **Running costs.** Decided: no extra costs. New meals count toward your plan's usage limits.
4. **Unlisted ingredients.** Proposal: anything on neither list counts as not allowed.
5. **Kitchen stock.** Proposal: the kitchen records whether you have a product, not how much. Water always counts as present.
6. **Keeping the kitchen current.** Proposal: bought items are added to the kitchen, and after cooking you remove what is used up. Items you already have start unticked on the shopping list.
7. **Lists after cooking.** Decided: hearted meals are in Heart, and only you add them to Favourites. Cooking a meal does not move it.
8. **Nothing to show.** Proposal: when no meal can be made, the app says why, such as a filter or a missing tool.
9. **Backup contents.** Proposal: also back up saved meals, notes, kitchen and photos, not only favourites.

## FODMAP rule

A meal never contains anything that is not FODMAP-proof. Your FODMAP document, added during development, sets what that means.

- An ingredient is either allowed or not allowed. Foods that are low FODMAP only in small amounts count as not allowed. A pop-up says this every time the app opens.
- The app checks every meal against the list before showing it.
- Steps use only the meal's listed ingredients.
- Packaged products name the safe version, such as stock without onion or garlic.
- A picture may not match the meal exactly, so the ingredient list is what counts.

## Swiping and recipes

The app proposes one meal at a time, and you decide by swiping.

### Discover

- Choose breakfast, lunch, dinner or snack.
- AI creates every proposed meal on the spot, and no person reviews it first. Each meal gets a drawing made by Claude, which you can replace with your own photo.
- Swipe to the heart to save it, or to the trashcan to delete it. Then the next meal appears.
- Undo goes back to your last swipe.
- Filters apply here, and meals with disliked ingredients are never proposed.
- A meal is only proposed if your kitchen has the tools it needs.

### Recipe page

Opening a saved meal shows:

- All ingredients and detailed steps
- Total time, active preparation time, oven time and waiting time, such as rising or refrigerating
- A "start a day ahead" label when needed
- The number of servings, which you can change to rescale quantities

Total time is not simply the sum of the other times, because steps can overlap.

## Saved meals and filters

Hearted meals are saved under breakfast, lunch, dinner and snack.

### Lists

- **Heart:** meals you gave a heart. In the app this list is labelled with a red heart icon, not the word.
- **Favourites:** meals you add yourself from Heart, so good ones are easy to find

"Cooked it" marks a meal as made and lets you add a note, without moving it. You can also remove any saved meal.

### Filters

The same filters work in Discover and in the saved lists:

- Total preparation time
- Active preparation time
- Oven time
- Waiting time
- Season
- **Don't wanna leave the house:** only meals whose ingredients are all in your kitchen

## Kitchen

The kitchen shows the tools and food products you have at home, drawn as an Italian kitchen.

- It has a cupboard with shelves and a kitchen counter.
- You search for a tool or product and add it. It then appears on the counter or a shelf.
- Tools decide which meals can be proposed. Products matter for "Don't wanna leave the house".
- You can add your own photos to make it personal. They have no effect on meals.
- You can add animals, such as a cat or a parrot, that walk, jump or fly around.

## Shopping, cooking, dislikes and backup

- **Shopping list:** add a recipe's ingredients and choose which ones go on the list, because some may already be at home. Quantities follow the number of servings.
- **Cooking mode:** takes you through the steps with timers and reminders. Timers work only while the app is open, so use the iPhone's Clock for long waits.
- **Dislikes:** list ingredients you don't like, and meals with them are never proposed.
- **Backup:** your favourites survive a new phone.

## Not included

These are left out of the design:

- A "not today" button, and opening details from the swipe card
- Portion sizes
- Separate settings per FODMAP group, since there is one yes/no list
- Allergy and vegetarian settings
- A pre-filled basic kitchen
- An off switch or later release for animals and decoration
