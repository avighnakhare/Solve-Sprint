"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import SpiralGalaxy from "./SpiralGalaxy";
import SolveSprintTrophy from "./SolveSprintTrophy";
import NebulaClouds from "./NebulaClouds";

interface GalaxyCanvasProps {
  scrollProgress: number;
  isMobile: boolean;
  reducedMotion: boolean;
}

// Inner component to safely access @react-three/fiber hooks (like useFrame)
function SceneController({ scrollProgress, isMobile, reducedMotion }: GalaxyCanvasProps) {
  const [coreTexture, setCoreTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    // Generate a bright glowing core halo texture dynamically
    if (typeof window === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255, 255, 255, 1.0)");
    grad.addColorStop(0.2, "rgba(253, 202, 116, 0.85)"); // Warm peach core glow
    grad.addColorStop(0.55, "rgba(56, 189, 248, 0.25)"); // Sky blue outer glow
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const tex = new THREE.CanvasTexture(canvas);
    setCoreTexture(tex);
    return () => tex.dispose();
  }, []);

  useFrame((state) => {
    // 1. Move camera closer to core [0, 0, -10] as scroll progress increases
    const targetZ = 7 - scrollProgress * 16.5;
    state.camera.position.z += (targetZ - state.camera.position.z) * 0.05;
    
    // 2. Camera sway path creating a 3D parallax offset angle
    let targetX = 0;
    let targetY = 0;
    
    if (scrollProgress > 0.05 && scrollProgress < 0.95) {
      const normProgress = (scrollProgress - 0.05) / 0.9;
      targetX = Math.sin(normProgress * Math.PI) * 1.6;
      targetY = Math.sin(normProgress * Math.PI) * 0.28;
    }
    
    state.camera.position.x += (targetX - state.camera.position.x) * 0.05;
    state.camera.position.y += (targetY - state.camera.position.y) * 0.05;
    
    // 3. Keep camera lookAt strictly focused on the core [0, 0, -10]
    state.camera.lookAt(0, 0, -10);
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 10, 5]} intensity={1.5} />
      
      {/* Tilted Spiral Galaxy group (tilted exactly like the reference image) */}
      <group rotation={[-0.95, 0.38, 0.1]} position={[0, 0, -10]}>
        
        {/* Spinning spiral branches */}
        <SpiralGalaxy scrollProgress={scrollProgress} isMobile={isMobile} reducedMotion={reducedMotion} />
        
        {/* Bright white-peach central galactic core plane */}
        {coreTexture && (
          <mesh position={[0, 0, 0.02]} scale={[3.4, 3.4, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={coreTexture}
              transparent={true}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
      
      {/* Upright glowing SolveSprint Trophy standing firm at the galactic core */}
      <SolveSprintTrophy scrollProgress={scrollProgress} reducedMotion={reducedMotion} />
      
      {/* Procedural gradient nebulae */}
      <NebulaClouds />
      
      {/* Fog to handle clipping smoothly */}
      <fog attach="fog" args={["#030712", 6, 22]} />
    </>
  );
}

export default function GalaxyCanvas({ scrollProgress, isMobile, reducedMotion }: GalaxyCanvasProps) {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none">
      <Canvas
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        camera={{ fov: 45, near: 0.1, far: 100, position: [0, 0, 7] }}
        style={{ background: "#030712", width: "100%", height: "100%" }}
      >
        <SceneController scrollProgress={scrollProgress} isMobile={isMobile} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
