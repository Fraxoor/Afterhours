export interface CounterDef {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
}

export interface BusinessDef {
  id: string;
  name: string;
  kind: 'store';
  tagline: string;
  accent: string;
  itemIds: string[];
  counter: CounterDef;
}

export const BUSINESSES: Record<string, BusinessDef> = {
  'oldtown-corner': {
    id: 'oldtown-corner',
    name: 'Corner Store',
    kind: 'store',
    tagline: 'Milk, bread, and whatever else you need.',
    accent: '#e0a458',
    itemIds: ['coffee', 'bread', 'milk', 'biscuit', 'soap', 'newspaper'],
    counter: { x: 0, z: 24.5, w: 7, d: 1.2, h: 1.1 },
  },
};

export const BUSINESS_LIST = Object.values(BUSINESSES);

export function getBusiness(id: string): BusinessDef | null {
  return BUSINESSES[id] ?? null;
}