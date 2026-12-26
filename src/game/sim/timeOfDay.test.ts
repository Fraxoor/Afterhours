import { describe, expect, it } from 'vitest';
import { advanceTime, clockParts, createTime, daylightFactor, MINUTES_PER_DAY } from './timeOfDay';

describe('clock', () => {
  it('formats 12-hour time correctly', () => {
    expect(clockParts(9 * 60 + 5).label).toBe('9:05 AM');
    expect(clockParts(13 * 60).label).toBe('1:00 PM');
    expect(clockParts(0).label).toBe('12:00 AM');
    expect(clockParts(720).label).toBe('12:00 PM');
    expect(clockParts(23 * 60 + 59).label).toBe('11:59 PM');
  });

  it('wraps midnight and increments the day', () => {
    const advanced = advanceTime(createTime(1439, 1), 1);
    expect(advanced.minutes).toBe(0);
    expect(advanced.day).toBe(2);
  });

  it('keeps time inside a day when created with out-of-range values', () => {
    const time = createTime(MINUTES_PER_DAY + 10, 1);
    expect(time.minutes).toBe(MINUTES_PER_DAY - 1);
  });

  it('treats noon as full daylight and midnight as night', () => {
    expect(daylightFactor(720)).toBeCloseTo(1, 5);
    expect(daylightFactor(0)).toBeCloseTo(0, 5);
  });
});