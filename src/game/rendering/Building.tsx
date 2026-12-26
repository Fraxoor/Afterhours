import { useMemo } from 'react';
import { windowMaterial } from './windowMaterial';
import {
  type BuildingDef,
  type GableRoof,
  type FlatRoof,
  type RoofDef,
  type WallBox,
  type WindowSpec,
} from '../data/buildings';

function Solid({ box, color }: { box: WallBox; color: string }) {
  const height = box.h ?? 3.2;
  return (
    <mesh position={[box.x, height / 2, box.z]} castShadow receiveShadow>
      <boxGeometry args={[box.w, height, box.d]} />
      <meshStandardMaterial color={color} roughness={0.9} flatShading />
    </mesh>
  );
}

function Window({ spec }: { spec: WindowSpec }) {
  const isSide = spec.face === 'east' || spec.face === 'west';
  return (
    <mesh
      position={[spec.x, spec.y, spec.z]}
      rotation={[0, spec.face === 'east' ? Math.PI / 2 : spec.face === 'west' ? -Math.PI / 2 : 0, 0]}
    >
      <boxGeometry args={[isSide ? 0.1 : spec.w, spec.h, isSide ? spec.w : 0.1]} />
      <primitive object={windowMaterial} attach="material" />
    </mesh>
  );
}

function GableRoof({ roof, wallHeight }: { roof: GableRoof; wallHeight: number }) {
  const overhang = 0.6;
  const eave = roof.d / 2 + overhang;
  const angle = Math.atan2(roof.height, eave);
  const length = Math.hypot(roof.height, eave);
  const y = wallHeight + roof.height / 2;

  return (
    <group>
      <mesh position={[0, y, eave / 2]} rotation={[angle, 0, 0]} castShadow>
        <boxGeometry args={[roof.w, 0.28, length]} />
        <meshStandardMaterial color={roof.color} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, y, -eave / 2]} rotation={[-angle, 0, 0]} castShadow>
        <boxGeometry args={[roof.w, 0.28, length]} />
        <meshStandardMaterial color={roof.color} roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function FlatRoof({ roof, wallHeight }: { roof: FlatRoof; wallHeight: number }) {
  return (
    <mesh position={[0, wallHeight + roof.height / 2, 0]} castShadow>
      <boxGeometry args={[roof.w, roof.height, roof.d]} />
      <meshStandardMaterial color={roof.color} roughness={0.95} flatShading />
    </mesh>
  );
}

function Roof({ roof, wallHeight }: { roof: RoofDef; wallHeight: number }) {
  if (roof.kind === 'gable') return <GableRoof roof={roof} wallHeight={wallHeight} />;
  return <FlatRoof roof={roof} wallHeight={wallHeight} />;
}

function Door({ x, z, w, h }: { x: number; z: number; w: number; h: number }) {
  return (
    <group>
      <mesh position={[x, h / 2, z]}>
        <boxGeometry args={[w, h, 0.18]} />
        <meshStandardMaterial color="#5b3d2b" roughness={0.85} />
      </mesh>
      <mesh position={[x, h + 0.12, z]}>
        <boxGeometry args={[w + 0.3, 0.18, 0.3]} />
        <meshStandardMaterial color="#3f2d22" roughness={0.9} />
      </mesh>
    </group>
  );
}

/** One modular building: walls, solids, roof, windows and door. */
export function Building({ def }: { def: BuildingDef }) {
  const windows = useMemo(() => def.windows, [def]);
  const walls = useMemo(() => def.walls, [def]);
  const solids = useMemo(() => def.solids, [def]);

  return (
    <group>
      {walls.map((box, index) => (
        <Solid key={`wall-${index}`} box={box} color={def.wallColor} />
      ))}
      {solids.map((box, index) => (
        <Solid key={`solid-${index}`} box={box} color={def.trimColor} />
      ))}
      <Roof roof={def.roof} wallHeight={def.wallHeight} />
      {windows.map((spec, index) => (
        <Window key={`window-${index}`} spec={spec} />
      ))}
      {def.door ? (
        <Door x={def.door.x} z={def.door.z} w={def.door.w} h={def.door.h} />
      ) : null}
    </group>
  );
}