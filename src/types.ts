export const MOODS = ["cozy", "energized", "adventurous", "calm", "celebratory"] as const;
export type Mood = (typeof MOODS)[number];

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = (typeof DAYS)[number];

export const AISLES = ["Produce", "Dairy & Eggs", "Meat & Fish", "Bakery", "Pantry", "Frozen"] as const;
export type Aisle = (typeof AISLES)[number];

export type Allergen = "nuts" | "gluten" | "dairy" | "eggs" | "fish" | "shellfish";

export interface DietSettings {
  vegetarian: boolean;
  glutenFree: boolean;
  nutAllergy: boolean;
}

export const DEFAULT_SETTINGS: DietSettings = { vegetarian: false, glutenFree: false, nutAllergy: false };

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string; // e.g. "g", "ml", "tbsp", "" for countable items
  aisle: Aisle;
}

export interface Meal {
  id: string;
  name: string;
  moods: Mood[];
  /** Diet tags: true means the meal is safe for that diet. */
  vegetarian: boolean;
  glutenFree: boolean;
  /** Allergens the meal contains (nut allergy excludes "nuts"). */
  allergens: Allergen[];
  ingredients: Ingredient[];
}

export interface PlannedDay {
  mood: Mood;
  meal: Meal | null; // null when nothing satisfies the settings
  reason: string;
}

/** Days with no mood chosen are simply absent. */
export type Plan = Partial<Record<Day, PlannedDay>>;

export interface Suggestion {
  meal: Meal;
  reason: string;
}
