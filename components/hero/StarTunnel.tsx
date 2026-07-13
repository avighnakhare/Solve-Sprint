"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface StarTunnelProps {
  scrollProgress: number;
  isMobile: boolean;
  reducedMotion: boolean;
}

export default function StarTunnel({ scrollProgress, isMobile, reducedMotion }: StarTunnelProps) {
  const pointsRef = useRef<THREE.Points>(null);
  
  const count = isMobile ? 800 : 2000;
  
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      // Cylinder distribution along the Z axis (creates a hollow tunnel)
      const theta = Math.random() * Math.PI * 2;
      const radius = 2.5 + Math.random() * 12.5; // Hollow cylinder tunnel radius
      const x = Math.cos(theta) * radius;
      const y = Math.sin(theta) * radius;
      const z = (Math.random() - 0.5) * 80; // Length of the tunnel
      
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      
      // Color palette based on SolveSprint colors (cyan, lavender, peach, white)
      const colorType = Math.random();
      if (colorType < 0.25) {
        // Soft Cyan (#bae6fd)
        cols[i * 3] = 0.73; // R
        cols[i * 3 + 1] = 0.90; // G
        cols[i * 3 + 2] = 0.99; // B
      } else if (colorType < 0.5) {
        // Soft Lavender (#ddd6fe)
        cols[i * 3] = 0.86;
        cols[i * 3 + 1] = 0.84;
        cols[i * 3 + 2] = 0.99;
      } else if (colorType < 0.75) {
        // Peach (#fed7aa)
        cols[i * 3] = 0.99;
        cols[i * 3 + 1] = 0.84;
        cols[i * 3 + 2] = 0.67;
      } else {
        // Clean White
        cols[i * 3] = 1.0;
        cols[i * 3 + 1] = 1.0;
        cols[i * 3 + 2] = 1.0;
      }
    }
    
    return [pos, cols];
  }, [count]);
  
  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    
    // Slow ambient rotation of the starfield
    if (!reducedMotion) {
      pointsRef.current.rotation.z += delta * 0.02;
    }
    
    // Smooth scroll position tracking (interpolated/lerp position update)
    const targetZ = scrollProgress * 45;
    pointsRef.current.position.z += (targetZ - pointsRef.current.position.z) * 0.08;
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
        size={isMobile ? 0.05 : 0.035}
        sizeAttenuation={true}
        vertexColors={true}
        transparent={true}
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
