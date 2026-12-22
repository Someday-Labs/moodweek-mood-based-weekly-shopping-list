import type { DietSettings, Meal, Mood, Suggestion } from "./types";

export interface SuggestRequest {
  mood: Mood;
  settings: DietSettings;
  /** Meal ids the provider should not return (already planned / currently shown). */
  excludeMealIds: string[];
}

/**
 * The seam where meal generation plugs in. A real LLM-backed provider would
 * implement this: build a prompt from `mood` + `settings`, ask the model for a
 * structured meal + one-line reason, and return it. Callers re-validate the
 * result against the diet settings, so a misbehaving model cannot leak a
 * violating meal into the plan.
 */
export interface MealProvider {
  /** Resolves to null when no suitable meal exists. */
  suggest(req: SuggestRequest): Promise<Suggestion | null>;
}

/** A meal is allowed only if it satisfies every active diet / allergy setting. */
export function isAllowed(meal: Meal, s: DietSettings): boolean {
  if (s.vegetarian && !meal.vegetarian) return false;
  if (s.glutenFree && (!meal.glutenFree || meal.allergens.includes("gluten"))) return false;
  if (s.nutAllergy && meal.allergens.includes("nuts")) return false;
  return true;
}
