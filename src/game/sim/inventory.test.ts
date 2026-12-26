import { describe, expect, it } from 'vitest';
import { addItem, countItem, itemCost, purchase, removeItem } from './inventory';
import { getItem } from '../data/items';

const coffee = getItem('coffee')!;

describe('inventory purchases', () => {
  it('adds and removes items without mutating the original object', () => {
    const original = {};
    const next = addItem(original, 'bread', 2);
    expect(countItem(next, 'bread')).toBe(2);
    expect(countItem(original, 'bread')).toBe(0);

    const removed = removeItem(next, 'bread', 1);
    expect(countItem(removed, 'bread')).toBe(1);
    expect(countItem(removeItem(next, 'bread', 99), 'bread')).toBe(0);
  });

  it('rejects non-positive quantities', () => {
    const result = purchase(100, {}, coffee, 0);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe('invalid-quantity');
  });

  it('deducts money and adds stock', () => {
    const result = purchase(100, {}, coffee, 2);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.money).toBe(88);
      expect(countItem(result.inventory, 'coffee')).toBe(2);
    }
  });

  it('never goes negative and reports insufficient funds', () => {
    const result = purchase(5, {}, coffee, 1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('insufficient-funds');
      expect(result.money).toBe(5);
    }
  });

  it('scales price with quantity', () => {
    expect(itemCost(coffee, 3)).toBe(18);
  });

  it('returns the original inventory when a purchase fails', () => {
    const inventory = { milk: 1 };
    const result = purchase(1, inventory, coffee, 1);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.inventory).toBe(inventory);
  });
});