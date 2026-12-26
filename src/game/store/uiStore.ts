import { create } from 'zustand';
import type { Snapshot } from '../sim/types';

interface UiState {
  snapshot: Snapshot | null;
  zoom: number;
  error: string | null;
  applySnapshot(snapshot: Snapshot): void;
  setZoom(zoom: number): void;
  setError(error: string | null): void;
}

/** UI mirror of the simulation. The sim remains the source of truth. */
export const useUiStore = create<UiState>((set) => ({
  snapshot: null,
  zoom: 1,
  error: null,
  applySnapshot: (snapshot) => set({ snapshot }),
  setZoom: (zoom) => set({ zoom: Math.min(1.7, Math.max(0.75, zoom)) }),
  setError: (error) => set({ error }),
}));