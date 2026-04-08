import { memo } from 'react';
import * as THREE from 'three';

// ── Materials (hoisted) ──
const poleMat = new THREE.MeshStandardMaterial({ color: '#8A8D91', roughness: 0.4, metalness: 0.8 });
const frameMat = new THREE.MeshStandardMaterial({ color: '#D0D0D0', roughness: 0.3, metalness: 0.9 });
const panelMat = new THREE.MeshStandardMaterial({ color: '#1A2942', metalness: 0.85, roughness: 0.15 });

export const SolarPanel = memo(({ position }: { position: [number, number, number] }) => {
  return (
    <group position={position} scale={0.45}>
      {/* Base */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.08, 8]} />
        <meshStandardMaterial color="#DDD" roughness={0.9} />
      </mesh>

      {/* Pole */}
      <mesh position={[0, 0.9, 0]} castShadow material={poleMat}>
        <cylinderGeometry args={[0.04, 0.06, 1.7, 6]} />
      </mesh>

      {/* Tilted panel mount */}
      <group position={[0, 1.7, 0]} rotation={[-Math.PI / 6, 0, 0]}>
        {/* Single panel — simpler */}
        <mesh castShadow receiveShadow material={frameMat}>
          <boxGeometry args={[1.8, 1.4, 0.04]} />
        </mesh>
        <mesh position={[0, 0, 0.022]} castShadow material={panelMat}>
          <boxGeometry args={[1.74, 1.34, 0.02]} />
        </mesh>
      </group>
    </group>
  );
});

SolarPanel.displayName = 'SolarPanel';
