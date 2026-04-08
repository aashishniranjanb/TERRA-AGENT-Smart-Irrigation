import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTerraStore } from '../../store/useTerraStore';

// --- Shared Geometries & Materials (created ONCE) ---

// 1. Stem: Cylinder extending UP from origin so scaling Y makes it grow upwards
const stemGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
stemGeo.translate(0, 0.5, 0); 
const stemMat = new THREE.MeshStandardMaterial({ color: '#4A6741' });

// 2. Leaf: Small sphere 
const leafGeo = new THREE.SphereGeometry(1, 8, 6);
// We shift leaf geo so it sticks out from the origin
leafGeo.translate(0, 0, 1); 

// 3. Fruiting Body (Yield Stage)
const fruitGeo = new THREE.SphereGeometry(1, 12, 12);
const fruitMat = new THREE.MeshStandardMaterial({ color: '#FFD700', emissive: '#FFD700', emissiveIntensity: 0.2 });

const COUNT = 1024; // 32x32 dense field

// Base data for the 1024 crops
const cropData = Array.from({ length: COUNT }).map((_, i) => {
  const row = Math.floor(i / 32);
  const col = i % 32;
  const step = 0.4;
  
  // Organic offsets
  const rx = (Math.sin(i * 12.3) * 0.1);
  const rz = (Math.cos(i * 7.9) * 0.1);
  
  return {
    x: (col - 15.5) * step + rx,
    z: (row - 15.5) * step + rz,
    baseScale: 0.8 + (Math.sin(i * 21.1) * 0.4),
    rotY: (i * 0.5) % (Math.PI * 2)
  };
});

const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();
const colorDry = new THREE.Color('#D4A017');
const colorHealthy = new THREE.Color('#3D8B37');

export const CropField = () => {
  const stemMeshRef = useRef<THREE.InstancedMesh>(null);
  const leavesMeshRef = useRef<THREE.InstancedMesh>(null);
  const fruitMeshRef = useRef<THREE.InstancedMesh>(null);

  const cwsi = useTerraStore(state => state.sensors.cwsi);
  const growth = useTerraStore(state => state.growth);

  useFrame(() => {
    if (!stemMeshRef.current || !leavesMeshRef.current || !fruitMeshRef.current) return;

    const health = 1 - cwsi;
    const isSeedling = growth < 0.2;
    const isYield = growth > 0.7;
    const leafCount = isSeedling ? 2 : 5;
    
    // Calculate global properties once per frame
    const stemRadius = 0.01 + (isSeedling ? 0.005 : 0.01) * growth;
    const stemHeight = isSeedling ? 0.15 : 0.55 * growth;
    
    const leafUnfurl = THREE.MathUtils.lerp(0.15, 1.0, growth);
    const leafSize = 0.12 * Math.max(growth, 0.05);

    // Update colors on the leaf InstancedMesh
    tempColor.lerpColors(colorDry, colorHealthy, health);

    // Loop through crops
    let leafIdx = 0;
    let fruitIdx = 0;

    for (let i = 0; i < COUNT; i++) {
       const cd = cropData[i];
       
       // 1. STEM
       tempObject.position.set(cd.x, 0, cd.z);
       // Incorporate heat stress wilt (cwsi)
       const targetXRot = cwsi * 0.25;
       tempObject.rotation.set(targetXRot, cd.rotY, 0);
       // Stem scaling relative to base top/bottom radius is tricky with InstancedMesh if top/bottom differ.
       // We approximate average radius using baseScale
       tempObject.scale.set(stemRadius * cd.baseScale * 100, stemHeight * cd.baseScale, stemRadius * cd.baseScale * 100);
       tempObject.updateMatrix();
       stemMeshRef.current.setMatrixAt(i, tempObject.matrix);

       // 2. LEAVES
       for (let j = 0; j < leafCount; j++) {
           const angle = (j / 5) * Math.PI * 2;
           // Leaf is attached to the stem. We compute local transforms:
           tempObject.position.set(cd.x, (0.15 + growth * 0.35) * cd.baseScale, cd.z);
           tempObject.rotation.set(
               targetXRot + (Math.PI / 3.5 * (1 - growth)), 
               cd.rotY + angle, 
               0
           );
           
           // Scale the sphere and push it out via Z (it was translated by 1 on Z in geometry creation)
           tempObject.scale.set(leafSize * cd.baseScale, leafSize * cd.baseScale, leafSize * cd.baseScale * leafUnfurl * 0.8);
           tempObject.updateMatrix();
           leavesMeshRef.current.setMatrixAt(leafIdx, tempObject.matrix);
           leavesMeshRef.current.setColorAt(leafIdx, tempColor);
           leafIdx++;
       }

       // 3. FRUIT (Yield Stage Only)
       if (isYield) {
           tempObject.position.set(cd.x, 0.5 * growth * cd.baseScale, cd.z);
           tempObject.rotation.set(targetXRot, cd.rotY, 0);
           tempObject.scale.set(0.08 * cd.baseScale, 0.08 * cd.baseScale, 0.08 * cd.baseScale);
           tempObject.updateMatrix();
           fruitMeshRef.current.setMatrixAt(fruitIdx, tempObject.matrix);
           fruitIdx++;
       }
    }

    // Hide remaining unused leaf/fruit instances by scaling them to 0 safely offscreen
    tempObject.scale.set(0,0,0);
    tempObject.updateMatrix();
    for (let k = leafIdx; k < COUNT * 5; k++) {
        leavesMeshRef.current.setMatrixAt(k, tempObject.matrix);
    }
    for (let k = fruitIdx; k < COUNT; k++) {
        fruitMeshRef.current.setMatrixAt(k, tempObject.matrix);
    }

    stemMeshRef.current.instanceMatrix.needsUpdate = true;
    
    leavesMeshRef.current.instanceMatrix.needsUpdate = true;
    if (leavesMeshRef.current.instanceColor) leavesMeshRef.current.instanceColor.needsUpdate = true;
    
    fruitMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  // Material setup for leaves creates a white base so instanceColor can tint it properly
  const instancedLeafMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.7 }), []);

  return (
    <group>
      <instancedMesh ref={stemMeshRef} args={[stemGeo, stemMat, COUNT]} castShadow receiveShadow />
      {/* 5 leaves max per crop */}
      <instancedMesh ref={leavesMeshRef} args={[leafGeo, instancedLeafMat, COUNT * 5]} castShadow receiveShadow />
      <instancedMesh ref={fruitMeshRef} args={[fruitGeo, fruitMat, COUNT]} castShadow receiveShadow />
    </group>
  );
};
