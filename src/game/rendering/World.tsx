import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec2 } from '../data/district';
import { useSimulation } from './useSimulation';
import { Building } from './Building';
import { Decor } from './Decor';
import { useUiStore } from '../store/uiStore';

function Ground({ grass, road, plaza }: { grass: string; road: string; plaza: string }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color={grass} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <planeGeometry args={[84, 20]} />
        <meshStandardMaterial color={road} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]}>
        <planeGeometry args={[16, 84]} />
        <meshStandardMaterial color={road} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color={plaza} roughness={1} />
      </mesh>
    </group>
  );
}

function InstancedTrees({ positions }: { positions: Vec2[] }) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const foliageRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(0.18, 0.28, 1.5, 5), []);
  const foliageGeo = useMemo(() => new THREE.ConeGeometry(1.15, 2.9, 6), []);

  useEffect(() => {
    positions.forEach((position, index) => {
      const scale = 0.9 + (index % 3) * 0.18;

      dummy.position.set(position.x, 0.75, position.z);
      dummy.rotation.set(0, (index * 2.399) % (Math.PI * 2), 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(index, dummy.matrix);
      trunkRef.current?.setColorAt(
        index,
        color.setHSL(0.07, 0.22, 0.22 + (index % 4) * 0.035),
      );

      dummy.position.y = 2.05;
      dummy.updateMatrix();
      foliageRef.current?.setMatrixAt(index, dummy.matrix);
      foliageRef.current?.setColorAt(
        index,
        color.setHSL(0.27, 0.34, 0.26 + (index % 3) * 0.05),
      );
    });

    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (foliageRef.current) foliageRef.current.instanceMatrix.needsUpdate = true;
    const trunkColor = trunkRef.current?.instanceColor;
    const foliageColor = foliageRef.current?.instanceColor;
    if (trunkColor) trunkColor.needsUpdate = true;
    if (foliageColor) foliageColor.needsUpdate = true;
  }, [positions, dummy, color]);

  return (
    <>
      <instancedMesh
        ref={trunkRef}
        args={[trunkGeo, undefined, positions.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={1} />
      </instancedMesh>
      <instancedMesh
        ref={foliageRef}
        args={[foliageGeo, undefined, positions.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={1} />
      </instancedMesh>
    </>
  );
}

function InstancedLamps({ positions }: { positions: Vec2[] }) {
  const postRef = useRef<THREE.InstancedMesh>(null);
  const lanternRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const lanternMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: '#241f1a',
      emissive: '#ffb45e',
      emissiveIntensity: 0,
      roughness: 0.5,
    }),
    [],
  );
  const postGeo = useMemo(() => new THREE.CylinderGeometry(0.12, 0.16, 3.8, 5), []);
  const lanternGeo = useMemo(() => new THREE.BoxGeometry(0.55, 0.65, 0.55), []);

  useEffect(() => {
    positions.forEach((position, index) => {
      dummy.position.set(position.x, 1.9, position.z);
      dummy.rotation.set(0, index, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      postRef.current?.setMatrixAt(index, dummy.matrix);

      dummy.position.y = 4.15;
      dummy.updateMatrix();
      lanternRef.current?.setMatrixAt(index, dummy.matrix);
    });
    if (postRef.current) postRef.current.instanceMatrix.needsUpdate = true;
    if (lanternRef.current) lanternRef.current.instanceMatrix.needsUpdate = true;
  }, [positions, dummy]);

  useFrame(() => {
    const daylight = useUiStore.getState().snapshot?.daylight ?? 1;
    lanternMaterial.emissiveIntensity = 0.12 + (1 - daylight) * 2.6;
  });

  return (
    <>
      <instancedMesh ref={postRef} args={[postGeo, undefined, positions.length]} frustumCulled={false}>
        <meshStandardMaterial color="#4a4640" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={lanternRef} args={[lanternGeo, lanternMaterial, positions.length]} frustumCulled={false} />
    </>
  );
}

function InstancedCrates({ positions }: { positions: Vec2[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const geometry = useMemo(() => new THREE.BoxGeometry(1.15, 1.15, 1.15), []);

  useEffect(() => {
    positions.forEach((position, index) => {
      dummy.position.set(position.x, 0.58, position.z);
      dummy.rotation.set(0, (index * 1.7) % (Math.PI * 2), 0);
      dummy.scale.setScalar(0.92 + (index % 3) * 0.07);
      dummy.updateMatrix();
      ref.current?.setMatrixAt(index, dummy.matrix);
      ref.current?.setColorAt(
        index,
        color.setHSL(0.08, 0.28, 0.38 + (index % 4) * 0.05),
      );
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    const instanceColor = ref.current?.instanceColor;
    if (instanceColor) instanceColor.needsUpdate = true;
  }, [positions, dummy, color]);

  return (
    <instancedMesh ref={ref} args={[geometry, undefined, positions.length]} frustumCulled={false}>
      <meshStandardMaterial color="#ffffff" roughness={0.9} />
    </instancedMesh>
  );
}

function InteractionTarget() {
  const sim = useSimulation();
  const snapshot = useUiStore((state) => state.snapshot);
  const promptId = snapshot?.prompt?.id ?? null;
  const ref = useRef<THREE.Group>(null);

  const target = useMemo(() => {
    if (!promptId) return null;
    return sim.interactables.find((item) => item.id === promptId) ?? null;
  }, [promptId, sim.interactables]);

  useFrame((_, delta) => {
    if (!ref.current || !target) return;
    ref.current.position.set(target.x, 1.15, target.z);
    ref.current.rotation.y += delta * 1.6;
    ref.current.scale.setScalar(1 + Math.sin(performance.now() / 280) * 0.1);
  });

  if (!target) return null;

  return (
    <group ref={ref}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.07, 8, 28]} />
        <meshBasicMaterial color="#ffd98a" />
      </mesh>
    </group>
  );
}

export function World() {
  const sim = useSimulation();
  const district = sim.district;

  return (
    <group>
      <Ground grass={district.ground.grass} road={district.ground.road} plaza={district.ground.plaza} />
      {sim.buildings.map((building) => (
        <Building key={building.id} def={building} />
      ))}
      <InstancedTrees positions={district.props.trees} />
      <InstancedLamps positions={district.props.lamps} />
      <InstancedCrates positions={district.props.crates} />
      <Decor />
      <InteractionTarget />
    </group>
  );
}