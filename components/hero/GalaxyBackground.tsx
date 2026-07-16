"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

interface GalaxyBackgroundProps {
  scrollProgress: number;
  reducedMotion: boolean;
}

export default function GalaxyBackground({ scrollProgress, reducedMotion }: GalaxyBackgroundProps) {
  // Pre-generate random glowing cyan stars
  const stars = useMemo(() => {
    const starArray = [];
    const count = 30;
    for (let i = 0; i < count; i++) {
      starArray.push({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        size: Math.random() * 1.2 + 0.8,
        opacity: Math.random() * 0.4 + 0.1,
        depth: Math.random() > 0.6 ? 1 : 0
      });
    }
    return starArray;
  }, []);

  // Parallax motion mappings based on scroll progress
  // Scale the Spline model as the user scrolls
  const scale = reducedMotion ? 1.0 : 1.0 + scrollProgress * 0.16;
  const robotY = reducedMotion ? 0 : scrollProgress * -40;
  const robotX = reducedMotion ? 0 : scrollProgress * 10;

  // Star parallax movement
  const midgroundY = reducedMotion ? 0 : scrollProgress * -60;
  const foregroundY = reducedMotion ? 0 : scrollProgress * -120;

  return (
    <div className="absolute inset-0 w-full h-full bg-[#000000] overflow-hidden">
      
      {/* 1. Spline 3D Interactive Robot Model Iframe */}
      <motion.div
        className="absolute inset-0 w-full h-full pointer-events-auto"
        style={{
          scale: scale,
          y: robotY,
          x: robotX
        }}
      >
        <iframe
          src="https://my.spline.design/genkubgreetingrobot-wBcIwAxJSdGulSZgdsRSFbdn/"
          className="w-full h-full border-0 select-none"
          allow="autoplay; fullscreen"
          title="Spline 3D Robot"
        />
      </motion.div>

      {/* 2. Cyberpunk Cyan Radial Glow Overlays */}
      <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-50 z-[2]">
        {/* Neon Cyan glow top-left */}
        <div className="absolute top-[12%] left-[8%] w-[45vw] h-[45vw] rounded-full bg-[#00FFD1]/8 blur-[130px]" />
        {/* Neon Cyan glow bottom-right */}
        <div className="absolute bottom-[20%] right-[10%] w-[40vw] h-[40vw] rounded-full bg-[#00FFD1]/6 blur-[110px]" />
      </div>

      {/* 3. Dark Vignette Readability Filters */}
      <div 
        className="absolute inset-0 pointer-events-none z-[3]" 
        style={{
          background: "radial-gradient(circle at center, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0.55) 50%, rgba(0, 0, 0, 0.85) 80%, #000000 100%)"
        }}
      />
      
      {/* Bottom fade-to-black mask */}
      <div 
        className="absolute inset-0 pointer-events-none z-[3]"
        style={{
          background: "linear-gradient(to bottom, transparent 65%, rgba(0, 0, 0, 0.8) 85%, #000000 100%)"
        }}
      />

      {/* 4. Subtle Parallax Cyan Stars */}
      <motion.div 
        className="absolute inset-0 pointer-events-none z-[4]"
        style={{ y: midgroundY }}
      >
        {stars.filter(s => s.depth === 0).map(star => (
          <div
            key={star.id}
            className="absolute rounded-full bg-[#00FFD1] animate-pulse"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDuration: `${4 + (star.id % 3)}s`
            }}
          />
        ))}
      </motion.div>

      <motion.div 
        className="absolute inset-0 pointer-events-none z-[4]"
        style={{ y: foregroundY }}
      >
        {stars.filter(s => s.depth === 1).map(star => (
          <div
            key={star.id}
            className="absolute rounded-full bg-[#00FFD1]/80"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity
            }}
          />
        ))}
      </motion.div>

    </div>
  );
}
