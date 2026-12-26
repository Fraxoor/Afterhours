import { clamp, smoothstep } from './math';

export const MINUTES_PER_DAY = 1440;
/** Game minutes elapsed per real second (1 day = 6 real minutes). */
export const MINUTES_PER_SECOND = 4;

export interface TimeState {
  minutes: number;
  day: number;
}

export function createTime(minutes = 9 * 60, day = 1): TimeState {
  return { minutes: clamp(minutes, 0, MINUTES_PER_DAY - 1), day };
}

/** Advances the clock, wrapping at midnight and bumping the day counter. */
export function advanceTime(time: TimeState, dtMinutes: number): TimeState {
  if (dtMinutes <= 0) return time;
  let minutes = time.minutes + dtMinutes;
  let day = time.day;
  while (minutes >= MINUTES_PER_DAY) {
    minutes -= MINUTES_PER_DAY;
    day += 1;
  }
  return { minutes, day };
}

export interface ClockParts {
  hours: number;
  minutes: number;
  label: string;
  isNight: boolean;
}

export function clockParts(minutes: number): ClockParts {
  const safe = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = Math.floor(safe / 60);
  const mins = Math.floor(safe % 60);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const twelve = hours % 12 === 0 ? 12 : hours % 12;
  return {
    hours,
    minutes: mins,
    label: `${twelve}:${mins.toString().padStart(2, '0')} ${suffix}`,
    isNight: hours < 6 || hours >= 20,
  };
}

/**
 * 0 = deep night, 1 = full daylight. Sun elevation drives the value so the
 * renderer can lerp lights, fog and emissive props off a single number.
 */
export function daylightFactor(minutes: number): number {
  const angle = ((minutes % MINUTES_PER_DAY) / MINUTES_PER_DAY) * Math.PI * 2 - Math.PI / 2;
  const elevation = Math.sin(angle);
  return smoothstep(-0.12, 0.35, elevation);
}

export function isNight(minutes: number): boolean {
  return daylightFactor(minutes) < 0.15;
}