# Implementation plan — AFTERHOURS

Status legend: ✅ done, 🚧 in progress, ⬜ not started.

## 1. Inspect repository ✅

- [x] Repo was empty (created minutes ago), public, default branch `main`, no commits.
- [x] Confirmed GitHub access via `gh auth login` (account `Fraxoor`).
- [x] Checked stack/tooling availability (Node 26, npm 12, network).

## 2. Create implementation plan ✅

- [x] Scope limited to Old Town vertical slice.
- [x] Defined layer boundaries: sim / rendering / UI / persistence / data.
- [x] Defined asset policy: per-asset licence, placeholders allowed.

## 3. Establish project architecture ✅

- [x] Vite + React + TS + R3F + drei + Zustand + Rapier scaffold.
- [x] Strict TS, ESLint flat config, Vitest, production build.
- [x] `ARCHITECTURE.md`, `ASSET_ATTRIBUTION.md`, README, this plan.
- [x] `docs/CONVENTIONS.md` with permanent agent conventions (the harness
      reserves and blocks writes to the `AGENTS.md` path).
- [x] Asset registry + GLB loader + generated model pipeline.
- [x] Save schema with validation and version.

## 4. Rendering foundation ✅

- [x] Orthographic isometric camera with damped follow and wheel zoom.
- [x] Modular district scene: ground, roads, plaza, 11 buildings, props, decor.
- [x] Instanced trees, lamp posts, crates; unique GLB sign and fountain.
- [x] Lighting + day/night foundation (sun, hemisphere, ambient, fog, window glow).
- [x] Loading screen, error boundary, asset warnings.
- [x] Responsive HUD layout.

## 5. Player movement and interaction ✅

- [x] Rapier dynamic player, 8-direction input, collision with geometry.
- [x] Data-derived interaction volumes; E to open store/NPC dialog; Esc/E close.
- [x] Inventory purchase flow with money validation and persistence.

## 6. Old Town vertical slice ✅

- [x] Corner Store with counter, shelves, shopfront and interior layout.
- [x] Two NPCs with dialogs (Mara, Tomas).
- [x] Plaza, fountain, market crates, lamps, trees, 11 buildings.
- [x] Day/night cycle with visual lighting changes.
- [x] HUD: cash, clock, day, prompt, toast, panels, reset save.
- [x] Save/load and reset.

## 7. Verification ✅

- [x] `tsc --noEmit` passes.
- [x] ESLint passes with no warnings.
- [x] Vitest: 20 tests pass (inventory, clock, save sanitisation, store purchase,
      insufficient funds, NPC dialog, building collision, save restore).
- [x] `vite build` passes; production chunks emitted.
- [x] Runtime smoke: dev server serves the app, WebGL2 context available, HUD
      renders, no failed resource requests at load.

## 8. Fix critical errors

- [x] Fixed typecheck/lint issues found during implementation (private accessor
      leaks, optional-chain assignments, missing imports, camera setup).
- [x] Fixed test assumptions and async handling.

## 9. Documentation ✅

- [x] README with commands/controls/scope.
- [x] ARCHITECTURE with layer diagram and data flow.
- [x] ASSET_ATTRIBUTION with per-asset provenance.
- [x] AGENTS.md with permanent conventions.
- [x] This plan.

## Deliberately deferred

- Districts 2–5 (data model exists; only Old Town assembled).
- Advanced economy: employee shifts, pricing, stock depletion, goals.
- Character animation blend trees, audio, weather, transit.
- Browser end-to-end suite (headless sim tests cover logic; add Playwright when
  a browser harness is available).

## Next recommended milestone

Polish pass: camera feel/zoom limits, interaction reachability audit, performance
profile (draw calls/instancing), then a second district reusing the same data
contract.