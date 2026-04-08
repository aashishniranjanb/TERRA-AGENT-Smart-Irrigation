import { useRef, useMemo, memo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ── Module-level geometries & materials (never GC'd) ──
const basePlateMat = new THREE.MeshStandardMaterial({ color: '#2C2C2C', metalness: 0.85, roughness: 0.3 });
const pipeMat = new THREE.MeshStandardMaterial({ color: '#4A4A4A', metalness: 0.9, roughness: 0.25 });
const brassMat = new THREE.MeshStandardMaterial({ color: '#B8860B', metalness: 0.95, roughness: 0.15 });
const redPaintMat = new THREE.MeshStandardMaterial({ color: '#CC3333', metalness: 0.3, roughness: 0.5 });
const swivelMat = new THREE.MeshPhysicalMaterial({ color: '#1A1A1A', metalness: 0.95, roughness: 0.1, clearcoat: 1 });
const waterMat = new THREE.PointsMaterial({ color: '#6AAFE6', size: 0.06, transparent: true, opacity: 0.5, sizeAttenuation: true });
const boltMat = new THREE.MeshStandardMaterial({ color: '#666666', metalness: 0.8, roughness: 0.2 });

// Pre-compute bolt positions (6 around the flange)
const boltPositions = Array.from({ length: 6 }).map((_, i) => {
  const a = (i * Math.PI) / 3;
  return [Math.cos(a) * 0.12, 0.05, Math.sin(a) * 0.12] as [number, number, number];
});

export const Sprinkler = memo(({ active }: { active: boolean }) => {
  const nozzleRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const COUNT = 200;

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const angle = (i / COUNT) * Math.PI * 2;
      const speed = 0.04 + Math.random() * 0.06;
      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = 0.06 + Math.random() * 0.04;
      vel[i * 3 + 2] = Math.sin(angle) * speed;
    }
    return [pos, vel];
  }, []);

  // Water spray physics + nozzle rotation
  useFrame((state) => {
    if (nozzleRef.current && active) {
      nozzleRef.current.rotation.y += 0.025;
    }
    if (particlesRef.current && active) {
      const pos = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < COUNT; i++) {
        const t = (state.clock.elapsedTime * 1.8 + i / 12) % 1.8;
        pos[i * 3] = velocities[i * 3] * t * 22;
        pos[i * 3 + 1] = 0.3 + velocities[i * 3 + 1] * t * 14 - 0.5 * 9.8 * t * t * 0.08;
        pos[i * 3 + 2] = velocities[i * 3 + 2] * t * 22;
        if (pos[i * 3 + 1] < -0.1) pos[i * 3 + 1] = -0.1;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* ── BASE PLATE ── */}
      <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.24, 0.03, 20]} />
        <meshStandardMaterial {...basePlateMat} />
      </mesh>

      {/* ── Mounting bolts ── */}
      {boltPositions.map((pos, i) => (
        <mesh key={`bolt-${i}`} position={pos} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.04, 6]} />
          <meshStandardMaterial {...boltMat} />
        </mesh>
      ))}

      {/* ── Vertical Riser Pipe ── */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.07, 0.56, 16]} />
        <meshStandardMaterial {...pipeMat} />
      </mesh>

      {/* ── Red valve ring ── */}
      <mesh position={[0, 0.18, 0]} castShadow>
        <torusGeometry args={[0.075, 0.02, 8, 16]} />
        <meshStandardMaterial {...redPaintMat} />
      </mesh>

      {/* ── Top flange ── */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.04, 16]} />
        <meshStandardMaterial {...brassMat} />
      </mesh>

      {/* ── Rotating nozzle head ── */}
      <group ref={nozzleRef} position={[0, 0.6, 0]}>
        {/* Swivel ball joint */}
        <mesh castShadow>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshPhysicalMaterial {...swivelMat} />
        </mesh>

        {/* Nozzle arm */}
        <mesh castShadow position={[0, 0.04, 0.1]} rotation={[Math.PI / 5, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.035, 0.18, 12]} />
          <meshStandardMaterial {...pipeMat} />
        </mesh>

        {/* Nozzle tip (brass) */}
        <mesh castShadow position={[0, 0.1, 0.17]} rotation={[Math.PI / 5, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.022, 0.05, 12]} />
          <meshStandardMaterial {...brassMat} />
        </mesh>

        {/* Water spray particles — only render when active */}
        {active && (
          <points ref={particlesRef} position={[0, 0.12, 0.18]}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={COUNT}
                args={[positions, 3]}
              />
            </bufferGeometry>
            <pointsMaterial {...waterMat} />
          </points>
        )}
      </group>

      {/* ── Water supply pipe (ground level, to tank at -6) ── */}
      <mesh position={[-3, 0.04, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 6, 8]} />
        <meshStandardMaterial color="#3D3D3D" metalness={0.85} roughness={0.3} />
      </mesh>

      {/* ── Status indicator light on base ── */}
      <mesh position={[0.18, 0.06, 0]}>
        <sphereGeometry args={[0.015, 8, 8]} />
        <meshStandardMaterial
          color={active ? '#00FF44' : '#FF0000'}
          emissive={active ? '#00FF44' : '#FF0000'}
          emissiveIntensity={active ? 1.2 : 0.4}
        />
      </mesh>
    </group>
  );
});

Sprinkler.displayName = 'Sprinkler';
