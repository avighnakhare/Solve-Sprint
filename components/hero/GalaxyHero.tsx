"use client";

import { useEffect, useRef, useState } from "react";
import GalaxyBackground from "./GalaxyBackground";
import GalaxyOverlayCards from "./GalaxyOverlayCards";

export default function GalaxyHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // 1. Check for prefers-reduced-motion
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    const handleMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    motionQuery.addEventListener("change", handleMotionChange);

    // 2. Track scroll progress dynamically across the hero's vertical height
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const elementHeight = rect.height;
      const start = rect.top + window.scrollY;
      const currentScroll = window.scrollY - start;
      const maxScroll = elementHeight - window.innerHeight;

      if (maxScroll <= 0) return;
      const progress = Math.max(0, Math.min(1, currentScroll / maxScroll));
      setScrollProgress(progress);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Fade in the light peach shield (fades in during the final 15% of the scroll journey)
  const transitionOpacity = scrollProgress > 0.85 ? (scrollProgress - 0.85) / 0.15 : 0;

  return (
    <div 
      ref={containerRef} 
      className="relative w-full bg-[#030712]"
    >
      {/* 1. Sticky background container (holds the galaxy background fixed during scroll) */}
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden z-[1] pointer-events-none">
        
        {/* Galaxy Background with parallax layers */}
        <GalaxyBackground scrollProgress={scrollProgress} reducedMotion={reducedMotion} />

        {/* Transitional screen that fades space black into the warm cream of the next section */}
        <div 
          className="absolute inset-0 bg-[#fff7ed] pointer-events-none transition-opacity duration-75"
          style={{ opacity: transitionOpacity, zIndex: 8 }}
        />
      </div>

      {/* 2. Natural-scrolling HTML Text Overlay sits on top of the sticky canvas */}
      {/* Negative margin pulls content up to align perfectly over the viewport canvas */}
      <div className="relative z-10 w-full mt-[-100vh]">
        <GalaxyOverlayCards />
      </div>

    </div>
  );
}
