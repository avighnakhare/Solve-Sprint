"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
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
  useFrame((state) => {
    // 1. Zoom camera Z position closer to the core [0, 0, -10] as scroll increases
    // Z starts at 7 (17 units away) and zooms down to -9.5 (0.5 units away)
    const targetZ = 7 - scrollProgress * 16.5;
    state.camera.position.z += (targetZ - state.camera.position.z) * 0.06;
    
    // 2. Camera sway path creating a 3D parallax offset angle
    let targetX = 0;
    let targetY = 0;
    
    if (scrollProgress > 0.1 && scrollProgress < 0.9) {
      const normProgress = (scrollProgress - 0.1) / 0.8; // normalized 0 to 1
      targetX = Math.sin(normProgress * Math.PI) * 1.5;
      targetY = Math.sin(normProgress * Math.PI) * 0.25;
    }
    
    state.camera.position.x += (targetX - state.camera.position.x) * 0.06;
    state.camera.position.y += (targetY - state.camera.position.y) * 0.06;
    
    // 3. Keep camera lookAt strictly focused on the trophy at [0, 0, -10]
    state.camera.lookAt(0, 0, -10);
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 10, 5]} intensity={1.5} />
      
      {/* Math-driven spinning spiral galaxy particles */}
      <SpiralGalaxy scrollProgress={scrollProgress} isMobile={isMobile} reducedMotion={reducedMotion} />
      
      {/* Glowing 3D SolveSprint Trophy */}
      <SolveSprintTrophy scrollProgress={scrollProgress} reducedMotion={reducedMotion} />
      
      {/* Procedural gradient nebulae */}
      <NebulaClouds />
      
      {/* Fog to handle camera horizon clipping smoothly */}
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
