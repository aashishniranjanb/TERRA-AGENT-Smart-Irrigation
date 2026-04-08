import { memo } from 'react';
import * as THREE from 'three';

// ── Minimal materials (hoisted) ──
const tankMat = new THREE.MeshStandardMaterial({ color: '#B0C8D0', roughness: 0.4, metalness: 0.2 });
const metalMat = new THREE.MeshStandardMaterial({ color: '#666', roughness: 0.5, metalness: 0.8 });
const pipeMat = new THREE.MeshStandardMaterial({ color: '#222', roughness: 0.3, metalness: 0.6 });

export const WaterTank = memo(({ position }: { position: [number, number, number] }) => {
  return (
    <group position={position} scale={0.5}>
      {/* Base pad */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[1.8, 0.08, 1.8]} />
        <meshStandardMaterial color="#DDD" roughness={0.9} />
      </mesh>

      {/* Tank body — low-poly */}
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow material={tankMat}>
        <cylinderGeometry args={[0.7, 0.7, 1.5, 12]} />
      </mesh>

      {/* Top dome */}
      <mesh position={[0, 1.55, 0]} castShadow material={tankMat}>
        <sphereGeometry args={[0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>

      {/* Support legs */}
      {[[-0.4, 0, -0.4], [0.4, 0, -0.4], [-0.4, 0, 0.4], [0.4, 0, 0.4]].map((p, i) => (
        <mesh key={i} position={[p[0], 0.3, p[2]]} castShadow material={metalMat}>
          <cylinderGeometry args={[0.03, 0.03, 0.55, 6]} />
        </mesh>
      ))}

      {/* Output pipe */}
      <mesh position={[0.65, 0.25, 0]} rotation={[0, 0, Math.PI / 2]} castShadow material={pipeMat}>
        <cylinderGeometry args={[0.05, 0.05, 0.3, 8]} />
      </mesh>

      {/* Red valve */}
      <mesh position={[0.65, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.07, 0.015, 6, 12]} />
        <meshStandardMaterial color="#CC3333" />
      </mesh>
    </group>
  );
});

WaterTank.displayName = 'WaterTank';
