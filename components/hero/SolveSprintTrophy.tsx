"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SolveSprintTrophyProps {
  scrollProgress: number;
  reducedMotion: boolean;
}

export default function SolveSprintTrophy({ scrollProgress, reducedMotion }: SolveSprintTrophyProps) {
  const trophyGroupRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  // Materials setup
  const goldMaterial = new THREE.MeshPhysicalMaterial({
    color: "#fba85a", // Metallic SolveSprint Gold/Orange
    metalness: 0.92,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    side: THREE.DoubleSide
  });

  const baseMaterial = new THREE.MeshStandardMaterial({
    color: "#111827", // Dark slate pedestal
    metalness: 0.8,
    roughness: 0.4
  });

  // Dynamic animation updates
  useFrame((state, delta) => {
    if (!reducedMotion) {
      // Rotate the entire trophy group slowly
      if (trophyGroupRef.current) {
        trophyGroupRef.current.rotation.y += delta * 0.4;
      }
      // Spin the floating star in the opposite direction
      if (starRef.current) {
        starRef.current.rotation.y -= delta * 0.8;
        starRef.current.rotation.x += delta * 0.2;
        // Floating hover
        starRef.current.position.y = 1.0 + Math.sin(state.clock.getElapsedTime() * 1.5) * 0.06;
      }
    }

    // Scroll-linked point light intensity (brightest between 45% and 80% scroll)
    if (lightRef.current) {
      let targetIntensity = 0;
      if (scrollProgress > 0.35 && scrollProgress < 0.85) {
        // Bell curve intensity matching the scroll view
        const factor = Math.sin(((scrollProgress - 0.35) / 0.5) * Math.PI);
        targetIntensity = factor * 8.0; // Boosted core glow intensity
      }
      lightRef.current.intensity = targetIntensity;
    }
  });

  return (
    <group 
      ref={trophyGroupRef} 
      position={[0, 0, -10]}
      scale={[1.6, 1.6, 1.6]} // Enlarged SolveSprint Trophy Group
    >
      
      {/* 1. Pedestal Base */}
      <mesh position={[0, -0.9, 0]} material={baseMaterial}>
        <cylinderGeometry args={[0.55, 0.65, 0.3, 12]} />
      </mesh>
      <mesh position={[0, -0.65, 0]} material={goldMaterial}>
        <cylinderGeometry args={[0.4, 0.48, 0.2, 12]} />
      </mesh>

      {/* 2. Trophy Stem */}
      <mesh position={[0, -0.15, 0]} material={goldMaterial}>
        <cylinderGeometry args={[0.12, 0.12, 0.8, 12]} />
      </mesh>

      {/* 3. Main Trophy Cup Body */}
      <mesh position={[0, 0.55, 0]} material={goldMaterial}>
        <cylinderGeometry args={[0.5, 0.24, 0.6, 12, 1, true]} />
      </mesh>

      {/* 4. Torus Handles */}
      <mesh position={[-0.42, 0.55, 0]} rotation={[0, 0, Math.PI / 4]} material={goldMaterial}>
        <torusGeometry args={[0.22, 0.05, 8, 24]} />
      </mesh>
      <mesh position={[0.42, 0.55, 0]} rotation={[0, 0, -Math.PI / 4]} material={goldMaterial}>
        <torusGeometry args={[0.22, 0.05, 8, 24]} />
      </mesh>

      {/* 5. Floating Glowing Icosahedron (The SolveSprint Star Symbol) */}
      <mesh ref={starRef} position={[0, 1.0, 0]} material={goldMaterial}>
        <icosahedronGeometry args={[0.2, 0]} />
      </mesh>

      {/* Local point light highlighting the trophy core */}
      <pointLight 
        ref={lightRef} 
        color="#fdba74" 
        distance={8} 
        decay={1.5} 
        position={[0, 1.0, 0]} 
      />

    </group>
  );
}
