import type { NpcDef } from './npcs';
import { NPCS } from './npcs';
import type { WallBox } from './buildings';
import { house, storeBuilding } from './buildings';
import { BUSINESSES } from './businesses';

export interface Vec2 {
  x: number;
  z: number;
}

export interface DecorPlacement {
  assetId: string;
  x: number;
  z: number;
  /** Yaw in radians. */
  yaw: number;
  scale: number;
}

export interface PropsDef {
  trees: Vec2[];
  lamps: Vec2[];
  crates: Vec2[];
}

export interface DistrictDef {
  id: string;
  name: string;
  subtitle: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  ground: { grass: string; road: string; plaza: string };
  buildings: import('./buildings').BuildingDef[];
  npcs: NpcDef[];
  businessIds: string[];
  props: PropsDef;
  decor: DecorPlacement[];
  obstacles: WallBox[];
  playerSpawn: Vec2;
}

const wallPalettes = [
  { wall: '#e8d3b0', roof: '#b46b52', trim: '#f4e9d2' },
  { wall: '#d9c3a3', roof: '#8f6b5a', trim: '#f0e2c8' },
  { wall: '#e3c9a8', roof: '#a06a5c', trim: '#f6ead2' },
  { wall: '#d8c7b0', roof: '#7d6b78', trim: '#efe3cf' },
  { wall: '#e9d6b8', roof: '#b46b52', trim: '#f7ecd8' },
];

const storePalette = { wall: '#e6d3b3', roof: '#6d5a63', trim: '#e0a458' };

export const DISTRICTS: Record<string, DistrictDef> = {
  'old-town': {
    id: 'old-town',
    name: 'Old Town',
    subtitle: 'A small town that stays warm after dark',
    bounds: { minX: -34, maxX: 34, minZ: -34, maxZ: 34 },
    ground: { grass: '#7f9f63', road: '#b9b0a0', plaza: '#c7bcae' },
    buildings: [
      house('north-a', -18, -18, 9, 7, wallPalettes[0]),
      house('north-b', -5, -21, 7, 6, wallPalettes[1], { wallHeight: 3 }),
      house('north-c', 9, -18, 10, 8, wallPalettes[2]),
      house('north-d', 23, -14, 8, 7, wallPalettes[3]),
      house('east-a', 26, -6, 7, 9, wallPalettes[4]),
      house('east-b', 28, 12, 9, 7, wallPalettes[1], { doorWidth: 1.6 }),
      house('west-a', -27, -4, 8, 9, wallPalettes[2]),
      house('west-b', -24, 14, 7, 8, wallPalettes[3]),
      house('south-a', -24, 24, 9, 7, wallPalettes[0]),
      house('south-b', -10, 22, 7, 6, wallPalettes[4]),
      storeBuilding(BUSINESSES['oldtown-corner'], storePalette),
      house('south-c', 20, 20, 9, 8, wallPalettes[2]),
    ],
    npcs: NPCS,
    businessIds: ['oldtown-corner'],
    props: {
      trees: [
        { x: -14, z: -11 },
        { x: -31, z: 8 },
        { x: 31, z: 4 },
        { x: -31, z: -16 },
        { x: 31, z: -18 },
        { x: -34, z: 24 },
        { x: 34, z: 24 },
        { x: -12, z: -30 },
        { x: 14, z: -30 },
        { x: 28, z: -30 },
        { x: -12, z: 31 },
        { x: 12, z: 31 },
        { x: 6, z: 32 },
        { x: -22, z: -30 },
      ],
      lamps: [
        { x: -11, z: -11 },
        { x: 11, z: -11 },
        { x: -11, z: 11 },
        { x: 11, z: 11 },
        { x: -12, z: 6 },
        { x: 12, z: 6 },
        { x: -12, z: -6 },
        { x: 12, z: -6 },
        { x: -9, z: 29 },
        { x: 9, z: 29 },
      ],
      crates: [
        { x: -9, z: 9 },
        { x: -5, z: 9 },
        { x: 5, z: 9 },
        { x: 9, z: 9 },
        { x: -9, z: -9 },
        { x: -5, z: -9 },
        { x: 5, z: -9 },
        { x: 9, z: -9 },
        { x: -9, z: 2 },
        { x: 9, z: 2 },
        { x: 0, z: -9 },
        { x: -9, z: -2 },
      ],
    },
    decor: [
      { assetId: 'store-sign', x: -8, z: 31.5, yaw: 0, scale: 1 },
      { assetId: 'fountain', x: 0, z: 0, yaw: 0, scale: 1 },
    ],
    obstacles: [{ x: 0, z: 0, w: 5.6, d: 5.6, h: 1.3 }],
    playerSpawn: { x: 12, z: 14 },
  },
};

export const DISTRICT_IDS = Object.keys(DISTRICTS);

export function getDistrict(id: string): DistrictDef | null {
  return DISTRICTS[id] ?? null;
}