import type { Simulation } from './sim/sim';
import { InputManager } from './sim/input';
import { setActiveInput, getActiveInput } from './sim/inputBridge';

/**
 * Bridges the simulation to the browser frame loop. All input handling lives
 * here; the sim itself is framework agnostic and takes an InputState per tick.
 */
export class GameSession {
  private readonly sim: Simulation;
  private readonly input: InputManager;
  private raf = 0;
  private last = 0;

  constructor(sim: Simulation) {
    this.sim = sim;
    this.input = new InputManager(() => sim.interact(), () => sim.closePanel());
    setActiveInput(this.input);
  }

  start(): void {
    this.last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - this.last) / 1000, 0.1);
      this.last = now;
      this.sim.step(dt, this.input.read());
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  dispose(): void {
    // Stop the loop and input only. The Simulation outlives a single effect
    // mount (React StrictMode remounts effects in development), so the owner
    // (App) owns its lifetime and disposes it on real unmount.
    cancelAnimationFrame(this.raf);
    this.input.dispose();
    if (getActiveInput() === this.input) setActiveInput(null);
  }
}