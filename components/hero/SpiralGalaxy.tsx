"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SpiralGalaxyProps {
  scrollProgress: number;
  isMobile: boolean;
  reducedMotion: boolean;
}

export default function SpiralGalaxy({ scrollProgress, isMobile, reducedMotion }: SpiralGalaxyProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const [starTexture, setStarTexture] = useState<THREE.Texture | null>(null);

  // Load a round star texture dynamically on the client side
  useEffect(() => {
    if (typeof window === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Soft glowing circle gradient
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255, 255, 255, 1.0)");
    grad.addColorStop(0.22, "rgba(255, 255, 255, 0.85)");
    grad.addColorStop(0.55, "rgba(255, 255, 255, 0.18)");
    grad.addColorStop(1.0, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(16, 16, 16, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    setStarTexture(tex);

    return () => tex.dispose();
  }, []);
  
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
            const r = Math.pow(Math.random(), 1.4) * 8.5 + 0.2;
      const branchAngle = ((i % branches) * Math.PI * 2) / branches;
      const spinAngle = Math.log(r) * 2.2; // Logarithmic spiral curving
      const theta = branchAngle + spinAngle;
      
      // Wider radial dispersion to form soft, volumetric, realistic spiral arms
      const spread = 0.38 * (r + 0.6);
      const thetaOffset = Math.random() * Math.PI * 2;
      const spreadDist = Math.pow(Math.random(), 1.8) * spread; // Concentrated in arm core
      
      const randomX = Math.sin(thetaOffset) * spreadDist;
      const randomY = Math.cos(thetaOffset) * spreadDist;
      const randomZ = (Math.random() - 0.5) * spread * 0.16; // Flat disk depth
      
      const x = Math.cos(theta) * r + randomX;
      const y = Math.sin(theta) * r + randomY;
      const z = randomZ;
      
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      
      // 2. Color interpolation (Golden Peach core to Sky Blue arms to Lavender edges)
      const mixedColor = new THREE.Color();
      const colorCore = new THREE.Color("#fdba74"); // Warm Peach
      const colorOuter = new THREE.Color("#2563eb"); // Striking Royal Blue
      const colorPeriphery = new THREE.Color("#d946ef"); // Neon Purple/Magenta edges
      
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
  
  useFrame((state) => {
    if (!pointsRef.current) return;
    
    // Rotation is handled in the parent tilted group in GalaxyCanvas.tsx to keep gas, core, and stars in perfect sync.
    // Subtle cosmic breathing scale pulse:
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
        size={isMobile ? 0.08 : 0.14} // Enlarge the star size significantly
        sizeAttenuation={true}
        vertexColors={true}
        transparent={true}
        opacity={0.95}
        map={starTexture || undefined}
        alphaTest={0.01}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
