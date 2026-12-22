import { MEAL_LIBRARY } from "./meals";
import { isAllowed } from "./provider";
import { DAYS, DEFAULT_SETTINGS, MOODS, type DietSettings, type Mood, type Plan } from "./types";

export interface SavedState {
  settings: DietSettings;
  plan: Plan;
  checked: Record<string, true>;
}

const KEY = "moodweek:v1";

type KV = Pick<Storage, "getItem" | "setItem">;

/** The plan is stored as meal ids and rehydrated from the library on load. */
export function saveState(s: SavedState, store: KV = localStorage): void {
  const plan: Record<string, { mood: Mood; mealId: string | null; reason: string }> = {};
  for (const d of DAYS) {
    const p = s.plan[d];
    if (p) plan[d] = { mood: p.mood, mealId: p.meal?.id ?? null, reason: p.reason };
  }
  try {
    store.setItem(KEY, JSON.stringify({ settings: s.settings, plan, checked: s.checked }));
  } catch {
    /* storage full or unavailable: the app still works, it just won't persist */
  }
}

/** Returns null if nothing usable is saved. Tolerates corrupt data. */
export function loadState(store: KV = localStorage): SavedState | null {
  try {
    const raw = store.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const settings: DietSettings = {
      vegetarian: data.settings?.vegetarian === true,
      glutenFree: data.settings?.glutenFree === true,
      nutAllergy: data.settings?.nutAllergy === true,
    };
    const plan: Plan = {};
    for (const d of DAYS) {
      const p = data.plan?.[d];
      if (!p || !MOODS.includes(p.mood)) continue;
      const meal = MEAL_LIBRARY.find((m) => m.id === p.mealId) ?? null;
      // Drop meals that no longer satisfy the saved settings (e.g. library edited).
      plan[d] = meal && isAllowed(meal, settings) ? { mood: p.mood, meal, reason: String(p.reason) } : { mood: p.mood, meal: null, reason: String(p.reason) };
    }
    const checked: Record<string, true> = {};
    for (const k of Object.keys(data.checked ?? {})) if (data.checked[k]) checked[k] = true;
    return { settings: { ...DEFAULT_SETTINGS, ...settings }, plan, checked };
  } catch {
    return null;
  }
}
