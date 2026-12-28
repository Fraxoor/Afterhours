import { Canvas } from '@react-three/fiber';
import { World } from './World';
import { PlayerMesh } from './PlayerMesh';
import { Lighting } from './Lighting';
import { CameraRig } from './CameraRig';

/**
 * R3F mount for a single district. Rendering reads transforms from the sim each
 * frame; no React state is written per frame from the render loop.
 */
export function GameCanvas() {
  return (
    <Canvas
      orthographic
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
        <color attach="background" args={['#bfd7e8']} />
        <fog attach="fog" args={['#bfd7e8', 55, 140]} />
        <Lighting />
        <World />
        <PlayerMesh />
        <CameraRig />
      </Canvas>
  );
}