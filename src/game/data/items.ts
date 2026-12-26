export interface ItemDef {
  id: string;
  name: string;
  blurb: string;
  price: number;
  icon: string;
}

export const ITEMS: Record<string, ItemDef> = {
  coffee: {
    id: 'coffee',
    name: 'Coffee',
    blurb: 'Hot, strong, and cheap.',
    price: 6,
    icon: '☕',
  },
  bread: {
    id: 'bread',
    name: 'Bread',
    blurb: 'Fresh from the oven this morning.',
    price: 4,
    icon: '🍞',
  },
  milk: {
    id: 'milk',
    name: 'Milk',
    blurb: 'A pint of cold milk.',
    price: 5,
    icon: '🥛',
  },
  biscuit: {
    id: 'biscuit',
    name: 'Biscuits',
    blurb: 'For the walk home.',
    price: 3,
    icon: '🍪',
  },
  soap: {
    id: 'soap',
    name: 'Soap',
    blurb: 'Lemon scented.',
    price: 7,
    icon: '🧼',
  },
  newspaper: {
    id: 'newspaper',
    name: 'Newspaper',
    blurb: 'The evening edition.',
    price: 2,
    icon: '📰',
  },
};

export const ITEM_IDS = Object.keys(ITEMS);

export function getItem(id: string): ItemDef | null {
  return ITEMS[id] ?? null;
}