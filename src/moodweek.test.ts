import { describe, expect, it } from "vitest";
import { FakeMealProvider } from "./fakeProvider";
import { MEAL_LIBRARY } from "./meals";
import { generatePlan, NO_MEAL_MESSAGE, applySettings, setDayMood, swapDay } from "./plan";
import { isAllowed, type MealProvider } from "./provider";
import { buildShoppingList, normalizeName } from "./shopping";
import { loadState, saveState } from "./storage";
import { DEFAULT_SETTINGS, MOODS, type DietSettings, type Meal, type Plan } from "./types";

const provider = new FakeMealProvider();
const s = (o: Partial<DietSettings>): DietSettings => ({ ...DEFAULT_SETTINGS, ...o });

describe("meal library", () => {
  it("has 20+ meals covering all moods and each diet flag", () => {
    expect(MEAL_LIBRARY.length).toBeGreaterThanOrEqual(20);
    for (const m of MOODS) expect(MEAL_LIBRARY.some((x) => x.moods.includes(m))).toBe(true);
    expect(MEAL_LIBRARY.some((x) => x.vegetarian)).toBe(true);
    expect(MEAL_LIBRARY.some((x) => x.glutenFree)).toBe(true);
    expect(MEAL_LIBRARY.some((x) => x.allergens.includes("nuts"))).toBe(true);
  });
});

describe("diet filtering", () => {
  it("isAllowed respects each setting", () => {
    const nutty = MEAL_LIBRARY.find((m) => m.allergens.includes("nuts"))!;
    const meaty = MEAL_LIBRARY.find((m) => !m.vegetarian)!;
    const glutenous = MEAL_LIBRARY.find((m) => !m.glutenFree)!;
    expect(isAllowed(nutty, s({ nutAllergy: true }))).toBe(false);
    expect(isAllowed(meaty, s({ vegetarian: true }))).toBe(false);
    expect(isAllowed(glutenous, s({ glutenFree: true }))).toBe(false);
    expect(isAllowed(nutty, DEFAULT_SETTINGS)).toBe(true);
  });

  it("never plans a violating meal, across all moods and combinations", async () => {
    const all = Object.fromEntries(["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => [d, MOODS[i]]));
    for (const mask of [1, 2, 3, 4, 5, 6, 7]) {
      const settings = s({ vegetarian: !!(mask & 1), glutenFree: !!(mask & 2), nutAllergy: !!(mask & 4) });
      for (let n = 0; n < 20; n++) {
        const plan = await generatePlan(all, settings, provider);
        for (const p of Object.values(plan)) if (p.meal) expect(isAllowed(p.meal, settings)).toBe(true);
      }
    }
  });

  it("rejects a misbehaving provider that returns a violating meal", async () => {
    const meat = MEAL_LIBRARY.find((m) => !m.vegetarian)!;
    const bad: MealProvider = { suggest: async () => ({ meal: meat, reason: "x" }) };
    const plan = await generatePlan({ Mon: "cozy" }, s({ vegetarian: true }), bad);
    expect(plan.Mon?.meal).toBeNull();
    expect(plan.Mon?.reason).toBe(NO_MEAL_MESSAGE);
  });

  it("shows a message when nothing is left", async () => {
    const only: Meal[] = [MEAL_LIBRARY.find((m) => !m.vegetarian && m.moods.includes("cozy"))!];
    const plan = await generatePlan({ Tue: "cozy" }, s({ vegetarian: true }), new FakeMealProvider(only));
    expect(plan.Tue).toEqual({ mood: "cozy", meal: null, reason: NO_MEAL_MESSAGE });
  });

  it("skips days with no mood", async () => {
    const plan = await generatePlan({ Mon: "calm", Wed: "cozy" }, DEFAULT_SETTINGS, provider);
    expect(Object.keys(plan).sort()).toEqual(["Mon", "Wed"]);
  });

  it("applySettings replaces meals that become disallowed and keeps the rest", async () => {
    let plan: Plan = await generatePlan({ Mon: "adventurous", Tue: "celebratory", Wed: "cozy" }, DEFAULT_SETTINGS, provider);
    const settings = s({ vegetarian: true, nutAllergy: true });
    plan = await applySettings(plan, settings, provider);
    for (const p of Object.values(plan)) expect(isAllowed(p.meal!, settings)).toBe(true);
  });
});

describe("swap", () => {
  it("changes only the chosen day and never returns the current meal", async () => {
    for (let n = 0; n < 30; n++) {
      const plan = await generatePlan({ Mon: "cozy", Tue: "cozy", Wed: "energized" }, DEFAULT_SETTINGS, provider);
      const next = await swapDay(plan, "Tue", DEFAULT_SETTINGS, provider);
      expect(next.Tue!.meal!.id).not.toBe(plan.Tue!.meal!.id);
      expect(next.Mon).toBe(plan.Mon);
      expect(next.Wed).toBe(plan.Wed);
    }
  });

  it("respects settings and keeps the meal when there is no alternative", async () => {
    const settings = s({ vegetarian: true, glutenFree: true, nutAllergy: true });
    let plan = await generatePlan({ Fri: "celebratory" }, settings, provider);
    for (let n = 0; n < 10; n++) {
      plan = await swapDay(plan, "Fri", settings, provider);
      expect(isAllowed(plan.Fri!.meal!, settings)).toBe(true);
    }
    const one = new FakeMealProvider([MEAL_LIBRARY.find((m) => m.moods.includes("calm"))!]);
    const p1 = await generatePlan({ Mon: "calm" }, DEFAULT_SETTINGS, one);
    expect(await swapDay(p1, "Mon", DEFAULT_SETTINGS, one)).toBe(p1);
  });

  it("setDayMood clears a day", async () => {
    const plan = await generatePlan({ Mon: "calm" }, DEFAULT_SETTINGS, provider);
    expect(await setDayMood(plan, "Mon", null, DEFAULT_SETTINGS, provider)).toEqual({});
  });
});

describe("shopping list", () => {
  const meal = (id: string, ings: Meal["ingredients"]): Meal => ({
    id, name: id, moods: ["calm"], vegetarian: true, glutenFree: true, allergens: [], ingredients: ings,
  });

  it("merges by normalized name and unit, sums quantities, groups by aisle", () => {
    const plan: Plan = {
      Mon: { mood: "calm", reason: "", meal: meal("a", [
        { name: "Tomato", quantity: 2, unit: "", aisle: "Produce" },
        { name: "Pasta", quantity: 250, unit: "g", aisle: "Pantry" },
        { name: "Milk", quantity: 300, unit: "ml", aisle: "Dairy & Eggs" },
      ]) },
      Wed: { mood: "calm", reason: "", meal: meal("b", [
        { name: " tomatoes ", quantity: 3, unit: "", aisle: "Produce" },
        { name: "pasta", quantity: 100, unit: "grams", aisle: "Pantry" },
        { name: "Milk", quantity: 1, unit: "tbsp", aisle: "Dairy & Eggs" },
      ]) },
      Fri: { mood: "calm", reason: "No meal", meal: null },
    };
    const groups = buildShoppingList(plan);
    expect(groups.map((g) => g.aisle)).toEqual(["Produce", "Dairy & Eggs", "Pantry"]);
    const find = (name: string, unit: string) => groups.flatMap((g) => g.items).find((i) => i.name === name && i.unit === unit);
    expect(find("tomato", "")?.quantity).toBe(5);
    expect(find("pasta", "g")?.quantity).toBe(350);
    // same name, different unit stays separate
    expect(find("milk", "ml")?.quantity).toBe(300);
    expect(find("milk", "tbsp")?.quantity).toBe(1);
  });

  it("real library plans merge shared ingredients and skip empty days", async () => {
    const plan = await generatePlan({ Mon: "cozy", Tue: "cozy", Thu: "calm" }, DEFAULT_SETTINGS, provider);
    const items = buildShoppingList(plan).flatMap((g) => g.items);
    const total = Object.values(plan).reduce((n, p) => n + p.meal!.ingredients.length, 0);
    expect(items.length).toBeLessThan(total); // overlap (onion, garlic, ...) merged
    expect(new Set(items.map((i) => i.key)).size).toBe(items.length);
  });

  it("normalizes plurals", () => {
    expect(normalizeName("Tomatoes")).toBe("tomato");
    expect(normalizeName("Berries")).toBe("berry");
    expect(normalizeName("Asparagus")).toBe("asparagus");
  });
});

describe("storage", () => {
  it("round-trips settings, plan and checked items", async () => {
    const mem = new Map<string, string>();
    const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const settings = s({ nutAllergy: true });
    const plan = await generatePlan({ Mon: "cozy", Sat: "celebratory" }, settings, provider);
    saveState({ settings, plan, checked: { "onion|": true } }, store);
    expect(loadState(store)).toEqual({ settings, plan, checked: { "onion|": true } });
  });

  it("returns null for corrupt data", () => {
    expect(loadState({ getItem: () => "{nope", setItem: () => {} })).toBeNull();
  });
});
