import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useTerraStore } from '../../store/useTerraStore';

export const RainEffect = ({ active }: { active: boolean }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const COUNT = 1500;
  
  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const spd = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40;     // X
      pos[i * 3 + 1] = Math.random() * 20;        // Y (height)
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40; // Z
      spd[i] = 0.2 + Math.random() * 0.3;
    }
    return [pos, spd];
  }, []);

  useFrame(() => {
    if (!active || !pointsRef.current) return;
    const array = pointsRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < COUNT; i++) {
      array[i * 3 + 1] -= speeds[i]; // Fall down
      if (array[i * 3 + 1] < 0) {
        array[i * 3 + 1] = 20; // Reset to sky
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={COUNT}
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial 
        color="#88AAFF" 
        size={0.05} 
        transparent 
        opacity={0.4} 
        sizeAttenuation={true} 
      />
    </points>
  );
};

export const WeatherSystem = () => {
  const rainProb = useTerraStore(state => state.sensors.rain_prob);
  const sunAngle = useTerraStore(state => state.sunAngle);
  const setLightningIntensity = useTerraStore(state => state.setLightningIntensity);

  // Lightning Engine
  useEffect(() => {
    if (rainProb <= 0.6) {
      setLightningIntensity(0);
      return;
    }

    const triggerLightning = () => {
      setLightningIntensity(2.5); // Flash on
      setTimeout(() => setLightningIntensity(0), 100); // Flash off
      
      const nextFlash = 5000 + Math.random() * 10000;
      return setTimeout(triggerLightning, nextFlash);
    };

    const timer = triggerLightning();
    return () => clearTimeout(timer);
  }, [rainProb, setLightningIntensity]);

  const isNight = sunAngle < -0.2 || sunAngle > Math.PI + 0.2;

  return (
    <>
      <RainEffect active={rainProb > 0.6} />
      {isNight && (
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      )}
    </>
  );
};
