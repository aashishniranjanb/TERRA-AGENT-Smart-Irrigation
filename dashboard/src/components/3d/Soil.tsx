import { useMemo, memo } from 'react';
import * as THREE from 'three';

// ─── Textures created ONCE at module level ───
const createFieldTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base rich earth color
  ctx.fillStyle = '#8B6F47';
  ctx.fillRect(0, 0, 512, 512);

  // Draw plowed furrow rows — alternating light/dark strips
  for (let row = 0; row < 64; row++) {
    const y = row * 8;
    // Dark furrow groove
    ctx.fillStyle = `rgba(60, 40, 20, ${0.2 + Math.random() * 0.15})`;
    ctx.fillRect(0, y, 512, 3);
    // Light ridge top
    ctx.fillStyle = `rgba(160, 130, 90, ${0.15 + Math.random() * 0.1})`;
    ctx.fillRect(0, y + 3, 512, 5);
  }

  // Subtle soil grain noise
  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const brightness = 80 + Math.random() * 100;
    ctx.fillStyle = `rgba(${brightness}, ${brightness * 0.8}, ${brightness * 0.6}, 0.08)`;
    ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 4;
  return tex;
};

const createGrassTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Soft green-brown grass base
  ctx.fillStyle = '#6B7F4A';
  ctx.fillRect(0, 0, 256, 256);

  // Grass blade strokes
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const g = 70 + Math.random() * 60;
    ctx.fillStyle = `rgba(${g * 0.7}, ${g}, ${g * 0.4}, 0.12)`;
    ctx.fillRect(x, y, 1, 2 + Math.random() * 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(20, 20);
  tex.anisotropy = 4;
  return tex;
};

export const Soil = memo(({ moisture }: { moisture: number }) => {
  const fieldTexture = useMemo(createFieldTexture, []);
  const grassTexture = useMemo(createGrassTexture, []);

  // Soil color reacts to moisture
  const soilColor = useMemo(() => {
    return new THREE.Color().lerpColors(
      new THREE.Color('#9B7F5A'), // Dry warm earth
      new THREE.Color('#5C3D20'), // Wet dark earth
      moisture
    );
  }, [moisture]);

  const grassColor = useMemo(() => {
    return new THREE.Color().lerpColors(
      new THREE.Color('#7A8C50'), // Dry grass
      new THREE.Color('#4A6B30'), // Lush green
      Math.min(moisture * 1.5, 1)
    );
  }, [moisture]);

  const soilRoughness = THREE.MathUtils.lerp(0.95, 0.55, moisture);

  return (
    <group>
      {/* ─── Outer Grass / Surrounding Field ─── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial
          color={grassColor}
          map={grassTexture}
          roughness={0.92}
          metalness={0.0}
        />
      </mesh>

      {/* ─── Main Crop Plot (Plowed Earth) ─── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[13, 13, 64, 64]} />
        <meshStandardMaterial
          color={soilColor}
          map={fieldTexture}
          roughness={soilRoughness}
          metalness={moisture > 0.8 ? 0.15 : 0.02}
          bumpMap={fieldTexture}
          bumpScale={0.02}
        />
      </mesh>

      {/* ─── Thin dirt path around the plot ─── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <ringGeometry args={[9.2, 10.5, 4]} />
        <meshStandardMaterial
          color="#A09070"
          roughness={0.95}
          metalness={0.0}
        />
      </mesh>
    </group>
  );
});

Soil.displayName = 'Soil';
