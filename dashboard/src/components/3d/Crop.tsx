import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ── Shared materials (created once) ──
const stemMat = new THREE.MeshStandardMaterial({ color: '#3B5E2F', roughness: 0.8 });
const sensorBoxMat = new THREE.MeshStandardMaterial({ color: '#2A2A2A', roughness: 0.4, metalness: 0.6 });
const fruitMat = new THREE.MeshStandardMaterial({ color: '#E8C840', emissive: '#FFD700', emissiveIntensity: 0.15, roughness: 0.5 });

// ── Shared geometries (created once) ──
const stemGeo = new THREE.CylinderGeometry(0.015, 0.025, 0.4, 6);
const leafGeo = new THREE.BoxGeometry(0.06, 0.008, 0.16);
const sensorGeo = new THREE.BoxGeometry(0.05, 0.035, 0.035);
const antennaGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.1, 4);
const ledGeo = new THREE.SphereGeometry(0.01, 6, 6);
const fruitGeo = new THREE.SphereGeometry(0.05, 8, 8);

// ── LED colors ──
const ledGreen = new THREE.MeshStandardMaterial({ color: '#00CC44', emissive: '#00CC44', emissiveIntensity: 0.5, roughness: 0.2 });
const ledAmber = new THREE.MeshStandardMaterial({ color: '#FFAA00', emissive: '#FFAA00', emissiveIntensity: 0.5, roughness: 0.2 });
const ledRed = new THREE.MeshStandardMaterial({ color: '#FF2200', emissive: '#FF2200', emissiveIntensity: 0.8, roughness: 0.2 });

// ── Main Crop Component — optimized for bulk rendering ──
export const Crop = ({ position, cwsi, growth }: {
  position: [number, number, number];
  cwsi: number;
  growth: number;
}) => {
  const meshRef = useRef<THREE.Group>(null);
  const health = 1 - cwsi;

  // Single useFrame for wind sway (lightweight)
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const windSway = Math.sin(clock.elapsedTime * 1.5 + position[0] * 2) * 0.015;
      const stressWilt = cwsi * 0.15;
      meshRef.current.rotation.x = stressWilt + windSway;
    }
  });

  const leafColor = useMemo(() => {
    return new THREE.Color().lerpColors(
      new THREE.Color('#C4A020'),
      new THREE.Color('#2D7A2D'),
      health
    );
  }, [health]);

  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: leafColor,
    roughness: 0.6,
    side: THREE.DoubleSide,
  }), [leafColor]);

  const ledMat = cwsi > 0.6 ? ledRed : cwsi > 0.3 ? ledAmber : ledGreen;

  const stemHeight = 0.15 + 0.35 * growth;
  const isSeedling = growth < 0.2;
  const isYield = growth > 0.7;
  const leafCount = isSeedling ? 2 : growth > 0.5 ? 5 : 3;

  return (
    <group position={position} ref={meshRef}>
      {/* Stem */}
      <mesh position={[0, stemHeight / 2, 0]} castShadow geometry={stemGeo} material={stemMat}
        scale={[1, stemHeight / 0.4, 1]} />

      {/* Leaves — static angles, no nested components */}
      {Array.from({ length: leafCount }).map((_, i) => {
        const angle = (i / leafCount) * Math.PI * 2;
        const unfurl = THREE.MathUtils.lerp(0.1, 1.0, growth);
        const leafLen = 0.16 * growth;
        return (
          <mesh
            key={i}
            position={[
              Math.sin(angle) * leafLen * unfurl * 0.4,
              0.08 + growth * 0.25,
              Math.cos(angle) * leafLen * unfurl * 0.4,
            ]}
            rotation={[Math.PI / 4 * (1 - growth * 0.6), angle, 0]}
            castShadow
            geometry={leafGeo}
            material={leafMat}
          />
        );
      })}

      {/* Fruit head */}
      {isYield && (
        <mesh position={[0, stemHeight + 0.03, 0]} castShadow geometry={fruitGeo} material={fruitMat} 
          scale={0.6 + 0.4 * (growth - 0.7)} />
      )}

      {/* IoT Sensor — static LED (no useFrame per sensor!) */}
      <group position={[0.18, 0, 0.12]}>
        <mesh position={[0, 0.05, 0]} geometry={sensorGeo} material={sensorBoxMat} />
        <mesh position={[0, 0.1, 0]} geometry={antennaGeo} material={sensorBoxMat} />
        <mesh position={[0, 0.155, 0]} geometry={ledGeo} material={ledMat} />
      </group>
    </group>
  );
};
