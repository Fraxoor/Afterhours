import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulation } from './useSimulation';
import { setWindowGlow } from './windowMaterial';

export function Lighting() {
  const sim = useSimulation();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);

  const daySky = useRef(new THREE.Color('#bfd7e8'));
  const nightSky = useRef(new THREE.Color('#0f1826'));
  const daySun = useRef(new THREE.Color('#fff0d4'));
  const nightSun = useRef(new THREE.Color('#5d6f92'));
  const tint = useRef(new THREE.Color());

  useFrame(({ scene }) => {
    const daylight = sim.daylight;
    const night = 1 - daylight;
    const angle = (sim.minutes / 1440) * Math.PI * 2;

    if (sun.current) {
      sun.current.position.set(Math.cos(angle) * 45, Math.sin(angle) * 45 + 25, 35);
      sun.current.intensity = 0.25 + 1.15 * daylight;
      sun.current.color.copy(daySun.current).lerp(nightSun.current, night);
    }
    if (hemi.current) hemi.current.intensity = 0.55 + 0.6 * daylight;
    if (ambient.current) ambient.current.intensity = 0.12 + 0.28 * daylight;

    tint.current.copy(daySky.current).lerp(nightSky.current, night * 0.92);
    if (scene.background instanceof THREE.Color) scene.background.copy(tint.current);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(tint.current);

    setWindowGlow(daylight);
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.4} />
      <hemisphereLight ref={hemi} color="#bfd7e8" groundColor="#5b5142" intensity={1} />
      <directionalLight ref={sun} color="#fff0d4" intensity={1.2} position={[30, 40, 20]} />
    </>
  );
}