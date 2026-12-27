import type { InputManager } from './input';

// The game loop owns one InputManager; touch controls need to reach it without
// threading React state through the render loop. A single active instance is
// enough because AFTERHOURS runs one simulation per page.
let active: InputManager | null = null;

export function setActiveInput(input: InputManager | null): void {
  active = input;
}

export function getActiveInput(): InputManager | null {
  return active;
}