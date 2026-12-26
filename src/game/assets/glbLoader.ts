import type { Group } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ASSETS, type AssetDef } from './assets';

export type AssetStatus = 'loaded' | 'placeholder' | 'error';

export interface AssetBundle {
  models: Record<string, Group>;
  statuses: Record<string, AssetStatus>;
  errors: string[];
}

export type AssetProgress = { done: number; total: number; label: string };

/**
 * Loads every registered model. Missing or broken files never block the game:
 * they fall back to procedural geometry and surface in the loading/notice UI,
 * because a missing asset should degrade, not crash the vertical slice.
 */
export async function loadAssets(
  onProgress: (progress: AssetProgress) => void,
  shouldContinue: () => boolean = () => true,
): Promise<AssetBundle> {
  const bundle: AssetBundle = { models: {}, statuses: {}, errors: [] };
  const loader = new GLTFLoader();
  const total = ASSETS.length;
  let done = 0;

  const report = (label: string) => {
    done += 1;
    onProgress({ done, total, label });
  };

  for (const asset of ASSETS) {
    if (!shouldContinue()) break;

    if (!asset.url) {
      bundle.statuses[asset.id] = 'placeholder';
      report(`${asset.id}: procedural fallback`);
      continue;
    }

    try {
      const gltf = await loader.loadAsync(asset.url);
      bundle.models[asset.id] = gltf.scene;
      bundle.statuses[asset.id] = 'loaded';
      report(`${asset.id}: loaded`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      bundle.statuses[asset.id] = 'error';
      bundle.errors.push(`${asset.id} (${asset.url}): ${message}`);
      report(`${asset.id}: placeholder (load error)`);
    }
  }

  return bundle;
}

export function isModelReady(asset: AssetDef, bundle: AssetBundle): boolean {
  return Boolean(asset.url && bundle.models[asset.id]);
}