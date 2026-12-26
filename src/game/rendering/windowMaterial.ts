import { MeshStandardMaterial } from 'three';

/** Shared window material so night lighting can raise every pane at once. */
export const windowMaterial = new MeshStandardMaterial({
  color: '#2b3038',
  emissive: '#ffb45e',
  emissiveIntensity: 0.45,
  roughness: 0.55,
});

export function setWindowGlow(daylight: number): void {
  windowMaterial.emissiveIntensity = 0.35 + (1 - daylight) * 1.7;
}
