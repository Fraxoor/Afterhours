import { Clone } from '@react-three/drei';
import { useSimulation } from './useSimulation';
import { getAsset } from '../assets/assets';

function FallbackSign() {
  return (
    <group>
      <mesh position={[0, 1.8, 0]}>
        <boxGeometry args={[0.45, 3.2, 0.45]} />
        <meshStandardMaterial color="#8a5a3b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 3.15, 0.4]}>
        <boxGeometry args={[3.8, 2.0, 0.24]} />
        <meshStandardMaterial color="#8a5a3b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.3, 0.4]}>
        <boxGeometry args={[4.0, 0.3, 0.3]} />
        <meshStandardMaterial color="#e0a458" roughness={0.5} />
      </mesh>
    </group>
  );
}

function FallbackFountain() {
  return (
    <group>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[2.4, 2.7, 0.4, 24]} />
        <meshStandardMaterial color="#cfd3cf" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[2.2, 2.4, 1.1, 24, 1, true]} />
        <meshStandardMaterial color="#cfd3cf" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[2.05, 2.05, 0.1, 24]} />
        <meshStandardMaterial color="#5f9aa8" roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.85, 0.35, 0.85, 16]} />
        <meshStandardMaterial color="#cfd3cf" roughness={0.95} />
      </mesh>
    </group>
  );
}

function Fallback({ assetId }: { assetId: string }) {
  if (assetId === 'fountain') return <FallbackFountain />;
  return <FallbackSign />;
}

/** Places GLB models from the asset bundle, with procedural fallback per asset. */
export function Decor() {
  const sim = useSimulation();
  const district = sim.district;

  return (
    <group>
      {district.decor.map((placement) => {
        const asset = getAsset(placement.assetId);
        const model = asset ? sim.assets.models[asset.id] : null;

        if (!model) {
          return (
            <group key={placement.assetId} position={[placement.x, 0, placement.z]} rotation={[0, placement.yaw, 0]} scale={placement.scale}>
              <Fallback assetId={placement.assetId} />
            </group>
          );
        }

        return (
          <Clone
            key={placement.assetId}
            object={model}
            position={[placement.x, 0, placement.z]}
            rotation={[0, placement.yaw, 0]}
            scale={placement.scale}
          />
        );
      })}
    </group>
  );
}