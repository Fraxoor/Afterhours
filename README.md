# AFTERHOURS — Old Town vertical slice

A browser-based 3D low-poly isometric life and business simulation. This
repository contains the **Old Town** vertical slice: a cozy small-town district
with a playable character, collision, interactions, a convenience store, day/night
lighting, and a responsive HUD.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
npm run preview    # serve the production build
npm run test       # unit/integration tests (Vitest)
npm run lint       # ESLint (flat config)
npm run typecheck  # tsc --noEmit
```

## Controls

| Input | Action |
| --- | --- |
| `WASD` / arrow keys | Move in 8 directions |
| `E` | Open the interactable in front of you (store or NPC) |
| `Esc` / `E` in a panel | Close panel |
| Mouse wheel | Camera zoom |

The camera is orthographic and isometric, follows the player smoothly, and stays
anchored to the district rather than the world edge.

## What is implemented (Old Town slice)

- Isometric orthographic camera with damped follow and wheel zoom.
- Modular district data (`src/game/data/district.ts`) with 11 buildings, 2 NPCs,
  instanced trees/lamp posts/crates, plaza, roads, obstacles and spawn point.
- Player: dynamic Rapier body, 8-direction movement, collision with buildings,
  fountain, counters and shelving.
- Interaction system driven by data: the Corner Store counter and two NPCs.
- Convenience store: buy items with cash, live inventory, persisted money and items.
- Day/night cycle (1 real minute ≈ 4 game minutes, full day ≈ 6 minutes) driving
  sun/ambient/fog and window glow.
- Asset registry + GLB loader with per-asset status, procedural fallback and
  visible warnings when an asset cannot be loaded.
- Responsive HUD, store panel, dialog panel, loading/error states, save/load.
- 20 automated tests covering purchases, validation, clock wrapping, save
  sanitisation, interaction, dialog, collision and load.

## Architecture (short version)

```
src/game/
  sim/          framework-free simulation: state, physics, inventory, clock, saves
  data/         all content: items, businesses, NPCs, modular buildings, district
  rendering/    React Three Fiber scene, camera, lighting, instancing, GLB decor
  ui/           React HUD, panels, loading/error states
  store/        zustand mirror of the latest snapshot (UI subscription)
  GameSession.ts  RAF loop + input wiring
```

The simulation never imports React or Three.js. Rendering reads transforms from
the simulation every frame; UI updates happen at ~10 Hz through a snapshot
callback. See [ARCHITECTURE.md](ARCHITECTURE.md) and
[docs/CONVENTIONS.md](docs/CONVENTIONS.md) before changing anything structural.

## Asset policy

Every asset is recorded individually in
[ASSET_ATTRIBUTION.md](ASSET_ATTRIBUTION.md) with source, licence and verification
status. A library name is never treated as a licence. Current assets are either
original generated models (CC0) or procedural geometry; no unlicensed third-party
models are used. See the asset rules in AGENTS.md.