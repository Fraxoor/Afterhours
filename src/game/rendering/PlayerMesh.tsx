import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulation } from './useSimulation';

/** Stylised low-poly walker: blocky body, pivot-animated legs, 8-way facing. */
export function PlayerMesh() {
  const sim = useSimulation();
  const group = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const root = group.current;
    if (!root) return;

    const position = sim.playerPosition;
    root.position.set(position.x, 0, position.z);
    root.rotation.y = sim.playerFacing;

    const moving = sim.playerMoving;
    const phase = sim.playerPhase;
    const swing = moving ? Math.sin(phase) * 0.62 : 0;

    if (leftLeg.current) leftLeg.current.rotation.x = swing;
    if (rightLeg.current) rightLeg.current.rotation.x = -swing;
    if (torso.current) torso.current.position.y = Math.abs(Math.cos(phase)) * 0.045 * (moving ? 1 : 0);
  });

  return (
    <group ref={group}>
      <group ref={leftLeg} position={[-0.17, 0, 0]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.22, 0.84, 0.28]} />
          <meshStandardMaterial color="#3d4a63" roughness={0.9} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.17, 0, 0]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.22, 0.84, 0.28]} />
          <meshStandardMaterial color="#33405a" roughness={0.9} />
        </mesh>
      </group>
      <mesh ref={torso} position={[0, 1.02, 0]} castShadow>
        <boxGeometry args={[0.56, 0.62, 0.3]} />
        <meshStandardMaterial color="#3f6f72" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial color="#e8b48f" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.66, 0.02]}>
        <boxGeometry args={[0.34, 0.16, 0.22]} />
        <meshStandardMaterial color="#4a3428" roughness={0.9} />
      </mesh>
      <mesh position={[-0.34, 1.04, 0]} castShadow>
        <boxGeometry args={[0.16, 0.5, 0.24]} />
        <meshStandardMaterial color="#356064" roughness={0.85} />
      </mesh>
    </group>
  );
}