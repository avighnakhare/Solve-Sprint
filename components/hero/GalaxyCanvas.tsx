"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import StarTunnel from "./StarTunnel";
import NebulaClouds from "./NebulaClouds";

interface GalaxyCanvasProps {
  scrollProgress: number;
  isMobile: boolean;
  reducedMotion: boolean;
}

// Inner component to safely access @react-three/fiber hooks (like useFrame)
function SceneController({ scrollProgress, isMobile, reducedMotion }: GalaxyCanvasProps) {
  useFrame((state) => {
    // 1. Move camera forward along Z as scroll depth increases
    // Starts Z=7 at 0%, flying deep into the Z=-25 coordinate space at 100%
    const targetZ = 7 - scrollProgress * 32;
    state.camera.position.z += (targetZ - state.camera.position.z) * 0.07;
    
    // 2. Camera Orbital Sweep (Section 2 -> Section 3)
    // Sways camera slightly to the side on X/Y axis in the middle of the scroll
    let targetX = 0;
    let targetY = 0;
    
    if (scrollProgress > 0.25 && scrollProgress < 0.85) {
      const normProgress = (scrollProgress - 0.25) / 0.6; // normalized 0 to 1
      targetX = Math.sin(normProgress * Math.PI) * 1.8;
      targetY = Math.sin(normProgress * Math.PI) * 0.35;
    }
    
    state.camera.position.x += (targetX - state.camera.position.x) * 0.07;
    state.camera.position.y += (targetY - state.camera.position.y) * 0.07;
    
    // 3. Keep camera lookAt focused on the star path ahead
    state.camera.lookAt(0, 0, targetZ - 8);
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 8, 5]} intensity={1.2} />
      
      {/* Procedural Stars */}
      <StarTunnel scrollProgress={scrollProgress} isMobile={isMobile} reducedMotion={reducedMotion} />
      
      {/* Procedural gradient nebulae */}
      <NebulaClouds />
      
      {/* Fog to handle camera horizon clipping smoothly */}
      <fog attach="fog" args={["#030712", 6, 25]} />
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
