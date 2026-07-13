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
  
  // High point count for a rich galactic density
  const count = isMobile ? 1200 : 3500;
  
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    
    const branches = 3;
    const spin = 1.95; // Tighter spiral factor
    
    for (let i = 0; i < count; i++) {
      // 1. Math-driven spiral distribution
      // Dense center concentration using exponent power on random
      const r = Math.pow(Math.random(), 1.5) * 8.5 + 0.15;
      const branchAngle = ((i % branches) * Math.PI * 2) / branches;
      const spinAngle = r * spin;
      
      // Tight radial arm spreading to ensure the spiral shapes stay highly defined
      const spread = 0.08 * (r + 0.4);
      const thetaOffset = Math.random() * Math.PI * 2;
      const spreadDist = Math.random() * spread;
      
      const randomX = Math.sin(thetaOffset) * spreadDist;
      const randomY = Math.cos(thetaOffset) * spreadDist;
      const randomZ = (Math.random() - 0.5) * spread * 0.12; // Flat disk depth
      
      const x = Math.cos(branchAngle + spinAngle) * r + randomX;
      const y = Math.sin(branchAngle + spinAngle) * r + randomY;
      const z = randomZ;
      
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      
      // 2. Color interpolation (Golden Peach core to Sky Blue arms to Lavender edges)
      const mixedColor = new THREE.Color();
      const colorCore = new THREE.Color("#fdba74"); // Warm Peach
      const colorOuter = new THREE.Color("#38bdf8"); // Cosmic Sky Blue
      const colorPeriphery = new THREE.Color("#ddd6fe"); // Lavender outer limits
      
      const ratio = r / 8.5;
      if (ratio < 0.35) {
        mixedColor.copy(colorCore).lerp(colorOuter, ratio / 0.35);
      } else {
        mixedColor.copy(colorOuter).lerp(colorPeriphery, (ratio - 0.35) / 0.65);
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
      // Rotation accelerates slightly on scroll
      const rotationSpeed = 0.04 + scrollProgress * 0.10;
      pointsRef.current.rotation.z += delta * rotationSpeed;
    }
    
    // Subtle cosmic breathing scale pulse
    const scale = 1.0 + Math.sin(state.clock.getElapsedTime() * 0.4) * 0.015;
    pointsRef.current.scale.set(scale, scale, scale);
  });
  
  return (
    <points ref={pointsRef}>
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
        size={isMobile ? 0.055 : 0.038}
        sizeAttenuation={true}
        vertexColors={true}
        transparent={true}
        opacity={0.92}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
