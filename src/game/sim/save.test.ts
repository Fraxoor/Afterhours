import { describe, expect, it } from 'vitest';
import { createSave, parseSave, SAVE_VERSION } from './save';

const validSave = () =>
  createSave({
    money: 42,
    inventory: { bread: 2, coffee: 1 },
    player: { x: -3.5, z: 12 },
    time: { minutes: 361, day: 3 },
  });

describe('save data', () => {
  it('round-trips a valid save through JSON', () => {
    const parsed = parseSave(JSON.parse(JSON.stringify(validSave())));
    expect(parsed).not.toBeNull();
    expect(parsed?.money).toBe(42);
    expect(parsed?.inventory.bread).toBe(2);
    expect(parsed?.player).toEqual({ x: -3.5, z: 12 });
    expect(parsed?.time.minutes).toBe(361);
    expect(parsed?.time.day).toBe(3);
  });

  it('rejects a different save version', () => {
    const save = validSave();
    expect(parseSave({ ...save, version: SAVE_VERSION + 1 })).toBeNull();
  });

  it('rejects negative money', () => {
    const save = validSave();
    expect(parseSave({ ...save, money: -1 })).toBeNull();
  });

  it('drops invalid inventory entries and wraps time', () => {
    const parsed = parseSave({
      version: SAVE_VERSION,
      money: 10,
      inventory: { bread: 3, evil: -1, zero: 0 },
      player: { x: 0, z: 0 },
      time: { minutes: 1500, day: 1 },
      savedAt: '',
    });
    expect(parsed?.inventory.bread).toBe(3);
    expect(parsed?.inventory.evil).toBeUndefined();
    expect(parsed?.inventory.zero).toBeUndefined();
    expect(parsed?.time.minutes).toBe(60);
  });

  it('rejects malformed player positions', () => {
    const save = validSave();
    expect(parseSave({ ...save, player: { x: Number.NaN, z: 0 } })).toBeNull();
    expect(parseSave({ ...save, player: { x: 0 } })).toBeNull();
  });
});