# Project conventions (AGENTS.md substitute)

The harness blocks writes to the reserved `AGENTS.md` path, so the permanent
conventions live here. Treat this file as the repository's agent instructions.

## Project

Browser 3D life/business simulation. React + TypeScript + Vite, Three.js via
React Three Fiber and drei, Zustand for UI state, Rapier for physics.
Current scope: **Old Town vertical slice only**. Do not start a second district
until the slice is polished and verified.

## Commands

```bash
npm install
npm run dev         # local dev server
npm run typecheck   # tsc --noEmit (must pass)
npm run lint        # ESLint flat config (must pass, 0 errors)
npm run test        # Vitest (must pass)
npm run build       # typecheck + production build (must pass)
npm run gen:models  # regenerate public/assets/models/*.glb
```

Never claim a milestone is done without running the checks above and reporting
results.

## Architecture boundaries

- `src/game/sim/**` must not import React, Three.js, R3F or Zustand. It may use
  typed data and plain math. Tests run it headless in Node.
- `src/game/rendering/**` may import Three/R3F/drei. It reads simulation state
  through getters and never writes it. Mutations happen through explicit sim
  methods (`interact`, `buyItem`, `closePanel`).
- `src/game/ui/**` is React only. It reads `useUiStore` snapshots and calls sim
  methods for intents. Avoid mutating objects passed from the sim.
- `src/game/data/**` is content only: typed constants, builders and placement
  tables. No behaviour.
- `src/game/GameSession.ts` owns the RAF loop and keyboard wiring.
- Keep systems modular and typed. No monolithic game manager, no god components.
  If a file passes ~350 lines, split it.

## Data-driven rules

- Items live in `data/items.ts`, businesses in `data/businesses.ts`, NPCs in
  `data/npcs.ts`, buildings/placement in `data/buildings.ts` and
  `data/district.ts`.
- Adding content should require no engine changes: new item → reference it in a
  business's `itemIds`; new NPC → add to `npcs.ts` (and the district's NPC list
  only if districts differ); new district → add a `DistrictDef`.
- Interaction definitions are derived from business/NPC data in `sim/world.ts`.
  Do not hand-copy coordinates into both collision and UI.
- Building collision boxes must come from the same definitions the renderer uses
  (`BuildingDef.walls`, `solids`). Keep a single source per surface.
- Money/items/quantities stay in the simulation. HUD display only formats them.

## Technical rules

- Strict TypeScript. No `any`, no non-null assertions in logic, no floating
  `as` casts without a comment explaining the runtime guarantee.
- Use the existing patterns: Zustand store in `store/uiStore.ts`, snapshots at
  ~10 Hz, Rapier `world.step()` after setting player velocity, fixed timestep
  dt clamped to 50 ms.
- Player movement is velocity-driven; Rapier resolves collisions. Do not
  teleport the player except for save restoration/tests.
- Camera is orthographic/isometric; follow is damped, zoom via wheel. Recompute
  the projection on aspect/zoom changes.
- Repeated props use `InstancedMesh`. Unique GLB decor uses the asset bundle.
- Loading and errors: assets fall back per asset and surface warnings; render
  errors go through `ErrorBoundary`; boot failures show `LoadingScreen` with a
  retry action.
- Persist through `sim/save.ts` only. Validate on load. Keep the save schema
  versioned; never write untrusted saves unvalidated.

## Asset rules (strict)

1. CC0-first. Prefer Quaternius, Kenney, Poly Haven — but verify **each
   individual asset**, not the pack/library.
2. Record source URL, author/licence, and verification in
   `src/game/assets/assets.ts` and `ASSET_ATTRIBUTION.md` in the same change.
3. Never download or use assets with unclear licensing. Do not assume a pack is
   entirely CC0.
4. If no suitable verified asset exists, use procedural geometry and document it.
5. Current models are original generated CC0 assets; repeated props are
   procedural. Adding a downloaded asset requires the licence row above.
6. Keep generated assets reproducible via `npm run gen:models`.

## Testing and verification

- Add tests for pure logic (`inventory`, `timeOfDay`, `save`) and headless sim
  interactions (`sim.test.ts`) when behaviour changes.
- Before reporting completion: run `npm run typecheck`, `npm run lint`,
  `npm run test`, `npm run build`. Fix all critical errors; do not silence them
  with broad ignores.
- If you change rendering, verify in a real browser if tooling is available;
  otherwise state exactly what was and was not visually verified.

## Git

- Commit logical units with clear messages (`feat: ...`, `fix: ...`, `chore: ...`).
- Do not commit `node_modules`, `dist`, or local save files.
- Preserve provenance: generated model scripts and attribution stay in the repo.
- Do not rewrite history or force-push shared branches without explicit ask.

## Scope guard

Prioritise a polished, playable Old Town: movement, collision, store purchase,
NPC dialog, day/night, HUD, persistence, tests. Additional districts, advanced
economy, and shop simulation are later milestones — not before the vertical slice
is verified.