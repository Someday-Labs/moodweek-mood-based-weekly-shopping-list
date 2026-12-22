import type { Aisle, Allergen, Ingredient, Meal, Mood } from "./types";

const i = (name: string, quantity: number, unit: string, aisle: Aisle): Ingredient => ({ name, quantity, unit, aisle });

const P: Aisle = "Produce";
const D: Aisle = "Dairy & Eggs";
const M: Aisle = "Meat & Fish";
const B: Aisle = "Bakery";
const S: Aisle = "Pantry";

function meal(
  id: string,
  name: string,
  moods: Mood[],
  flags: { v?: boolean; gf?: boolean },
  allergens: Allergen[],
  ingredients: Ingredient[],
): Meal {
  return { id, name, moods, vegetarian: !!flags.v, glutenFree: !!flags.gf, allergens, ingredients };
}

/** Hand-written library. Ingredients deliberately overlap so merging is visible. */
export const MEAL_LIBRARY: Meal[] = [
  meal("tomato-soup-grilled-cheese", "Tomato Soup & Grilled Cheese", ["cozy"], { v: true }, ["gluten", "dairy"], [
    i("tomato", 6, "", P), i("onion", 1, "", P), i("garlic", 2, "clove", P), i("olive oil", 1, "tbsp", S),
    i("bread", 4, "slice", B), i("cheddar", 120, "g", D), i("butter", 20, "g", D),
  ]),
  meal("chicken-noodle-soup", "Chicken Noodle Soup", ["cozy"], {}, ["gluten"], [
    i("chicken breast", 300, "g", M), i("egg noodles", 150, "g", S), i("carrot", 2, "", P), i("onion", 1, "", P),
    i("celery", 2, "stalk", P), i("garlic", 2, "clove", P),
  ]),
  meal("mushroom-risotto", "Mushroom Risotto", ["cozy", "calm"], { v: true, gf: true }, ["dairy"], [
    i("arborio rice", 200, "g", S), i("mushroom", 250, "g", P), i("onion", 1, "", P), i("garlic", 2, "clove", P),
    i("parmesan", 50, "g", D), i("butter", 20, "g", D), i("olive oil", 1, "tbsp", S),
  ]),
  meal("beef-stew", "Slow Beef Stew", ["cozy"], { gf: true }, [], [
    i("beef chuck", 500, "g", M), i("potato", 400, "g", P), i("carrot", 3, "", P), i("onion", 1, "", P),
    i("garlic", 3, "clove", P), i("olive oil", 1, "tbsp", S),
  ]),
  meal("mac-and-cheese", "Baked Mac & Cheese", ["cozy"], { v: true }, ["gluten", "dairy"], [
    i("pasta", 250, "g", S), i("cheddar", 200, "g", D), i("milk", 300, "ml", D), i("butter", 30, "g", D),
  ]),
  meal("lentil-dal", "Lentil Dal with Rice", ["cozy", "calm"], { v: true, gf: true }, [], [
    i("red lentils", 200, "g", S), i("basmati rice", 200, "g", S), i("onion", 1, "", P), i("garlic", 3, "clove", P),
    i("tomato", 2, "", P), i("spinach", 100, "g", P), i("olive oil", 1, "tbsp", S),
  ]),
  meal("chicken-stir-fry", "Chicken & Pepper Stir-fry", ["energized"], { gf: true }, [], [
    i("chicken breast", 350, "g", M), i("bell pepper", 2, "", P), i("broccoli", 200, "g", P), i("garlic", 2, "clove", P),
    i("tamari", 2, "tbsp", S), i("basmati rice", 200, "g", S),
  ]),
  meal("quinoa-power-bowl", "Quinoa Power Bowl", ["energized"], { v: true, gf: true }, [], [
    i("quinoa", 180, "g", S), i("chickpeas", 240, "g", S), i("spinach", 100, "g", P), i("avocado", 1, "", P),
    i("tomato", 2, "", P), i("olive oil", 1, "tbsp", S),
  ]),
  meal("greek-chickpea-salad", "Greek Chickpea Salad", ["energized", "calm"], { v: true, gf: true }, ["dairy"], [
    i("chickpeas", 240, "g", S), i("cucumber", 1, "", P), i("tomato", 3, "", P), i("feta", 100, "g", D),
    i("onion", 1, "", P), i("olive oil", 2, "tbsp", S),
  ]),
  meal("salmon-greens-rice", "Salmon with Greens & Rice", ["energized", "calm"], { gf: true }, ["fish"], [
    i("salmon fillet", 300, "g", M), i("basmati rice", 200, "g", S), i("broccoli", 200, "g", P), i("spinach", 100, "g", P),
    i("lemon", 1, "", P), i("olive oil", 1, "tbsp", S),
  ]),
  meal("veggie-omelette", "Veggie Omelette", ["energized"], { v: true, gf: true }, ["eggs", "dairy"], [
    i("egg", 6, "", D), i("spinach", 80, "g", P), i("bell pepper", 1, "", P), i("cheddar", 60, "g", D),
    i("butter", 10, "g", D),
  ]),
  meal("thai-peanut-noodles", "Thai Peanut Noodles", ["adventurous"], { v: true }, ["gluten", "nuts"], [
    i("rice noodles", 200, "g", S), i("peanut butter", 3, "tbsp", S), i("tamari", 2, "tbsp", S), i("bell pepper", 1, "", P),
    i("carrot", 2, "", P), i("garlic", 2, "clove", P), i("lime", 1, "", P),
  ]),
  meal("chicken-tikka-masala", "Chicken Tikka Masala", ["adventurous", "celebratory"], { gf: true }, ["dairy"], [
    i("chicken breast", 400, "g", M), i("yogurt", 150, "g", D), i("tomato", 4, "", P), i("onion", 1, "", P),
    i("garlic", 3, "clove", P), i("basmati rice", 200, "g", S),
  ]),
  meal("black-bean-tacos", "Black Bean Tacos", ["adventurous"], { v: true, gf: true }, [], [
    i("corn tortilla", 8, "", B), i("black beans", 400, "g", S), i("avocado", 1, "", P), i("tomato", 2, "", P),
    i("onion", 1, "", P), i("lime", 1, "", P),
  ]),
  meal("shakshuka", "Shakshuka", ["adventurous", "cozy"], { v: true, gf: true }, ["eggs"], [
    i("egg", 6, "", D), i("tomato", 5, "", P), i("bell pepper", 1, "", P), i("onion", 1, "", P),
    i("garlic", 3, "clove", P), i("olive oil", 1, "tbsp", S),
  ]),
  meal("beef-bulgogi-bowl", "Beef Bulgogi Bowl", ["adventurous"], {}, ["gluten"], [
    i("beef sirloin", 400, "g", M), i("soy sauce", 3, "tbsp", S), i("garlic", 3, "clove", P), i("carrot", 2, "", P),
    i("basmati rice", 200, "g", S), i("spinach", 100, "g", P),
  ]),
  meal("garden-veggie-pasta", "Garden Veggie Pasta", ["calm"], { v: true }, ["gluten"], [
    i("pasta", 250, "g", S), i("tomato", 3, "", P), i("zucchini", 2, "", P), i("garlic", 2, "clove", P),
    i("olive oil", 2, "tbsp", S), i("basil", 1, "bunch", P),
  ]),
  meal("baked-cod-potatoes", "Baked Cod with Lemon Potatoes", ["calm"], { gf: true }, ["fish"], [
    i("cod fillet", 350, "g", M), i("potato", 500, "g", P), i("lemon", 1, "", P), i("garlic", 2, "clove", P),
    i("olive oil", 2, "tbsp", S),
  ]),
  meal("roasted-veg-bowl", "Roasted Vegetable Bowl", ["calm"], { v: true, gf: true }, [], [
    i("sweet potato", 400, "g", P), i("zucchini", 1, "", P), i("bell pepper", 1, "", P), i("quinoa", 150, "g", S),
    i("olive oil", 2, "tbsp", S), i("chickpeas", 240, "g", S),
  ]),
  meal("steak-roasted-potatoes", "Steak & Roasted Potatoes", ["celebratory"], { gf: true }, [], [
    i("ribeye steak", 500, "g", M), i("potato", 600, "g", P), i("garlic", 3, "clove", P), i("butter", 30, "g", D),
    i("spinach", 100, "g", P),
  ]),
  meal("pesto-pasta-pine-nuts", "Pesto Pasta with Pine Nuts", ["celebratory"], { v: true }, ["gluten", "dairy", "nuts"], [
    i("pasta", 250, "g", S), i("basil", 2, "bunch", P), i("pine nuts", 40, "g", S), i("parmesan", 60, "g", D),
    i("garlic", 1, "clove", P), i("olive oil", 3, "tbsp", S),
  ]),
  meal("garlic-shrimp-pasta", "Lemon Garlic Shrimp Pasta", ["celebratory"], {}, ["gluten", "shellfish"], [
    i("pasta", 250, "g", S), i("shrimp", 300, "g", M), i("garlic", 4, "clove", P), i("lemon", 1, "", P),
    i("butter", 30, "g", D), i("olive oil", 1, "tbsp", S),
  ]),
  meal("stuffed-peppers", "Cheesy Stuffed Peppers", ["celebratory", "cozy"], { v: true, gf: true }, ["dairy"], [
    i("bell pepper", 4, "", P), i("basmati rice", 150, "g", S), i("black beans", 400, "g", S), i("cheddar", 120, "g", D),
    i("onion", 1, "", P), i("tomato", 2, "", P),
  ]),
  meal("caprese-polenta", "Caprese Polenta", ["celebratory", "calm"], { v: true, gf: true }, ["dairy"], [
    i("polenta", 200, "g", S), i("mozzarella", 200, "g", D), i("tomato", 4, "", P), i("basil", 1, "bunch", P),
    i("olive oil", 2, "tbsp", S), i("parmesan", 30, "g", D),
  ]),
  meal("almond-crusted-chicken", "Almond-crusted Chicken", ["celebratory", "energized"], { gf: true }, ["nuts", "eggs"], [
    i("chicken breast", 400, "g", M), i("almonds", 80, "g", S), i("egg", 1, "", D), i("broccoli", 200, "g", P),
    i("lemon", 1, "", P),
  ]),
];
