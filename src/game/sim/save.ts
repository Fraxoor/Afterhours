import { clamp } from './math';
import type { Inventory } from './inventory';
import type { SaveData } from './types';
import { MINUTES_PER_DAY, createTime } from './timeOfDay';

export const SAVE_VERSION = 1;
export const SAVE_KEY = 'afterhours.save.v1';

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeInventory(raw: unknown): Inventory {
  const inventory: Inventory = {};
  if (typeof raw !== 'object' || raw === null) return inventory;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (isFiniteNumber(value) && value > 0 && value <= 9999) {
      inventory[key] = Math.floor(value);
    }
  }
  return inventory;
}

/**
 * Validates untrusted save data (localStorage is user-editable). Anything
 * malformed is dropped rather than trusted: a corrupt save must never crash the
 * game or teleport the player into geometry.
 */
export function parseSave(raw: unknown): SaveData | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const candidate = raw as Partial<SaveData>;
  if (candidate.version !== SAVE_VERSION) return null;
  if (!isFiniteNumber(candidate.money) || candidate.money < 0) return null;
  if (!candidate.player || !isFiniteNumber(candidate.player.x) || !isFiniteNumber(candidate.player.z)) {
    return null;
  }
  if (!candidate.time || !isFiniteNumber(candidate.time.minutes)) return null;

  const minutes = ((candidate.time.minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const day = Math.max(1, Math.floor(candidate.time.day ?? 1));

  return {
    version: SAVE_VERSION,
    money: Math.floor(candidate.money),
    inventory: normalizeInventory(candidate.inventory),
    player: { x: candidate.player.x, z: candidate.player.z },
    time: createTime(minutes, day),
    savedAt: typeof candidate.savedAt === 'string' ? candidate.savedAt : new Date().toISOString(),
  };
}

export function loadSave(key: string = SAVE_KEY): SaveData | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return parseSave(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeSave(save: SaveData, key: string = SAVE_KEY): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

export function clearSave(key: string = SAVE_KEY): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage may be unavailable; play session still works */
  }
}

export function createSave(data: {
  money: number;
  inventory: Inventory;
  player: { x: number; z: number };
  time: { minutes: number; day: number };
  savedAt?: string;
}): SaveData {
  return {
    version: SAVE_VERSION,
    money: Math.max(0, Math.floor(data.money)),
    inventory: { ...data.inventory },
    player: { x: data.player.x, z: data.player.z },
    time: {
      minutes: clamp(data.time.minutes, 0, MINUTES_PER_DAY - 1),
      day: Math.max(1, Math.floor(data.time.day)),
    },
    savedAt: data.savedAt ?? new Date().toISOString(),
  };
}