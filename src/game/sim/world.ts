import type { BuildingDef } from '../data/buildings';
import { getBusiness } from '../data/businesses';
import type { NpcDef } from '../data/npcs';
import type { WallBox } from '../data/buildings';
import type { DistrictDef, Vec2 } from '../data/district';
import type { InteractableDef } from './types';
import { distance2D } from './math';

export interface WorldData {
  district: DistrictDef;
  buildings: BuildingDef[];
  npcs: NpcDef[];
  interactables: InteractableDef[];
  obstacles: WallBox[];
  spawn: Vec2;
}

/**
 * Derives interaction volumes from business/NPC data so a new district only
 * needs data, not interaction code.
 */
export function buildWorld(district: DistrictDef): WorldData {
  const interactables: InteractableDef[] = [];

  for (const businessId of district.businessIds) {
    const business = getBusiness(businessId);
    if (!business) continue;
    interactables.push({
      id: `business:${business.id}`,
      kind: 'business',
      label: `Open ${business.name}`,
      x: business.counter.x,
      z: business.counter.z + 2.6,
      radius: 2.9,
      payload: business.id,
    });
  }

  for (const npc of district.npcs) {
    interactables.push({
      id: `npc:${npc.id}`,
      kind: 'npc',
      label: `Talk to ${npc.name}`,
      x: npc.x,
      z: npc.z,
      radius: npc.radius,
      payload: npc.id,
    });
  }

  return {
    district,
    buildings: district.buildings,
    npcs: district.npcs,
    interactables,
    obstacles: district.obstacles,
    spawn: district.playerSpawn,
  };
}

/** Nearest interactable whose trigger volume contains the point. */
export function findInteractable(worldData: WorldData, x: number, z: number): InteractableDef | null {
  let best: InteractableDef | null = null;
  let bestDistance = Infinity;
  for (const def of worldData.interactables) {
    const distance = distance2D(x, z, def.x, def.z);
    if (distance <= def.radius && distance < bestDistance) {
      best = def;
      bestDistance = distance;
    }
  }
  return best;
}