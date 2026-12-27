import type { InputState } from './types';

const MOVEMENT_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

/** Keyboard state plus the action keys (E interact, Escape cancel). */
export class InputManager {
  private readonly keys = new Set<string>();
  private readonly onInteract: () => void;
  private readonly onCancel: () => void;

  constructor(onInteract: () => void, onCancel: () => void) {
    this.onInteract = onInteract;
    this.onCancel = onCancel;
    window.addEventListener('keydown', this.keyDown);
    window.addEventListener('keyup', this.keyUp);
    window.addEventListener('blur', this.clear);
  }

  private keyDown = (event: KeyboardEvent): void => {
    this.keys.add(event.code);

    if (event.code === 'KeyE') {
      event.preventDefault();
      this.onInteract();
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      this.onCancel();
      return;
    }
    if (MOVEMENT_CODES.has(event.code)) event.preventDefault();
  };

  private keyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code);
  };

  private clear = (): void => {
    this.keys.clear();
  };

  read(): InputState {
    return {
      up: this.keys.has('KeyW') || this.keys.has('ArrowUp'),
      down: this.keys.has('KeyS') || this.keys.has('ArrowDown'),
      left: this.keys.has('KeyA') || this.keys.has('ArrowLeft'),
      right: this.keys.has('KeyD') || this.keys.has('ArrowRight'),
    };
  }

  /** Programmatic equivalent of a key down (used by touch controls). */
  press(code: string): void {
    if (this.keys.has(code)) return;
    this.keys.add(code);
    if (code === 'KeyE') this.onInteract();
    else if (code === 'Escape') this.onCancel();
  }

  release(code: string): void {
    this.keys.delete(code);
  }

  interact(): void {
    this.onInteract();
  }

  cancel(): void {
    this.onCancel();
  }

  dispose(): void {
    window.removeEventListener('keydown', this.keyDown);
    window.removeEventListener('keyup', this.keyUp);
    window.removeEventListener('blur', this.clear);
  }
}