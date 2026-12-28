import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulation } from './useSimulation';
import { useUiStore } from '../store/uiStore';

const CAMERA_OFFSET = new THREE.Vector3(26, 34, 26);
const DEFAULT_VIEW_HEIGHT = 32;

function isOrthographicCamera(camera: THREE.Camera): camera is THREE.OrthographicCamera {
  // The flag works across duplicated three copies, unlike instanceof.
  return (camera as THREE.OrthographicCamera).isOrthographicCamera === true;
}

/**
 * Orthographic isometric camera that smoothly follows the player and zooms with
 * the wheel. Projection is recomputed every frame so resizing and zooming stay
 * correct on any aspect ratio.
 */
export function CameraRig() {
  const sim = useSimulation();
  const { gl, size } = useThree();
  const focus = useRef(new THREE.Vector3(0, 0, 0));
  const initialized = useRef(false);

  useEffect(() => {
    const element = gl.domElement;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0012);
      useUiStore.getState().setZoom(useUiStore.getState().zoom * factor);
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [gl]);

  useFrame((state, delta) => {
    const camera = state.camera;
    // Don't use instanceof here: the app can end up with more than one copy of
    // three in the bundle, which would make this false and leave the camera at
    // its default position (inside the world).
    if (!isOrthographicCamera(camera)) return;

    if (!initialized.current) {
      focus.current.set(sim.playerPosition.x, 0, sim.playerPosition.z);
      initialized.current = true;
    }

    focus.current.x = THREE.MathUtils.damp(focus.current.x, sim.playerPosition.x, 7, delta);
    focus.current.z = THREE.MathUtils.damp(focus.current.z, sim.playerPosition.z, 7, delta);

    const zoom = useUiStore.getState().zoom;
    const viewHeight = DEFAULT_VIEW_HEIGHT / zoom;
    const aspect = size.width / Math.max(1, size.height);

    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.left = (-viewHeight / 2) * aspect;
    camera.right = (viewHeight / 2) * aspect;
    camera.updateProjectionMatrix();

    camera.position.set(
      focus.current.x + CAMERA_OFFSET.x,
      CAMERA_OFFSET.y,
      focus.current.z + CAMERA_OFFSET.z,
    );
    camera.lookAt(focus.current.x, 0, focus.current.z);

    const debug = import.meta.env.DEV || new URLSearchParams(window.location.search).has('debug');

    if (debug) {
      const project = (x: number, y: number, z: number) => {
        const point = new THREE.Vector3(x, y, z).project(camera);
        return {
          x: Math.round((point.x * 0.5 + 0.5) * size.width),
          y: Math.round((-point.y * 0.5 + 0.5) * size.height),
          behind: point.z > 1,
        };
      };
      (window as unknown as Record<string, unknown>).__scene = state.scene;
      (window as unknown as Record<string, unknown>).__camera = camera;
      (window as unknown as Record<string, unknown>).__debugProject = project;
      (window as unknown as Record<string, unknown>).__playerScreen = project(
        sim.playerPosition.x,
        1,
        sim.playerPosition.z,
      );
    }
  });

  return null;
}