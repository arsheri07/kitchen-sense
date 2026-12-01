# Changelog

## 2026-12-01

### Added
- `npm run bench` (`bench/benchmark.ts`): 1,000 simulated pantries; the spoils-first plan uses 39.2% of at-risk food before it spoils vs 23.0% without that phase (1.7×) and 17.1% for random recipes, with 21% less weekly waste.
- Unit test for the planner's ordering (27 tests).

### Changed
- The meal-plan selection step is now a pure, exported `selectMealPlan()` that `generateMealPlan` calls, so it can be tested and benchmarked without a database. Behavior is unchanged.


## 2026-11-26

### Added
- **Per-food shelf life** (`src/foodFacts.ts`, `estimateItemExpiry`). Scanned and manually added items get an expiry from a ~120-food table (chicken 2 days, eggs 28, garlic 90) instead of one number per category. Whole-word, longest-term matching; frozen items get 90 days, canned/dried perishables 365; unknown foods fall back to the category default. Sharpens "use it soon", meal-plan urgency, and "What should I cook right now?".
- **Shopping list by aisle.** A third view next to Flat and By dish: items in store walking order, aisles open by default. "Copy list" in this view keeps the aisle headings. API items gain an `aisle` field.
- 7 tests (26 total), including one that every catalog ingredient maps to a real aisle.

## 2026-11-20

### Added
- **Ingredient swaps** (`src/substitutions.ts`). For each missing ingredient, an in-stock substitute is suggested (olive oil for butter, lime for lemon, shallots for onion, and others). Recipe cards show `Butter → Olive oil` with a how-to tooltip; recipes whose every gap is covered show **Ready with swaps** and rank first in Almost There.
- Swaps are restriction-safe: dietary tags are re-derived with the swap applied (via `deriveDietaryTags`), free-text avoid terms are checked, and one inventory item covers at most one gap.
- The weekly meal planner counts swapped ingredients as already owned when minimizing shopping.
- `RecipeMatch` gains `swaps` and `missingAfterSwaps`.
- Test suite: 19 tests on Node's built-in runner (`npm test`), including `matchRecipes()` against an in-memory Postgres stand-in.
- GitHub Actions CI: type check and tests on every push.

### Changed
- Package and docs renamed from the `nodejs-hello-world` template to `kitchen-sense`.

## 2026-08-10
- Hackathon release for The Zerops Challenge (48-hour solo build).
