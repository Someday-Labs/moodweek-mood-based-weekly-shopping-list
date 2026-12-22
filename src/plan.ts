import { isAllowed, type MealProvider } from "./provider";
import { DAYS, type Day, type DietSettings, type Mood, type Plan, type PlannedDay } from "./types";

export const NO_MEAL_MESSAGE =
  "No meals match your diet and allergy settings for this mood. Try another mood or relax a setting.";

function mealIds(plan: Plan, except?: Day): string[] {
  return DAYS.flatMap((d) => (d !== except && plan[d]?.meal ? [plan[d]!.meal!.id] : []));
}

/**
 * Ask the provider, then re-validate: whatever the provider returns, a meal that
 * violates the settings is never accepted. Prefers meals not already in the week;
 * falls back to repeats (but never `hardExclude`) if that is all that is left.
 */
async function pick(
  provider: MealProvider,
  mood: Mood,
  settings: DietSettings,
  preferExclude: string[],
  hardExclude: string[],
): Promise<PlannedDay> {
  for (const exclude of [[...new Set([...preferExclude, ...hardExclude])], hardExclude]) {
    const s = await provider.suggest({ mood, settings, excludeMealIds: exclude });
    if (s && isAllowed(s.meal, settings) && !hardExclude.includes(s.meal.id)) {
      return { mood, meal: s.meal, reason: s.reason };
    }
  }
  return { mood, meal: null, reason: NO_MEAL_MESSAGE };
}

/** One meal per day that has a mood; days without a mood are skipped. */
export async function generatePlan(
  moods: Partial<Record<Day, Mood>>,
  settings: DietSettings,
  provider: MealProvider,
): Promise<Plan> {
  const plan: Plan = {};
  for (const day of DAYS) {
    const mood = moods[day];
    if (!mood) continue;
    plan[day] = await pick(provider, mood, settings, mealIds(plan), []);
  }
  return plan;
}

/** Set (or clear, with null) one day's mood; other days are untouched. */
export async function setDayMood(
  plan: Plan,
  day: Day,
  mood: Mood | null,
  settings: DietSettings,
  provider: MealProvider,
): Promise<Plan> {
  const next: Plan = { ...plan };
  if (!mood) {
    delete next[day];
    return next;
  }
  next[day] = await pick(provider, mood, settings, mealIds(plan, day), []);
  return next;
}

/**
 * Replace one day's meal with a different one. Only that day changes. If the
 * only allowed meal is the one already shown, the plan is returned unchanged.
 */
export async function swapDay(plan: Plan, day: Day, settings: DietSettings, provider: MealProvider): Promise<Plan> {
  const current = plan[day];
  if (!current) return plan;
  const hard = current.meal ? [current.meal.id] : [];
  const picked = await pick(provider, current.mood, settings, mealIds(plan, day), hard);
  if (!picked.meal) return current.meal && isAllowed(current.meal, settings) ? plan : { ...plan, [day]: picked };
  return { ...plan, [day]: picked };
}

/** After settings change: keep meals that are still allowed, replace the rest. */
export async function applySettings(plan: Plan, settings: DietSettings, provider: MealProvider): Promise<Plan> {
  let next: Plan = { ...plan };
  for (const day of DAYS) {
    const p = next[day];
    if (!p) continue;
    if (p.meal && isAllowed(p.meal, settings)) continue;
    next = { ...next, [day]: await pick(provider, p.mood, settings, mealIds(next, day), []) };
  }
  return next;
}
