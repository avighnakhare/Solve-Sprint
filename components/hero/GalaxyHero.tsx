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

    // 4. Track scroll progress dynamically without causing layout thrashing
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

  // Calculate opacity for the white/cream transition screen (fades in at 85% scroll)
  const transitionOpacity = scrollProgress > 0.82 ? (scrollProgress - 0.82) / 0.18 : 0;

  return (
    <div 
      ref={containerRef} 
      className="relative w-full bg-[#030712]" 
      style={{ height: "300vh" }}
    >
      {/* Sticky 3D scene & Text overlay wrapper */}
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden">
        
        {webglSupported ? (
          /* Render R3F 3D Canvas */
          <GalaxyCanvas 
            scrollProgress={scrollProgress} 
            isMobile={isMobile} 
            reducedMotion={reducedMotion} 
          />
        ) : (
          /* Render CSS-Only Fallback Background */
          <CssSpaceFallback />
        )}

        {/* Dynamic transition screen that blends space black to warm website cream */}
        <div 
          className="absolute inset-0 bg-[#fff7ed] pointer-events-none transition-opacity duration-75"
          style={{ opacity: transitionOpacity, zIndex: 8 }}
        />

        {/* Scroll-Linked Cards & Text Overlays */}
        <FloatingHeroCards containerRef={containerRef} />
        
      </div>
    </div>
  );
}

// Minimalist, high-performance CSS Fallback for systems without WebGL
function CssSpaceFallback() {
  return (
    <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#030712] via-[#07111f] to-[#0f172a] overflow-hidden">
      {/* Neon/Gradient glow blobs */}
      <div className="absolute top-[20%] left-[25%] w-[45vw] h-[45vw] rounded-full bg-sky-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[20%] w-[35vw] h-[35vw] rounded-full bg-orange/5 blur-[100px] pointer-events-none" />
      <div className="absolute top-[60%] left-[10%] w-[30vw] h-[30vw] rounded-full bg-lavender/5 blur-[90px] pointer-events-none" />

      {/* Grid of CSS Star Dots */}
      <div 
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(white 1px, transparent 0)",
          backgroundSize: "40px 40px"
        }}
      />
    </div>
  );
}
