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
  const galaxyGroupRef = useRef<THREE.Group>(null);
  const [textures, setTextures] = useState<{ [key: string]: THREE.Texture | null }>({});

  useEffect(() => {
    // Generate radial gradient canvas textures dynamically on the client side
    if (typeof window === "undefined") return;

    const createGradTexture = (color: string) => {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      const texture = new THREE.CanvasTexture(canvas);
      texture.needsUpdate = true;
      return texture;
    };

    const texturesToDispose = {
      coreWhite: createGradTexture("rgba(255, 255, 255, 1.0)"),
      corePeach: createGradTexture("rgba(253, 202, 116, 0.95)"), // Highly visible warm core
      cyanGas: createGradTexture("rgba(6, 182, 212, 0.65)"), // Striking Neon Cyan/Blue
      peachGas: createGradTexture("rgba(254, 215, 170, 0.58)"), // Warm Peach Dust
      lavenderGas: createGradTexture("rgba(217, 70, 239, 0.65)") // Striking Magenta/Lavender
    };

    setTextures(texturesToDispose);

    // Cleanup textures on unmount
    return () => {
      Object.values(texturesToDispose).forEach((t) => t?.dispose());
    };
  }, []);

  useFrame((state, delta) => {
    // 1. Zoom camera Z position closer to the core [0, 0, -10] as scroll progress increases
    // Z starts closer at 5 (instead of 7) to make the galaxy look much larger on screen load
    const targetZ = 5 - scrollProgress * 13.2;
    state.camera.position.z += (targetZ - state.camera.position.z) * 0.055;
    
    // 2. Camera sway path creating a 3D parallax offset angle
    let targetX = 0;
    let targetY = 0;
    
    if (scrollProgress > 0.05 && scrollProgress < 0.95) {
      const normProgress = (scrollProgress - 0.05) / 0.9; // normalized 0 to 1
      targetX = Math.sin(normProgress * Math.PI) * 1.5;
      targetY = Math.sin(normProgress * Math.PI) * 0.25;
    }
    
    state.camera.position.x += (targetX - state.camera.position.x) * 0.055;
    state.camera.position.y += (targetY - state.camera.position.y) * 0.055;
    
    // 3. Keep camera lookAt strictly focused on the core [0, 0, -10]
    state.camera.lookAt(0, 0, -10);

    // 4. Spin the entire tilted galaxy group (including stars, core glow, and gas planes)
    if (galaxyGroupRef.current && !reducedMotion) {
      const rotationSpeed = 0.05 + scrollProgress * 0.12;
      galaxyGroupRef.current.rotation.z += delta * rotationSpeed;
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 10, 5]} intensity={1.5} />
      
      {/* Tilted Galaxy Group (spins dynamically on local Z axis, scaled up to 2.6) */}
      <group 
        ref={galaxyGroupRef}
        rotation={[-0.95, 0.38, 0.1]} 
        position={[0, 0, -10]}
        scale={[2.6, 2.6, 2.6]}
      >
        {/* Math-driven spinning spiral branches */}
        <SpiralGalaxy scrollProgress={scrollProgress} isMobile={isMobile} reducedMotion={reducedMotion} />
        
        {/* Glowing white core */}
        {textures.coreWhite && (
          <mesh position={[0, 0, 0.03]} scale={[1.8, 1.8, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={textures.coreWhite}
              transparent={true}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Peach-yellow core halo */}
        {textures.corePeach && (
          <mesh position={[0, 0, 0.02]} scale={[4.0, 4.0, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={textures.corePeach}
              transparent={true}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Volumetric-looking tilted gas clouds rotating with the arms (high opacity striking colors) */}
        {textures.cyanGas && (
          <mesh position={[-1.2, 0.6, -0.05]} scale={[6.5, 6.5, 1]} rotation={[0, 0, 0.4]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={textures.cyanGas}
              transparent={true}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
        {textures.peachGas && (
          <mesh position={[1.4, -0.9, -0.05]} scale={[7.5, 7.5, 1]} rotation={[0, 0, -0.6]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={textures.peachGas}
              transparent={true}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
        {textures.lavenderGas && (
          <mesh position={[-0.8, -1.4, -0.05]} scale={[7.0, 7.0, 1]} rotation={[0, 0, 1.0]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={textures.lavenderGas}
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
      
      {/* Background nebulae clouds for secondary depth */}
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
