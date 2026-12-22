# Task: MoodWeek: mood-based weekly shopping list

Build a small web app for home cooks where you pick a mood for each day of the week, get one meal per day with a one-line reason, and see one combined shopping list grouped by aisle. Meal generation sits behind a fake provider, so no real LLM or network is needed.

## Build
1. Set up a TypeScript web app (Vite or plain Node server with static page) with one run command and a test runner
2. Define types for Mood, DietSettings, Meal with structured ingredients (name, quantity, unit, aisle), and Plan
3. Write a MealProvider interface and a fake provider with a hand-written meal library tagged by mood, diet and allergens
4. Write plan logic: generate a meal per chosen day, filter by diet and allergy settings, and swap one day to a different meal
5. Write shopping list logic: merge duplicate ingredients by normalized name and unit, sum quantities, and group by aisle
6. Build the week view UI: mood picker per day with the five moods, meal card with reason, and a Swap button per day
7. Build the shopping list UI: aisle groups with checkboxes whose checked state persists
8. Add diet and allergy settings (vegetarian, gluten-free, nut allergy) applied to every generation and swap
9. Save and restore settings, plan and checked items in localStorage, and show a short wellness disclaimer
10. Add tests for filtering, swapping, merging and aisle grouping, then update the README

## Include
- Fake provider named FakeMealProvider behind the MealProvider interface, with a README note on where a real LLM would plug in
- At least 20 sample meals covering all five moods and each diet flag, with overlapping ingredients so merging is visible
- Ingredient quantities are structured numbers with units, not free text
- Days with no mood chosen are skipped in the plan and the list
- Swap never returns the meal currently shown for that day when an alternative exists
- Meals that violate any active diet or allergy setting are never returned, and a clear message shows if none are left
- Disclaimer text: comfort and fun suggestions, not medical or allergy advice
- A single command such as npm run dev starts the app, and npm test runs the tests

## Out of scope
- Real LLM calls, API keys, or a backend proxy
- Mood logging and learning over time
- Calorie and macro tracking
- Restaurant search or ordering
- Accounts, sync, or native mobile apps
- Pantry tracking and store price comparison
- Inputs beyond mood such as ingredients on hand or time available
- Recipe instructions or detailed cooking steps

## Acceptance checks
- npm test passes, covering diet filtering, swap, ingredient merging and aisle grouping
- Run the single documented command, pick moods for several days, and see one meal with a reason per chosen day
- Pressing Swap on one day changes only that day's meal and updates the shopping list
- The shopping list shows shared ingredients merged with summed quantities, grouped by aisle, with working checkboxes
- Turning on nut allergy, vegetarian or gluten-free removes violating meals from the plan and the list
- Reloading the page restores the plan, settings and checked items, and the disclaimer is visible

_Written by the Build Planner (plan.task/1) from the proposal for 2026-12-14-mood-based-meal-planner._
