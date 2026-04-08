import * as THREE from 'three';
import { memo } from 'react';

// Hoist Geometries and Materials to prevent GC stutter
const boundaryHeight = 0.2;
const boundaryThickness = 0.25;

// We use BoxGeometry as a generic box and scale it dynamically
const baseGeometry = new THREE.BoxGeometry(1, 1, 1);

const cementMaterial = new THREE.MeshStandardMaterial({ color: '#E8E8E8', roughness: 0.8 });
const metalMaterial = new THREE.MeshPhysicalMaterial({ color: '#888', metalness: 0.9, roughness: 0.1, clearcoat: 1 });

const CurbSegment = ({ position, rotation, length }: any) => (
  <group position={position} rotation={rotation}>
    {/* Cement Base */}
    <mesh castShadow geometry={baseGeometry} material={cementMaterial} scale={[length, boundaryHeight, boundaryThickness]} />
    {/* Metal Edge Guard */}
    <mesh 
      position={[0, boundaryHeight / 2, boundaryThickness / 2 - 0.01]} 
      castShadow 
      geometry={baseGeometry} 
      material={metalMaterial} 
      scale={[length, 0.04, 0.04]} 
    />
  </group>
);

export const PlotBoundary = memo(() => {
  const size = 8.5;

  return (
    <group>
      <CurbSegment position={[0, boundaryHeight / 2, size / 2]} rotation={[0, 0, 0]} length={size + boundaryThickness} />
      <CurbSegment position={[0, boundaryHeight / 2, -size / 2]} rotation={[0, 0, 0]} length={size + boundaryThickness} />
      <CurbSegment position={[size / 2, boundaryHeight / 2, 0]} rotation={[0, Math.PI / 2, 0]} length={size} />
      <CurbSegment position={[-size / 2, boundaryHeight / 2, 0]} rotation={[0, Math.PI / 2, 0]} length={size} />
    </group>
  );
});

PlotBoundary.displayName = 'PlotBoundary';
