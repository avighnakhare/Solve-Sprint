"use client";

import { useEffect, useRef, useState } from "react";
import GalaxyCanvas from "./GalaxyCanvas";
import FloatingHeroCards from "./FloatingHeroCards";

export default function GalaxyHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // 1. Detect WebGL support
    try {
      const canvas = document.createElement("canvas");
      const supported = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
      );
      setWebglSupported(supported);
    } catch {
      setWebglSupported(false);
    }

    // 2. Check for mobile viewports
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    // 3. Check for prefers-reduced-motion
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    const handleMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    motionQuery.addEventListener("change", handleMotionChange);

    // 4. Track scroll progress dynamically across the hero's vertical height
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
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  // Fade in the light peach shield (fades in during the final 15% of the scroll journey)
  const transitionOpacity = scrollProgress > 0.85 ? (scrollProgress - 0.85) / 0.15 : 0;

  return (
    <div 
      ref={containerRef} 
      className="relative w-full bg-[#030712] overflow-hidden"
    >
      {/* 1. Sticky background canvas/fallback (stays locked in viewport behind text) */}
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden z-[1] pointer-events-none">
        
        {webglSupported ? (
          <GalaxyCanvas 
            scrollProgress={scrollProgress} 
            isMobile={isMobile} 
            reducedMotion={reducedMotion} 
          />
        ) : (
          <CssSpaceFallback scrollProgress={scrollProgress} />
        )}

        {/* Transitional screen that fades space black into the warm cream of the next section */}
        <div 
          className="absolute inset-0 bg-[#fff7ed] pointer-events-none transition-opacity duration-75"
          style={{ opacity: transitionOpacity, zIndex: 8 }}
        />
      </div>

      {/* 2. Natural-scrolling HTML Text Overlay sits on top of the sticky canvas */}
      {/* Negative margin pulls content up to align perfectly over the viewport canvas */}
      <div className="relative z-10 w-full mt-[-100vh]">
        <FloatingHeroCards />
      </div>

    </div>
  );
}

// Minimalist, high-performance CSS Fallback for systems without WebGL support
function CssSpaceFallback({ scrollProgress }: { scrollProgress: number }) {
  // Zoom in and rotate based on scroll
  const scale = 1.0 + scrollProgress * 3.8;
  const opacity = scrollProgress > 0.85 ? Math.max(0, 1.0 - (scrollProgress - 0.85) / 0.15) : 1.0;

  return (
    <div className="absolute inset-0 w-full h-full bg-[#030712] flex items-center justify-center overflow-hidden">
      {/* Background Starfield */}
      <div 
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(white 1px, transparent 0)",
          backgroundSize: "40px 40px"
        }}
      />

      {/* Spinning & Zooming SVG Galaxy */}
      <div 
        className="w-[90vw] h-[90vw] max-w-[800px] max-h-[800px] transition-transform duration-75 ease-out relative flex items-center justify-center"
        style={{
          transform: `scale(${scale}) rotate(${scrollProgress * 110}deg)`,
          opacity: opacity
        }}
      >
        {/* CSS Animation spinning loop */}
        <div className="absolute inset-0 animate-[spin_50s_linear_infinite]">
          <svg viewBox="0 0 800 800" className="w-full h-full filter blur-[3px]">
            <defs>
              <radialGradient id="core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="20%" stopColor="#fca5a5" /> {/* Peach pink center */}
                <stop offset="55%" stopColor="#a78bfa" stopOpacity="0.65" /> {/* Lavender gas */}
                <stop offset="85%" stopColor="#38bdf8" stopOpacity="0.25" /> {/* Sky blue glow */}
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="arm1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fca5a5" />
                <stop offset="50%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
            </defs>
            
            {/* Ambient nebulous background circle */}
            <circle cx="400" cy="400" r="380" fill="url(#core)" className="opacity-80" />
            
            {/* Spiral arms */}
            {/* Arm 1 */}
            <path 
              d="M 400 400 C 450 350, 520 320, 600 360 C 680 400, 720 500, 680 580 C 650 640, 550 680, 480 640" 
              fill="none" 
              stroke="url(#arm1)" 
              strokeWidth="50" 
              strokeLinecap="round"
              className="opacity-75"
            />
            {/* Arm 2 */}
            <path 
              d="M 400 400 C 350 450, 320 520, 360 600 C 400 680, 500 720, 580 680 C 640 650, 680 550, 640 480" 
              fill="none" 
              stroke="url(#arm1)" 
              strokeWidth="50" 
              strokeLinecap="round"
              className="opacity-75"
            />
            {/* Arm 3 */}
            <path 
              d="M 400 400 C 320 380, 280 300, 320 220 C 360 140, 480 120, 540 180 C 580 220, 560 320, 480 360" 
              fill="none" 
              stroke="url(#arm1)" 
              strokeWidth="50" 
              strokeLinecap="round"
              className="opacity-75"
            />

            {/* Galaxy core center glow */}
            <circle cx="400" cy="400" r="100" fill="#ffffff" className="filter blur-md" />
            <circle cx="400" cy="400" r="60" fill="#fff7ed" />
          </svg>
        </div>
      </div>
    </div>
  );
}
