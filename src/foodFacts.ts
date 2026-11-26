// Per-food knowledge: which store aisle a food lives in and roughly how many
// days it keeps in the fridge or pantry once bought.
//
// The scan pipeline only gives a coarse category ("protein"), and a single
// number per category is wrong in both directions: chicken keeps ~2 days and
// eggs ~4 weeks, yet both used to get the same estimate. Expiry dates drive
// "use it soon", the meal planner's urgency ordering, and "what should I cook
// right now", so a better guess here sharpens all three.
//
// Same spirit as seedRecipes.ts: name-based heuristics, no nutrition API,
// documented as an approximation. Numbers follow common USDA FoodKeeper-style
// refrigerator/pantry guidance, rounded.

export interface FoodFact {
  category: string; // one of CATEGORIES values, used as the store aisle
  days: number;     // typical shelf life after purchase
}

// Multi-word terms win over single words through longest-match (see
// lookupFood): "peanut butter" beats "butter", "coconut milk" beats "milk",
// "tomato paste" beats "tomato", "soy sauce" beats nothing it shouldn't.
export const FOOD_FACTS: Record<string, FoodFact> = {
  // ---- produce
  asparagus: { category: 'produce', days: 4 },
  avocado: { category: 'produce', days: 4 },
  banana: { category: 'produce', days: 5 },
  berries: { category: 'produce', days: 4 },
  strawberries: { category: 'produce', days: 4 },
  blueberries: { category: 'produce', days: 7 },
  raspberries: { category: 'produce', days: 3 },
  broccoli: { category: 'produce', days: 5 },
  carrot: { category: 'produce', days: 21 },
  celery: { category: 'produce', days: 14 },
  cilantro: { category: 'produce', days: 5 },
  parsley: { category: 'produce', days: 7 },
  basil: { category: 'produce', days: 5 },
  rosemary: { category: 'produce', days: 10 },
  cucumber: { category: 'produce', days: 7 },
  eggplant: { category: 'produce', days: 7 },
  garlic: { category: 'produce', days: 90 },
  ginger: { category: 'produce', days: 21 },
  grape: { category: 'produce', days: 7 },
  lemon: { category: 'produce', days: 21 },
  lime: { category: 'produce', days: 21 },
  orange: { category: 'produce', days: 21 },
  apple: { category: 'produce', days: 30 },
  lettuce: { category: 'produce', days: 5 },
  spinach: { category: 'produce', days: 5 },
  kale: { category: 'produce', days: 6 },
  cabbage: { category: 'produce', days: 21 },
  mushroom: { category: 'produce', days: 6 },
  onion: { category: 'produce', days: 30 },
  potato: { category: 'produce', days: 30 },
  'red pepper': { category: 'produce', days: 7 },
  'bell pepper': { category: 'produce', days: 7 },
  'green pepper': { category: 'produce', days: 7 },
  tomato: { category: 'produce', days: 6 },
  zucchini: { category: 'produce', days: 6 },

  // ---- meat, seafood, eggs, tofu
  chicken: { category: 'protein', days: 2 },
  'ground beef': { category: 'protein', days: 2 },
  'ground turkey': { category: 'protein', days: 2 },
  'ground lamb': { category: 'protein', days: 2 },
  beef: { category: 'protein', days: 3 },
  steak: { category: 'protein', days: 4 },
  pork: { category: 'protein', days: 3 },
  'pork chop': { category: 'protein', days: 4 },
  turkey: { category: 'protein', days: 3 },
  lamb: { category: 'protein', days: 4 },
  salmon: { category: 'protein', days: 2 },
  fish: { category: 'protein', days: 2 },
  shrimp: { category: 'protein', days: 2 },
  bacon: { category: 'protein', days: 7 },
  ham: { category: 'protein', days: 5 },
  sausage: { category: 'protein', days: 3 },
  tofu: { category: 'protein', days: 7 },

  // ---- dairy & eggs
  egg: { category: 'dairy', days: 28 },
  milk: { category: 'dairy', days: 7 },
  cheese: { category: 'dairy', days: 21 },
  parmesan: { category: 'dairy', days: 60 },
  'cream cheese': { category: 'dairy', days: 14 },
  yogurt: { category: 'dairy', days: 14 },
  'greek yogurt': { category: 'dairy', days: 14 },
  butter: { category: 'dairy', days: 60 },
  cream: { category: 'dairy', days: 10 },
  'sour cream': { category: 'dairy', days: 14 },

  // ---- frozen
  'ice cream': { category: 'frozen', days: 60 },

  // ---- pantry & baking
  bread: { category: 'pantry', days: 6 },
  tortilla: { category: 'pantry', days: 14 },
  'taco shell': { category: 'pantry', days: 180 },
  pasta: { category: 'pantry', days: 365 },
  noodle: { category: 'pantry', days: 365 },
  rice: { category: 'pantry', days: 365 },
  oat: { category: 'pantry', days: 365 },
  granola: { category: 'pantry', days: 180 },
  cracker: { category: 'pantry', days: 180 },
  crouton: { category: 'pantry', days: 180 },
  flour: { category: 'pantry', days: 240 },
  sugar: { category: 'pantry', days: 730 },
  'brown sugar': { category: 'pantry', days: 730 },
  cornstarch: { category: 'pantry', days: 730 },
  'chocolate chip': { category: 'pantry', days: 365 },
  'vanilla extract': { category: 'pantry', days: 730 },
  honey: { category: 'pantry', days: 730 },
  'peanut butter': { category: 'pantry', days: 180 },
  'olive oil': { category: 'pantry', days: 365 },
  oil: { category: 'pantry', days: 365 },
  lentil: { category: 'pantry', days: 365 },
  'canned beans': { category: 'pantry', days: 730 },
  'canned chickpeas': { category: 'pantry', days: 730 },
  chickpea: { category: 'pantry', days: 365 },
  'coconut milk': { category: 'pantry', days: 730 },
  'tomato paste': { category: 'pantry', days: 540 },
  'tomato sauce': { category: 'pantry', days: 540 },
  broth: { category: 'pantry', days: 365 },
  stock: { category: 'pantry', days: 365 },
  'coffee grounds': { category: 'pantry', days: 150 },
  coffee: { category: 'pantry', days: 150 },
  'chili powder': { category: 'pantry', days: 730 },
  'curry powder': { category: 'pantry', days: 730 },
  cumin: { category: 'pantry', days: 730 },
  cinnamon: { category: 'pantry', days: 730 },
  paprika: { category: 'pantry', days: 730 },
  'black pepper': { category: 'pantry', days: 730 },
  salt: { category: 'pantry', days: 1825 },

  // ---- sauces & condiments
  'soy sauce': { category: 'condiment', days: 365 },
  'caesar dressing': { category: 'condiment', days: 60 },
  dressing: { category: 'condiment', days: 60 },
  pickle: { category: 'condiment', days: 365 },
  ketchup: { category: 'condiment', days: 180 },
  mustard: { category: 'condiment', days: 365 },
  mayonnaise: { category: 'condiment', days: 60 },
  mayo: { category: 'condiment', days: 60 },
  'hot sauce': { category: 'condiment', days: 365 },
  vinegar: { category: 'condiment', days: 730 },
  salsa: { category: 'condiment', days: 14 },

  // ---- drinks
  soda: { category: 'beverage', days: 270 },
  juice: { category: 'beverage', days: 10 },
};

// How long things keep when the label says they're preserved, whatever the
// food. Frozen chicken is not a 2-day item.
const PRESERVED_DAYS = { frozen: 90, shelfStable: 365 };

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Precompiled, longest term first. Whole words only, with an optional plural:
// "Eggs" matches egg, "Tomatoes" matches tomato, but "ham" never matches
// "graham" and "oil" never matches "boil".
const MATCHERS = Object.keys(FOOD_FACTS)
  .sort((a, b) => b.length - a.length)
  .map((term) => ({ term, re: new RegExp(`\\b${escapeRegex(term)}(?:s|es)?\\b`, 'i') }));

/** The most specific known food named in `name`, or null. */
export function lookupFood(name: string): ({ term: string } & FoodFact) | null {
  for (const { term, re } of MATCHERS) {
    if (re.test(name)) return { term, ...FOOD_FACTS[term] };
  }
  return null;
}

const PERISHABLE = new Set(['produce', 'protein', 'dairy']);
const FROZEN_RE = /\bfrozen\b/i;
const SHELF_STABLE_RE = /\b(canned|tinned|jarred|dried|dehydrated)\b/i;

/**
 * Days until an item probably goes off. Order of evidence:
 *   1. frozen (by name or by the scanned category)   -> 90
 *   2. canned / jarred / dried perishables            -> 365
 *   3. a known food                                   -> its own number
 *   4. otherwise                                      -> null (caller uses the category default)
 */
export function shelfLifeDays(name: string, category?: string): number | null {
  if (FROZEN_RE.test(name) || category === 'frozen') return PRESERVED_DAYS.frozen;
  const food = lookupFood(name);
  if (SHELF_STABLE_RE.test(name)) {
    // "Canned beans" has its own entry; "canned salmon" should not get salmon's 2 days.
    return food && food.days >= PRESERVED_DAYS.shelfStable ? food.days : PRESERVED_DAYS.shelfStable;
  }
  return food ? food.days : null;
}

// Walking order through a typical grocery store: fresh perimeter first,
// frozen near the end, center aisles after.
export const AISLE_ORDER = ['produce', 'protein', 'dairy', 'pantry', 'condiment', 'beverage', 'frozen', 'other'];

/** Store aisle for a shopping-list item name. */
export function aisleFor(name: string): string {
  if (FROZEN_RE.test(name)) return 'frozen';
  const category = lookupFood(name)?.category;
  // Canned salmon lives with the cans, not at the fish counter. Jarred pickles
  // are already a condiment and stay put.
  if (SHELF_STABLE_RE.test(name) && (!category || PERISHABLE.has(category))) return 'pantry';
  return category ?? 'other';
}
