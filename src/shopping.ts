import { AISLES, DAYS, type Aisle, type Plan } from "./types";

export interface ShoppingItem {
  /** Stable key (normalized name + unit); used to persist checked state. */
  key: string;
  name: string;
  quantity: number;
  unit: string;
  aisle: Aisle;
}

export interface AisleGroup {
  aisle: Aisle;
  items: ShoppingItem[];
}

const UNIT_ALIASES: Record<string, string> = {
  gram: "g", grams: "g", g: "g",
  milliliter: "ml", milliliters: "ml", ml: "ml",
  tablespoon: "tbsp", tablespoons: "tbsp", tbsp: "tbsp",
  teaspoon: "tsp", teaspoons: "tsp", tsp: "tsp",
  cloves: "clove", slices: "slice", stalks: "stalk", bunches: "bunch",
};

export function normalizeUnit(unit: string): string {
  const u = unit.trim().toLowerCase();
  return UNIT_ALIASES[u] ?? u;
}

/** Lowercase, collapse spaces, and singularize simple plurals ("Tomatoes" -> "tomato"). */
export function normalizeName(name: string): string {
  const n = name.trim().toLowerCase().replace(/\s+/g, " ");
  if (/(ss|us)$/.test(n)) return n;
  if (/ies$/.test(n)) return n.slice(0, -3) + "y";
  if (/(o|ch|sh|x)es$/.test(n)) return n.slice(0, -2);
  if (/s$/.test(n)) return n.slice(0, -1);
  return n;
}

/**
 * Merge duplicate ingredients (same normalized name and unit), sum quantities,
 * and group by aisle. Days without a meal contribute nothing.
 */
export function buildShoppingList(plan: Plan): AisleGroup[] {
  const merged = new Map<string, ShoppingItem>();
  for (const day of DAYS) {
    const meal = plan[day]?.meal;
    if (!meal) continue;
    for (const ing of meal.ingredients) {
      const unit = normalizeUnit(ing.unit);
      const key = `${normalizeName(ing.name)}|${unit}`;
      const existing = merged.get(key);
      if (existing) existing.quantity += ing.quantity;
      else merged.set(key, { key, name: ing.name.trim().toLowerCase(), quantity: ing.quantity, unit, aisle: ing.aisle });
    }
  }
  return AISLES.map((aisle) => ({
    aisle,
    items: [...merged.values()].filter((it) => it.aisle === aisle).sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((g) => g.items.length > 0);
}

export function formatQuantity(item: Pick<ShoppingItem, "quantity" | "unit">): string {
  const q = Math.round(item.quantity * 100) / 100;
  return item.unit ? `${q} ${item.unit}` : `${q}`;
}
