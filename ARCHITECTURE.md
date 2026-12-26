# AFTERHOURS architecture

## Goals

1. A playable, polished Old Town vertical slice before any other district.
2. Simulation that can run headless (tests, future server authority) without React.
3. Rendering that is a view over the simulation, not a second source of truth.
4. Data content (items, NPCs, buildings, districts, businesses) that designers can
   edit without touching engine code.
5. Honest asset provenance: per-asset licence metadata, no assumed licences.

## Layers

```
┌──────────────────────────────────────────────────────────────┐
│ UI (React)  TopBar, StorePanel, DialogPanel, HUD, loading     │  reads snapshots
└───────────────────────────┬──────────────────────────────────┘
                            │ snapshot (10 Hz) + intents (buy/close)
┌───────────────────────────▼──────────────────────────────────┐
│ store/uiStore.ts  zustand mirror for React subscriptions      │
└───────────────────────────┬──────────────────────────────────┘
┌───────────────────────────▼──────────────────────────────────┐
│ sim/  Simulation: Rapier world, player, clock, inventory,     │
│      interaction, persistence input. No React/Three imports.  │
└───────────────────────────┬──────────────────────────────────┘
                            │ world data + entity transforms
┌───────────────────────────▼──────────────────────────────────┐
│ rendering/  R3F scene: buildings, instanced props, GLBs,      │
│            camera, lighting, character animation              │
└──────────────────────────────────────────────────────────────┘
```

`GameSession` owns the RAF loop and input; it calls `Simulation.step(dt, input)`
once per frame. The sim clamps dt and advances its own clock.

## Data flow

- **Content**: `src/game/data/*` are typed constants. `district.ts` composes
  buildings (`buildings.ts` helpers) and references businesses/NPCs by data.
- **World**: `sim/world.ts` derives colliders, interactables and spawn from that
  content. Adding a building adds walls/colliders and renderables at once.
- **Simulation**: `sim/sim.ts` is the state owner. It exposes read-only getters
  for rendering (`playerPosition`, `playerFacing`, `playerPhase`, `daylight`,
  `interactables`) and emits snapshots for UI.
- **Rendering**: `GameCanvas` mounts R3F; `World` builds static scene content;
  `PlayerMesh` writes the player transform from sim getters each frame;
  `CameraRig` follows with damping and manages the orthographic frustum.
- **UI**: components read `useUiStore` (latest snapshot) and call simulation
  methods for intents (`buyItem`, `closePanel`). UI never mutates game state.
- **Persistence**: `sim/save.ts` validates untrusted JSON before use. The sim
  writes on purchase, every 15 s, and on construction; `App` restores a save.

## Key conventions

- Strict TypeScript; no `any`; no non-null assertions in game logic.
- Simulation code must not import `react`, `three` or `@react-three/*`.
- Rendering must not mutate simulation state. If a frame needs fresh data, read a
  getter; if it needs intent, call a sim method from an event handler.
- All coordinates are world units on the XZ plane with Y up. Player height is
  ~1.8 units; building walls are 3.0–3.8 units.
- Fixed behaviours: player collider half-extents 0.32/0.8/0.32, walk speed 6.2,
  1 day = 1440 game minutes, 4 game minutes per real second.
- Data-driven content: add an item to `items.ts`, reference it from a business's
  `itemIds`. Add an NPC to `npcs.ts` and it appears in every district that lists
  it. Add a district by adding a `DistrictDef` to `district.ts`; only Old Town is
  assembled so far.
- Instancing is used for repeated props (trees, lamp posts, crates). Unique GLB
  decor uses the asset bundle and falls back to procedural geometry.

## Physics notes

- Rapier world gravity is zero; the player is a dynamic cuboid with locked
  rotation and is driven by linear velocity each step. Static colliders are
  fixed cuboids built from the same wall boxes used for rendering.
- Movement is resolved by Rapier, so walls, the fountain and counters are real
  collisions. The player is clamped to district bounds as a safety net.
- The player body is exposed for tests through a cast; production code reads
  `sim.playerPosition` instead.

## Saving

Local storage key `afterhours.save.v1`. Schema: version, money, inventory,
player position, time (minutes/day), savedAt. `parseSave` validates version,
finite numbers, inventory ranges and time wrap; invalid data is discarded. Reset
save is available from the top bar.

## Testing

- `inventory.test.ts` — purchase arithmetic, failure paths, immutability.
- `timeOfDay.test.ts` — clock formatting, day wrap, daylight endpoints.
- `save.test.ts` — round trips, version rejection, sanitisation, time wrap.
- `sim.test.ts` — headless integration: open store, buy, insufficient funds,
  NPC dialog, building collision, save restore.

Run with `npm test`. No browser test framework is wired in yet; the headless sim
tests intentionally cover game logic without a DOM.