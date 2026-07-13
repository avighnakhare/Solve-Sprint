"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SpiralGalaxyProps {
  scrollProgress: number;
  isMobile: boolean;
  reducedMotion: boolean;
}

export default function SpiralGalaxy({ scrollProgress, isMobile, reducedMotion }: SpiralGalaxyProps) {
  const pointsRef = useRef<THREE.Points>(null);
  
  const count = isMobile ? 800 : 2000;
  
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    
    const branches = 3;
    const spin = 1.6;
    
    for (let i = 0; i < count; i++) {
      // 1. Math-driven spiral galaxy distribution
      const r = Math.random() * 9.0 + 0.1; // Distance from galactic center
      const branchAngle = ((i % branches) * Math.PI * 2) / branches;
      const spinAngle = r * spin;
      
      // Dispersion offsets (higher concentration near the core)
      const dispersionPower = 3.5;
      const spreadFactor = 0.35 * (r + 1.2);
      const randomX = Math.pow(Math.random(), dispersionPower) * (Math.random() < 0.5 ? 1 : -1) * spreadFactor;
      const randomY = Math.pow(Math.random(), dispersionPower) * (Math.random() < 0.5 ? 1 : -1) * spreadFactor;
      const randomZ = Math.pow(Math.random(), dispersionPower) * (Math.random() < 0.5 ? 1 : -1) * spreadFactor * 0.45;
      
      const x = Math.cos(branchAngle + spinAngle) * r + randomX;
      const y = Math.sin(branchAngle + spinAngle) * r + randomY;
      const z = randomZ; // Thin disk thickness
      
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      
      // 2. Color interpolation (Golden Peach center to Sky Blue outer arms)
      const mixedColor = new THREE.Color();
      const colorCore = new THREE.Color("#fdba74"); // Warm Peach Core
      const colorOuter = new THREE.Color("#38bdf8"); // Sky Blue Arms
      const colorPeriphery = new THREE.Color("#ddd6fe"); // Lavender edges
      
      const ratio = r / 9.0;
      if (ratio < 0.5) {
        mixedColor.copy(colorCore).lerp(colorOuter, ratio * 2);
      } else {
        mixedColor.copy(colorOuter).lerp(colorPeriphery, (ratio - 0.5) * 2);
      }
      
      cols[i * 3] = mixedColor.r;
      cols[i * 3 + 1] = mixedColor.g;
      cols[i * 3 + 2] = mixedColor.b;
    }
    
    return [pos, cols];
  }, [count]);
  
  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    
    // Constant rotation of the galaxy
    if (!reducedMotion) {
      // Spins faster as scroll goes down, simulating acceleration into the wormhole
      const rotationSpeed = 0.05 + scrollProgress * 0.15;
      pointsRef.current.rotation.z += delta * rotationSpeed;
    }
    
    // Subtle cosmic breathing effect along scale
    const scale = 1.0 + Math.sin(state.clock.getElapsedTime() * 0.5) * 0.02;
    pointsRef.current.scale.set(scale, scale, scale);
  });
  
  return (
    <points ref={pointsRef} position={[0, 0, -10]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={isMobile ? 0.065 : 0.045}
        sizeAttenuation={true}
        vertexColors={true}
        transparent={true}
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
