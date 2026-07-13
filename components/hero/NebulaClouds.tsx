"use client";

import { useEffect, useState, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface NebulaCloudInstance {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  rotationSpeed: number;
}

export default function NebulaClouds() {
  const [textures, setTextures] = useState<{ [key: string]: THREE.Texture | null }>({});

  useEffect(() => {
    // Generate radial gradient canvas textures dynamically on the client side
    const createGradTexture = (color: string) => {
      if (typeof window === "undefined") return null;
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
      cyan: createGradTexture("rgba(56, 189, 248, 0.25)"), // Cosmic Cyan
      peach: createGradTexture("rgba(254, 215, 170, 0.22)"), // Peach Glow
      lavender: createGradTexture("rgba(221, 214, 254, 0.25)") // Lavender Glow
    };

    setTextures(texturesToDispose);

    // Cleanup textures on unmount
    return () => {
      Object.values(texturesToDispose).forEach((t) => t?.dispose());
    };
  }, []);

  // Configuration of overlapping cosmic clouds positioned along the tunnel path
  const clouds: NebulaCloudInstance[] = [
    { position: [-2, 1, -12], scale: [12, 12, 1], color: "cyan", rotationSpeed: 0.03 },
    { position: [2, -2, -22], scale: [16, 16, 1], color: "peach", rotationSpeed: -0.015 },
    { position: [-1.5, -1, -32], scale: [14, 14, 1], color: "lavender", rotationSpeed: 0.02 },
    { position: [1, 2, -42], scale: [18, 18, 1], color: "cyan", rotationSpeed: -0.01 }
  ];

  return (
    <group>
      {clouds.map((cloud, idx) => {
        const texture = textures[cloud.color];
        if (!texture) return null;

        return (
          <NebulaPlane
            key={idx}
            position={cloud.position}
            scale={cloud.scale}
            texture={texture}
            rotationSpeed={cloud.rotationSpeed}
          />
        );
      })}
    </group>
  );
}

interface NebulaPlaneProps {
  position: [number, number, number];
  scale: [number, number, number];
  texture: THREE.Texture;
  rotationSpeed: number;
}

function NebulaPlane({ position, scale, texture, rotationSpeed }: NebulaPlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.z += delta * rotationSpeed;
    }
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={texture}
        transparent={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
