"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

interface GalaxyBackgroundProps {
  scrollProgress: number;
  reducedMotion: boolean;
}

export default function GalaxyBackground({ scrollProgress, reducedMotion }: GalaxyBackgroundProps) {
  // Pre-generate random star positions so they remain static on re-renders
  const stars = useMemo(() => {
    const starArray = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      starArray.push({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        // Delicate, subtle sizes (0.8px to 1.6px)
        size: Math.random() * 0.8 + 0.8,
        // Faint, quiet opacities (0.15 to 0.45)
        opacity: Math.random() * 0.3 + 0.15,
        // Alternate parallax depth layer: 0 = midground, 1 = foreground
        depth: Math.random() > 0.6 ? 1 : 0
      });
    }
    return starArray;
  }, []);

  // Parallax motion mappings based on scroll progress
  // Galaxy image zoom scale goes from 1.05 to 1.35
  const scale = reducedMotion ? 1.05 : 1.05 + scrollProgress * 0.30;
  const imageY = reducedMotion ? 0 : scrollProgress * -45;
  const imageX = reducedMotion ? 0 : scrollProgress * 15;

  // Parallax translation for stars (stars move faster/slower relative to background for depth)
  const midgroundY = reducedMotion ? 0 : scrollProgress * -75;
  const foregroundY = reducedMotion ? 0 : scrollProgress * -140;

  return (
    <div className="absolute inset-0 w-full h-full bg-[#030712] overflow-hidden">
      
      {/* 1. Main High-Resolution Galaxy Image (Absolute cover) */}
      <motion.div
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        style={{
          backgroundImage: "url('/assets/galaxy/hero-galaxy.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          scale: scale,
          y: imageY,
          x: imageX
        }}
        transition={{ type: "spring", stiffness: 80, damping: 25 }}
      />

      {/* 2. Soft Ambient Radial Glow Overlays (Cyan / Peach / Lavender glow) */}
      <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-40">
        {/* Cyan glow top-left */}
        <div className="absolute top-[10%] left-[5%] w-[45vw] h-[45vw] rounded-full bg-cyan-500/15 blur-[120px]" />
        {/* Peach glow mid-right */}
        <div className="absolute top-[40%] right-[-5%] w-[50vw] h-[50vw] rounded-full bg-orange-400/10 blur-[130px]" />
        {/* Lavender glow bottom-left */}
        <div className="absolute bottom-[15%] left-[15%] w-[40vw] h-[40vw] rounded-full bg-purple-500/10 blur-[110px]" />
      </div>

      {/* 3. Dark Vignette and Readability Overlays */}
      {/* Radial vignette keeping the center soft and edges dark */}
      <div 
        className="absolute inset-0 pointer-events-none" 
        style={{
          background: "radial-gradient(circle at center, rgba(3, 7, 18, 0.15) 0%, rgba(3, 7, 18, 0.65) 50%, rgba(3, 7, 18, 0.90) 80%, #030712 100%)"
        }}
      />
      
      {/* Bottom gradient mask fading smoothly to black */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(to bottom, transparent 65%, rgba(3, 7, 18, 0.85) 85%, #030712 100%)"
        }}
      />

      {/* 4. Multilayer Parallax CSS Stars */}
      {/* Midground Stars Layer */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        style={{ y: midgroundY }}
      >
        {stars.filter(s => s.depth === 0).map(star => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white animate-pulse"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDuration: `${3 + (star.id % 4)}s`
            }}
          />
        ))}
      </motion.div>

      {/* Foreground Stars Layer (Moves faster) */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        style={{ y: foregroundY }}
      >
        {stars.filter(s => s.depth === 1).map(star => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white/90"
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
