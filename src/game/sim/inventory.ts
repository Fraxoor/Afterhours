import type { ItemDef } from '../data/items';

export type Inventory = Record<string, number>;

export type PurchaseResult =
  | { ok: true; money: number; inventory: Inventory }
  | {
      ok: false;
      reason: 'unknown-item' | 'insufficient-funds' | 'invalid-quantity' | 'invalid-panel';
      money: number;
      inventory: Inventory;
    };

export function emptyInventory(): Inventory {
  return {};
}

export function countItem(inventory: Inventory, itemId: string): number {
  return inventory[itemId] ?? 0;
}

export function addItem(inventory: Inventory, itemId: string, quantity = 1): Inventory {
  if (quantity <= 0) return inventory;
  return { ...inventory, [itemId]: countItem(inventory, itemId) + quantity };
}

export function removeItem(inventory: Inventory, itemId: string, quantity = 1): Inventory {
  const current = countItem(inventory, itemId);
  if (current <= 0) return inventory;
  const next = current - quantity;
  const copy: Inventory = { ...inventory };
  if (next > 0) copy[itemId] = next;
  else delete copy[itemId];
  return copy;
}

export function itemCost(item: ItemDef, quantity = 1): number {
  return item.price * quantity;
}

/**
 * Pure purchase transaction: no React, no physics, no side effects.
 * Returns the new money/inventory or a reason for failure.
 */
export function purchase(
  money: number,
  inventory: Inventory,
  item: ItemDef,
  quantity = 1,
): PurchaseResult {
  if (!Number.isFinite(money) || !Number.isInteger(quantity) || quantity <= 0) {
    return { ok: false, reason: 'invalid-quantity', money, inventory };
  }
  const cost = itemCost(item, quantity);
  if (money < cost) {
    return { ok: false, reason: 'insufficient-funds', money, inventory };
  }
  return {
    ok: true,
    money: money - cost,
    inventory: addItem(inventory, item.id, quantity),
  };
}

export function formatMoney(value: number): string {
  return Math.max(0, Math.round(value)).toString();
}