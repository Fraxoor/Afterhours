import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Simulation } from './sim';
import { createSave, parseSave } from './save';
import type { Snapshot } from './types';

function installStorage(): Map<string, string> {
  const store = new Map<string, string>();
  globalThis.window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
      clear: () => store.clear(),
    },
  } as unknown as Window & typeof globalThis;
  return store;
}

const idleInput = { up: false, down: false, left: false, right: false };

async function createSim(snapshots: Snapshot[] = []) {
  const store = installStorage();
  const save = createSave({
    money: 120,
    inventory: {},
    player: { x: 12, z: 14 },
    time: { minutes: 9 * 60, day: 1 },
  });
  const sim = await Simulation.create({
    save,
    assets: { models: {}, statuses: {}, errors: [] },
    onSnapshot: (snapshot) => snapshots.push(snapshot),
  });
  return { sim, store, snapshots };
}

function teleport(sim: Simulation, x: number, z: number): void {
  // Player private at compile time, public at runtime; used to place the actor
  // deterministically in simulation tests.
  (sim as unknown as { player: { setPosition(x: number, y: number, z: number): void } }).player.setPosition(
    x,
    1,
    z,
  );
  for (let i = 0; i < 8; i += 1) sim.step(1 / 60, idleInput);
}

describe('simulation vertical slice', () => {
  beforeEach(() => {
    installStorage();
  });

  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'window');
  });

  it('opens the store and buys an item', async () => {
    const snapshots: Snapshot[] = [];
    const { sim, store } = await createSim(snapshots);

    teleport(sim, 0, 27);
    sim.interact();

    expect(sim.currentPanel).toEqual({ kind: 'business', businessId: 'oldtown-corner' });

    const result = sim.buyItem('oldtown-corner', 'coffee', 1);
    expect(result.ok).toBe(true);

    const latest = snapshots.at(-1);
    expect(latest?.money).toBe(114);
    expect(latest?.inventory.coffee).toBe(1);
    expect(latest?.panel).toEqual({ kind: 'business', businessId: 'oldtown-corner' });

    const saved = JSON.parse(store.get('afterhours.save.v1') ?? '{}');
    expect(parseSave(saved)?.money).toBe(114);

    sim.dispose();
  });

  it('refuses purchases when money is short', async () => {
    const snapshots: Snapshot[] = [];
    const { sim } = await createSim(snapshots);

    teleport(sim, 0, 27);
    sim.interact();
    sim.buyItem('oldtown-corner', 'soap', 100);

    const latest = snapshots.at(-1);
    expect(latest?.money).toBe(120);
    expect(latest?.inventory.soap).toBeUndefined();
    expect(latest?.notice).toContain('Not enough money');

    sim.dispose();
  });

  it('opens a dialog with an NPC', async () => {
    const snapshots: Snapshot[] = [];
    const { sim } = await createSim(snapshots);

    teleport(sim, -12, 16);
    sim.interact();

    expect(sim.currentPanel).toEqual({ kind: 'dialog', npcId: 'baker' });
    expect(snapshots.at(-1)?.panel).toEqual({ kind: 'dialog', npcId: 'baker' });

    sim.closePanel();
    expect(sim.currentPanel).toBeNull();

    sim.dispose();
  });

  it('blocks the player with building collision', async () => {
    const snapshots: Snapshot[] = [];
    const { sim } = await createSim(snapshots);

    teleport(sim, 4, 34);
    // up + right is world -z on the isometric camera's diagonal.
    for (let i = 0; i < 120; i += 1) sim.step(1 / 60, { ...idleInput, up: true, right: true });

    const position = sim.playerPosition;
    expect(position.z).toBeLessThan(32);
    expect(position.z).toBeGreaterThan(30);

    sim.dispose();
  });

  it('maps screen input onto the isometric diagonal', async () => {
    const { sim } = await createSim();

    teleport(sim, 12, 14);
    for (let i = 0; i < 30; i += 1) sim.step(1 / 60, { ...idleInput, up: true });

    const position = sim.playerPosition;
    expect(position.x).toBeLessThan(12);
    expect(position.z).toBeLessThan(14);
    expect(Math.abs(12 - position.x - (14 - position.z))).toBeLessThan(0.5);

    sim.dispose();
  });

  it('applies persisted money and inventory on load', async () => {
    const store = installStorage();
    const existing = createSave({
      money: 37,
      inventory: { bread: 3 },
      player: { x: 12, z: 14 },
      time: { minutes: 1200, day: 2 },
    });
    store.set('afterhours.save.v1', JSON.stringify(existing));

    const snapshots: Snapshot[] = [];
    const sim = await Simulation.create({
      save: parseSave(JSON.stringify(existing)),
      assets: { models: {}, statuses: {}, errors: [] },
      onSnapshot: (snapshot) => snapshots.push(snapshot),
    });

    expect(snapshots[0]?.money).toBe(37);
    expect(snapshots[0]?.inventory.bread).toBe(3);
    expect(snapshots[0]?.time.day).toBe(2);

    sim.dispose();
  });
});