export interface NpcDef {
  id: string;
  name: string;
  x: number;
  z: number;
  /** Body colour (coat/apron). */
  color: string;
  /** Skin / hair accent used by the renderer. */
  accent: string;
  dialog: string;
  /** Interaction radius in world units. */
  radius: number;
}

export const NPCS: NpcDef[] = [
  {
    id: 'shopkeeper',
    name: 'Mara',
    x: 2.5,
    z: 26.5,
    color: '#c96f4a',
    accent: '#f0c9a8',
    dialog:
      "Morning! Coffee's on the counter — and it's warm, I promise.",
    radius: 2.2,
  },
  {
    id: 'baker',
    name: 'Tomas',
    x: -12,
    z: 16,
    color: '#3f6f72',
    accent: '#e8b48f',
    dialog: 'Fresh bread at the back. Help yourself to a sample.',
    radius: 2.2,
  },
];

export function getNpc(id: string): NpcDef | null {
  return NPCS.find((npc) => npc.id === id) ?? null;
}