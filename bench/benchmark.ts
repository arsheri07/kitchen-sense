// Reproducible benchmark for the meal planner's "cook what spoils first" phase.
//
// Runs the real selection code (selectMealPlan from src/mealPlan.ts) on 1,000
// random pantries built from the app's own recipe catalog and per-food shelf
// lives, and measures how much soon-to-expire food a 7-day plan uses before it
// spoils. Baselines: the same planner with the spoilage phase switched off
// (fewest-shopping only), and 7 random recipes.
//
// Run:  npm run bench     (no database needed)

import { selectMealPlan, PlanCandidate } from '../src/mealPlan';
import { SEED_RECIPES } from '../src/seedRecipes';
import { shelfLifeDays } from '../src/foodFacts';

const SEED = 2026;
const TRIALS = 1000;
const PANTRY_SIZE = 15;
const DAYS = 7;

// Small seeded PRNG (mulberry32) so every run gives the same numbers.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(SEED);
const pick = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)];

// Every ingredient term the catalog uses that has a known shelf life.
const TERMS = [...new Set(SEED_RECIPES.flatMap((r) => r.ingredients.map((i) => i.matchTerm)))]
  .filter((t) => shelfLifeDays(t) !== null);

interface Item { name: string; daysLeft: number }

function randomPantry(): Item[] {
  const names = new Set<string>();
  while (names.size < PANTRY_SIZE) names.add(pick(TERMS));
  return [...names].map((name) => {
    const shelf = shelfLifeDays(name)!;
    const age = Math.floor(rand() * shelf); // bought somewhere in its life
    return { name, daysLeft: shelf - age };
  });
}

type Cand = PlanCandidate & { uses: string[] };

function candidates(pantry: Item[], withUrgency: boolean): Cand[] {
  return SEED_RECIPES.map((r, id) => {
    const uses: string[] = [];
    const missing: string[] = [];
    for (const ing of r.ingredients) {
      const item = pantry.find((p) => p.name.includes(ing.matchTerm));
      if (item) uses.push(item.name);
      else missing.push(ing.name);
    }
    const left = uses.map((n) => pantry.find((p) => p.name === n)!.daysLeft);
    return {
      id, name: r.name, missingIngredients: missing, missingCount: missing.length,
      preferenceScore: 0, swaps: [], uses,
      urgencyDays: withUrgency && left.length ? Math.min(...left) : null,
    };
  });
}

// An at-risk item (expires within the plan) is saved if a recipe cooked on
// day d < daysLeft uses it.
function score(plan: Cand[], pantry: Item[]) {
  const atRisk = pantry.filter((p) => p.daysLeft <= DAYS);
  const saved = atRisk.filter((p) => plan.some((r, d) => d < p.daysLeft && r.uses.includes(p.name)));
  const toBuy = new Set(plan.flatMap((r) => r.missingIngredients.map((m) => m.toLowerCase())));
  return { atRisk: atRisk.length, saved: saved.length, wasted: atRisk.length - saved.length, toBuy: toBuy.size };
}

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const totals: Record<string, { atRisk: number; saved: number; wasted: number; toBuy: number }> = {};
const add = (k: string, s: ReturnType<typeof score>) => {
  const t = (totals[k] ??= { atRisk: 0, saved: 0, wasted: 0, toBuy: 0 });
  t.atRisk += s.atRisk; t.saved += s.saved; t.wasted += s.wasted; t.toBuy += s.toBuy;
};

for (let i = 0; i < TRIALS; i++) {
  const pantry = randomPantry();
  add('KitchenSense (spoils-first, then fewest-shopping)', score(selectMealPlan(candidates(pantry, true), DAYS), pantry));
  add('Same planner, spoilage phase off', score(selectMealPlan(candidates(pantry, false), DAYS), pantry));
  add('7 random recipes', score(shuffle(candidates(pantry, false)).slice(0, DAYS), pantry));
}

console.log(`Meal-plan benchmark (seed ${SEED}, ${TRIALS} pantries of ${PANTRY_SIZE} items, ` +
  `${SEED_RECIPES.length} recipes, ${DAYS}-day plans)\n`);
for (const [k, t] of Object.entries(totals)) {
  console.log(`${k}`);
  console.log(`  at-risk food used before it spoils: ${(100 * t.saved / t.atRisk).toFixed(1)}%` +
    `   wasted per week: ${(t.wasted / TRIALS).toFixed(2)} items   to buy per week: ${(t.toBuy / TRIALS).toFixed(1)}`);
}
