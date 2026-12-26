import type { BusinessDef } from './businesses';

export interface WallBox {
  x: number;
  z: number;
  w: number;
  d: number;
  /** Height in world units. Defaults to 3.2. */
  h?: number;
}

export type WindowFace = 'north' | 'south' | 'east' | 'west';

export interface WindowSpec {
  x: number;
  z: number;
  y: number;
  w: number;
  h: number;
  face: WindowFace;
}

export interface GableRoof {
  kind: 'gable';
  /** Base width including overhang. */
  w: number;
  d: number;
  height: number;
  color: string;
}

export interface FlatRoof {
  kind: 'flat';
  w: number;
  d: number;
  height: number;
  color: string;
}

export type RoofDef = GableRoof | FlatRoof;

export interface Palette {
  wall: string;
  roof: string;
  trim: string;
}

export interface BuildingDef {
  id: string;
  kind: 'house' | 'store';
  /** Wall height, used to place roofs on top of the walls. */
  wallHeight: number;
  wallColor: string;
  roofColor: string;
  trimColor: string;
  /** Solid wall/box segments, axis-aligned, centred on (x, z). */
  walls: WallBox[];
  /** Extra solid geometry (counters, stands...). */
  solids: WallBox[];
  windows: WindowSpec[];
  door: { x: number; z: number; w: number; h: number; face: 'south' } | null;
  roof: RoofDef;
}

export const DEFAULT_WALL_HEIGHT = 3.2;
export const DEFAULT_WALL_THICKNESS = 0.35;

function gable(w: number, d: number, height: number, color: string): GableRoof {
  return { kind: 'gable', w, d, height, color };
}

/**
 * Builds a modular house: four walls with a centred front door, windows on all
 * sides, and a low-poly pyramid roof. All geometry is authored in world space so
 * the collision system can reuse the same boxes without a second source of truth.
 */
export function house(
  id: string,
  cx: number,
  cz: number,
  w: number,
  d: number,
  palette: Palette,
  opts: { doorWidth?: number; wallHeight?: number; roofHeight?: number } = {},
): BuildingDef {
  const wallH = opts.wallHeight ?? DEFAULT_WALL_HEIGHT;
  const t = DEFAULT_WALL_THICKNESS;
  const doorW = opts.doorWidth ?? 1.4;
  const halfW = w / 2;
  const halfD = d / 2;
  const southZ = cz + halfD + t / 2;
  const sideW = (w - doorW) / 2;

  const walls: WallBox[] = [
    { x: cx, z: cz - halfD - t / 2, w, d: t, h: wallH },
    { x: cx - sideW / 2, z: southZ, w: sideW, d: t, h: wallH },
    { x: cx + doorW + sideW / 2, z: southZ, w: sideW, d: t, h: wallH },
    { x: cx - halfW - t / 2, z: cz, w: t, d: d, h: wallH },
    { x: cx + halfW + t / 2, z: cz, w: t, d: d, h: wallH },
  ];

  const windowH = 1.25;
  const windows: WindowSpec[] = [
    {
      x: cx - w * 0.22,
      z: cz - halfD - t - 0.03,
      y: 1.75,
      w: Math.min(1.5, w * 0.22),
      h: windowH,
      face: 'north',
    },
    {
      x: cx + w * 0.22,
      z: cz - halfD - t - 0.03,
      y: 1.75,
      w: Math.min(1.5, w * 0.22),
      h: windowH,
      face: 'north',
    },
    {
      x: cx - doorW / 2 - 1.7,
      z: southZ + t + 0.03,
      y: 1.75,
      w: 1.15,
      h: windowH,
      face: 'south',
    },
    {
      x: cx + doorW / 2 + 1.7,
      z: southZ + t + 0.03,
      y: 1.75,
      w: 1.15,
      h: windowH,
      face: 'south',
    },
    {
      x: cx + halfW + t + 0.03,
      z: cz - d * 0.18,
      y: 1.75,
      w: 1.15,
      h: windowH,
      face: 'east',
    },
    {
      x: cx - halfW - t - 0.03,
      z: cz - d * 0.18,
      y: 1.75,
      w: 1.15,
      h: windowH,
      face: 'west',
    },
  ];

  return {
    id,
    kind: 'house',
    wallHeight: wallH,
    wallColor: palette.wall,
    roofColor: palette.roof,
    trimColor: palette.trim,
    walls,
    solids: [],
    windows,
    door: { x: cx, z: cz + halfD + t + 0.12, w: doorW, h: 2.6, face: 'south' },
    roof: gable(w + 1.2, d + 1.2, opts.roofHeight ?? 2.2, palette.roof),
  };
}

/**
 * Convenience store: taller box, large shopfront, flat roof, and a counter
 * solid derived from the business data so the collision and the interactable
 * share one definition.
 */
export function storeBuilding(business: BusinessDef, palette: Palette): BuildingDef {
  const w = 11;
  const d = 9;
  const wallH = 3.8;
  const t = 0.4;
  const doorW = 2.6;
  const cx = business.counter.x;
  const cz = 26;
  const halfW = w / 2;
  const halfD = d / 2;
  const southZ = cz + halfD + t / 2;
  const sideW = (w - doorW) / 2;

  const walls: WallBox[] = [
    { x: cx, z: cz - halfD - t / 2, w, d: t, h: wallH },
    { x: cx - sideW / 2, z: southZ, w: sideW, d: t, h: wallH },
    { x: cx + doorW + sideW / 2, z: southZ, w: sideW, d: t, h: wallH },
    { x: cx - halfW - t / 2, z: cz, w: t, d: d, h: wallH },
    { x: cx + halfW + t / 2, z: cz, w: t, d: d, h: wallH },
  ];

  const c = business.counter;
  const solids: WallBox[] = [
    { x: c.x, z: c.z, w: c.w, d: c.d, h: c.h },
    // Shelving unit behind the counter.
    { x: c.x, z: c.z - 3.2, w: 5.5, d: 0.5, h: 2.4 },
  ];

  const windows: WindowSpec[] = [
    {
      x: cx - doorW / 2 - 2.1,
      z: southZ + t + 0.04,
      y: 2.05,
      w: 2.3,
      h: 1.95,
      face: 'south',
    },
    {
      x: cx + doorW / 2 + 2.1,
      z: southZ + t + 0.04,
      y: 2.05,
      w: 2.3,
      h: 1.95,
      face: 'south',
    },
    {
      x: cx + halfW + t + 0.04,
      z: cz - d * 0.22,
      y: 2.1,
      w: 2.1,
      h: 1.9,
      face: 'east',
    },
    {
      x: cx - halfW - t - 0.04,
      z: cz - d * 0.22,
      y: 2.1,
      w: 2.1,
      h: 1.9,
      face: 'west',
    },
  ];

  return {
    id: business.id,
    kind: 'store',
    wallHeight: wallH,
    wallColor: palette.wall,
    roofColor: palette.roof,
    trimColor: palette.trim,
    walls,
    solids,
    windows,
    door: { x: cx, z: cz + halfD + t + 0.15, w: doorW, h: 3.1, face: 'south' },
    roof: { kind: 'flat', w: w + 1.4, d: d + 1.4, height: 0.5, color: palette.roof },
  };
}