import RAPIER, { type World } from '@dimforge/rapier3d-compat';
import { DEFAULT_WALL_HEIGHT } from '../data/buildings';
import { getDistrict } from '../data/district';
import { getItem } from '../data/items';
import { findInteractable, buildWorld, type WorldData } from './world';
import { Player } from './player';
import { purchase, type Inventory, type PurchaseResult } from './inventory';
import { advanceTime, createTime, daylightFactor, MINUTES_PER_SECOND, type TimeState } from './timeOfDay';
import { createSave, loadSave, writeSave } from './save';
import type { AssetBundle } from '../assets/glbLoader';
import type { BuildingDef } from '../data/buildings';
import type { DistrictDef } from '../data/district';
import type { InputState, Panel, SaveData, Snapshot } from './types';

const UI_INTERVAL = 0.1;
const AUTOSAVE_INTERVAL = 15;
const STARTING_MONEY = 120;

export interface SimulationOptions {
  save: SaveData | null;
  assets: AssetBundle;
  onSnapshot: (snapshot: Snapshot) => void;
}

/**
 * Simulation owns all mutable game state: physics, clock, inventory, money and
 * UI-visible facts. It never imports React or Three.js, and rendering reads
 * values from it each frame instead of writing through React state.
 */
export class Simulation {
  readonly world: World;
  readonly districtId: string;

  private readonly rapier: typeof RAPIER;
  private readonly worldData: WorldData;
  private readonly options: SimulationOptions;

  private player: Player;
  private money: number;
  private inventory: Inventory;
  private time: TimeState;
  private panel: Panel | null = null;
  private prompt: { id: string; label: string } | null = null;
  private notice: string | null = null;
  private noticeTimer = 0;
  private uiTimer = 0;
  private autosaveTimer = 0;
  private lastSavedAt: string | null = null;
  private disposed = false;

  private constructor(
    rapier: typeof RAPIER,
    worldData: WorldData,
    options: SimulationOptions,
  ) {
    this.rapier = rapier;
    this.worldData = worldData;
    this.options = options;
    this.world = new rapier.World({ x: 0, y: 0, z: 0 });
    this.world.timestep = 1 / 60;
    this.districtId = worldData.district.id;

    this.money = options.save?.money ?? STARTING_MONEY;
    this.inventory = options.save?.inventory ? { ...options.save.inventory } : {};
    this.time = options.save?.time ? { ...options.save.time } : createTime();

    const spawn = options.save?.player ?? worldData.spawn;
    this.player = new Player(rapier, this.world, spawn.x, spawn.z);

    this.addGround();
    for (const obstacle of worldData.obstacles) this.addSolid(obstacle);
    for (const building of worldData.buildings) {
      for (const wall of [...building.walls, ...building.solids]) this.addSolid(wall);
    }

    if (options.save) this.player.setPosition(spawn.x, this.player.position.y, spawn.z);

    this.persistNow();
    this.emitSnapshot();
  }

  static async create(options: SimulationOptions & { districtId?: string }): Promise<Simulation> {
    await RAPIER.init();
    const district = getDistrict(options.districtId ?? 'old-town');
    if (!district) throw new Error(`Unknown district: ${options.districtId ?? 'old-town'}`);
    const worldData = buildWorld(district);
    const save = options.save ?? loadSave();
    return new Simulation(RAPIER, worldData, { ...options, save });
  }

  private addSolid(box: { x: number; z: number; w: number; d: number; h?: number }): void {
    const height = box.h ?? DEFAULT_WALL_HEIGHT;
    const body = this.world.createRigidBody(
      this.rapier.RigidBodyDesc.fixed().setTranslation(box.x, height / 2, box.z),
    );
    this.world.createCollider(
      this.rapier.ColliderDesc.cuboid(box.w / 2, height / 2, box.d / 2),
      body,
    );
  }

  private addGround(): void {
    const body = this.world.createRigidBody(
      this.rapier.RigidBodyDesc.fixed().setTranslation(0, -1, 0),
    );
    this.world.createCollider(this.rapier.ColliderDesc.cuboid(90, 1, 90), body);
  }

  private clampToDistrict(): void {
    const bounds = this.worldData.district.bounds;
    const position = this.player.position;
    const x = Math.min(Math.max(position.x, bounds.minX + 1.2), bounds.maxX - 1.2);
    const z = Math.min(Math.max(position.z, bounds.minZ + 1.2), bounds.maxZ - 1.2);
    if (x !== position.x || z !== position.z) {
      this.player.setPosition(x, position.y, z);
    }
  }

  step(dt: number, input: InputState): void {
    if (this.disposed) return;
    const delta = Math.min(Math.max(dt, 0), 0.05);

    this.player.update(delta, input);
    this.world.step();
    this.clampToDistrict();

    this.time = advanceTime(this.time, delta * MINUTES_PER_SECOND);
    if (this.noticeTimer > 0) {
      this.noticeTimer -= delta;
      if (this.noticeTimer <= 0) this.notice = null;
    }

    this.updatePrompt();

    this.uiTimer += delta;
    if (this.uiTimer >= UI_INTERVAL) {
      this.uiTimer = 0;
      this.emitSnapshot();
    }

    this.autosaveTimer += delta;
    if (this.autosaveTimer >= AUTOSAVE_INTERVAL) {
      this.autosaveTimer = 0;
      this.persistNow();
    }
  }

  private updatePrompt(): void {
    const position = this.player.position;
    const best = findInteractable(this.worldData, position.x, position.z);
    const next = best ? { id: best.id, label: best.label } : null;
    const sameId = (a: string | null, b: string | null) => a === b;
    if (!sameId(next?.id ?? null, this.prompt?.id ?? null)) {
      this.prompt = next;
    }
  }

  interact(): void {
    if (this.disposed) return;
    if (this.panel) {
      this.closePanel();
      return;
    }
    const prompt = this.prompt;
    if (!prompt) {
      this.announce('There is nothing here to interact with.');
      return;
    }
    const def = this.worldData.interactables.find((item) => item.id === prompt.id);
    if (!def) return;

    if (def.kind === 'business' && def.payload) {
      this.panel = { kind: 'business', businessId: def.payload };
    } else if (def.kind === 'npc' && def.payload) {
      this.panel = { kind: 'dialog', npcId: def.payload };
    }
    this.emitSnapshot();
  }

  openBusiness(businessId: string): void {
    this.panel = { kind: 'business', businessId };
    this.emitSnapshot();
  }

  closePanel(): void {
    if (!this.panel) return;
    this.panel = null;
    this.emitSnapshot();
  }

  buyItem(businessId: string, itemId: string, quantity = 1): PurchaseResult {
    const fail = (reason: 'invalid-panel' | 'unknown-item'): PurchaseResult => ({
      ok: false,
      reason,
      money: this.money,
      inventory: { ...this.inventory },
    });

    if (this.disposed) return fail('invalid-panel');
    if (!this.panel || this.panel.kind !== 'business' || this.panel.businessId !== businessId) {
      return fail('invalid-panel');
    }
    const item = getItem(itemId);
    if (!item) return fail('unknown-item');

    const result = purchase(this.money, this.inventory, item, quantity);
    if (!result.ok) {
      this.announce(
        result.reason === 'insufficient-funds'
          ? 'Not enough money. Try something cheaper.'
          : 'That item is not available.',
      );
      return result;
    }

    this.money = result.money;
    this.inventory = result.inventory;
    this.persistNow();
    this.emitSnapshot();
    return result;
  }

  private announce(message: string): void {
    this.notice = message;
    this.noticeTimer = 3;
    this.emitSnapshot();
  }

  persistNow(): void {
    const save = this.toSaveData();
    if (writeSave(save)) this.lastSavedAt = save.savedAt;
    this.emitSnapshot();
  }

  toSaveData(): SaveData {
    return createSave({
      money: this.money,
      inventory: this.inventory,
      player: { x: this.player.position.x, z: this.player.position.z },
      time: this.time,
    });
  }

  private emitSnapshot(): void {
    if (this.disposed) return;
    const position = this.player.position;
    this.options.onSnapshot({
      money: this.money,
      inventory: { ...this.inventory },
      time: { ...this.time },
      daylight: daylightFactor(this.time.minutes),
      prompt: this.prompt ? { id: this.prompt.id, label: this.prompt.label } : null,
      panel: this.panel ? { ...this.panel } : null,
      districtName: this.worldData.district.name,
      player: { x: position.x, z: position.z },
      notice: this.notice,
      savedAt: this.lastSavedAt,
    });
  }

  get district(): DistrictDef {
    return this.worldData.district;
  }

  get buildings(): BuildingDef[] {
    return this.worldData.buildings;
  }

  get interactables() {
    return this.worldData.interactables;
  }

  get daylight(): number {
    return daylightFactor(this.time.minutes);
  }

  get minutes(): number {
    return this.time.minutes;
  }

  get assets(): AssetBundle {
    return this.options.assets;
  }

  get playerPosition(): { x: number; y: number; z: number } {
    return this.player.position;
  }

  get playerFacing(): number {
    return this.player.facing;
  }

  get playerPhase(): number {
    return this.player.phase;
  }

  get playerMoving(): boolean {
    return this.player.moving;
  }

  get currentPanel(): Panel | null {
    return this.panel;
  }

  get savedState(): SaveData | null {
    return this.lastSavedAt ? this.toSaveData() : null;
  }

  dispose(): void {
    this.disposed = true;
  }
}