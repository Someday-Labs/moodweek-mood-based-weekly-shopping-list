# MoodWeek

Pick a mood for each day of the week, get one meal per day with a one-line reason, and see one combined shopping list grouped by aisle. A spike: everything runs in the browser, no LLM or network.

## Run it

```sh
npm install
npm run dev     # opens the app at http://localhost:5173
npm test        # 15 unit tests (Vitest)
npm run build   # typecheck + production build
```

## What works

- Pick one of five moods (cozy, energized, adventurous, calm, celebratory) per day; click the active mood again to clear the day. Days without a mood are skipped in the plan and the list.
- Each chosen day shows a meal card with a one-line reason and a **Swap** button. Swap changes only that day and never returns the meal currently shown (unless it is the only allowed option, in which case it stays). Meals are spread across the week when possible.
- The shopping list merges ingredients by normalized name and unit, sums quantities, groups by aisle, and has checkboxes.
- Vegetarian, gluten-free and nut-allergy toggles apply to every pick, swap and mood change, and replace meals already planned that now violate them. If nothing is left for a mood, the card shows a clear message.
- Settings, plan and checked items are saved in localStorage and restored on reload. The disclaimer ("Comfort and fun suggestions, not medical or allergy advice.") is shown in the footer.

## Where a real LLM plugs in

`src/provider.ts` defines `MealProvider.suggest({ mood, settings, excludeMealIds })`. `FakeMealProvider` (`src/fakeProvider.ts`) implements it against a hand-written library (`src/meals.ts`, 25 meals). To use an LLM, implement `MealProvider` (prompt with the mood and settings, return a structured meal and reason) and change the one line `new FakeMealProvider()` in `src/main.ts`. Plan logic re-validates every result with `isAllowed`, so a model cannot slip a violating meal into the plan. Keep the API key on a backend, not in the browser.

## What's faked

- Meal "generation": a random pick from 25 fixed meals. The reason is one canned sentence per mood, not tailored to the meal.
- Ingredient quantities are fixed per meal (roughly 2 servings) with no scaling.
- Diet and allergen tags are hand-written, not verified. The app gives no real allergy guarantee.

## Next steps

1. A real `MealProvider` behind a small backend proxy, with schema validation of the model's output.
2. Meal-specific reasons and servings scaling.
3. Unit conversion in merging (g/kg, ml/l) and a "copy/print list" action.
4. A UI-level test (Playwright or jsdom) for the click flows; only logic is tested now.
5. More diets/allergens (dairy-free, shellfish) and a bigger library.

## License

PolyForm Strict 1.0.0 (see `LICENSE`): noncommercial use only, and no changes or redistribution. The code is public so its checks can run, not for reuse.
