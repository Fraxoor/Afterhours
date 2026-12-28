import { useCallback, useEffect, useRef } from 'react';
import { getActiveInput } from '../sim/inputBridge';
import { useUiStore } from '../store/uiStore';
import { useTouchDevice } from './useTouchDevice';

const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD'] as const;

/**
 * On-screen controls for touch devices. The joystick drives the same input
 * state as WASD, and the big button calls the simulator's interact action.
 */
export function TouchControls() {
  const touch = useTouchDevice();
  const panel = useUiStore((state) => state.snapshot?.panel);
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const pointerId = useRef<number | null>(null);

  const release = useCallback(() => {
    const input = getActiveInput();
    if (!input) return;
    for (const code of MOVE_KEYS) input.release(code);
  }, []);

  const reset = useCallback(() => {
    pointerId.current = null;
    knobRef.current?.style.setProperty('--dx', '0px');
    knobRef.current?.style.setProperty('--dy', '0px');
    release();
  }, [release]);

  useEffect(() => {
    if (!touch) return;
    const onBlur = () => reset();
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [touch, reset]);

  const moveTo = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;

    const rect = base.getBoundingClientRect();
    const max = Math.max(1, rect.width / 2 - 28);
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);

    const length = Math.hypot(dx, dy);
    if (length > max) {
      dx = (dx / length) * max;
      dy = (dy / length) * max;
    }

    knobRef.current?.style.setProperty('--dx', `${dx}px`);
    knobRef.current?.style.setProperty('--dy', `${dy}px`);

    const input = getActiveInput();
    if (!input) return;

    for (const code of MOVE_KEYS) input.release(code);
    if (dy < -max * 0.35) input.press('KeyW');
    if (dy > max * 0.35) input.press('KeyS');
    if (dx < -max * 0.35) input.press('KeyA');
    if (dx > max * 0.35) input.press('KeyD');
  };

  if (!touch || panel) return null;

  return (
    <div className="touch-controls">
      <div
        ref={baseRef}
        className="touch-joystick"
        role="application"
        aria-label="Movement joystick"
        onPointerDown={(event) => {
          event.preventDefault();
          pointerId.current = event.pointerId;
          try {
            baseRef.current?.setPointerCapture(event.pointerId);
          } catch {
            // Synthetic pointer events (and some webviews) have no active
            // pointer to capture; move events still bubble to the joystick.
          }
          moveTo(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (event.pointerId !== pointerId.current) return;
          event.preventDefault();
          moveTo(event.clientX, event.clientY);
        }}
        onPointerUp={(event) => {
          if (event.pointerId !== pointerId.current) return;
          event.preventDefault();
          reset();
        }}
        onPointerCancel={() => reset()}
        onContextMenu={(event) => event.preventDefault()}
      >
        <div ref={knobRef} className="touch-knob" />
      </div>

      <button
        type="button"
        className="touch-interact"
        onPointerDown={(event) => {
          event.preventDefault();
          getActiveInput()?.interact();
        }}
        onContextMenu={(event) => event.preventDefault()}
        aria-label="Interact"
      >
        Interact
      </button>
    </div>
  );
}