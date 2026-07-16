"use client";

import { motion } from "framer-motion";
import { ArrowRight, Building2, UsersRound, ClipboardCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export default function GalaxyOverlayCards() {
  const cardAnimation = {
    initial: { opacity: 0, y: 50, rotateX: 6 },
    whileInView: { opacity: 1, y: 0, rotateX: 0 },
    viewport: { once: false, margin: "-100px" },
    transition: { duration: 0.7, ease: "easeOut" as const }
  };

  const hover3D = {
    whileHover: { 
      scale: 1.025, 
      rotateY: 4, 
      rotateX: -3, 
      z: 10,
      boxShadow: "0px 20px 40px rgba(0, 255, 209, 0.15)",
      borderColor: "rgba(0, 255, 209, 0.35)"
    },
    transition: { type: "spring" as const, stiffness: 300, damping: 20 }
  };

  return (
    <div className="relative w-full z-10 text-white select-none pointer-events-auto">
      
      {/* SECTION 1: HERO SCENE (0% Scroll) */}
      <section className="min-h-screen flex items-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-20">
        <motion.div 
          {...cardAnimation}
          className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] w-full items-center perspective-1000"
        >
          {/* Main Hero Header Info */}
          <motion.div 
            {...hover3D}
            className="flex flex-col justify-center text-left bg-black/75 p-6 sm:p-10 rounded-[2.5rem] border border-white/10 backdrop-blur-xl shadow-premium transition-all duration-350"
          >
            <span 
              className="inline-flex items-center rounded-full border border-[#00FFD1]/30 bg-[#00FFD1]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#00FFD1] w-fit"
              style={{ fontFamily: "'Kode Mono', monospace" }}
            >
              Innovation League v2.0
            </span>
            <h1 
              className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-none"
              style={{ fontFamily: "'Orbitron', sans-serif" }}
            >
              Real-world challenges for high-school teams.
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-300">
              SolveSprint helps students form teams, solve scoped challenges from companies and colleges, and turn their work into portfolio proof.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink 
                href="/challenges" 
                className="w-full sm:w-auto bg-[#00FFD1] text-black font-bold hover:shadow-[0_0_20px_rgba(0,255,209,0.5)] border-0"
              >
                Browse Challenges
                <ArrowRight className="h-4 w-4 ml-1" />
              </ButtonLink>
              <ButtonLink 
                href="/student/signup" 
                variant="secondary" 
                className="w-full sm:w-auto border-white/20 bg-white/5 text-white hover:bg-white/15"
              >
                Join as Student
              </ButtonLink>
              <ButtonLink 
                href="/organization/signup" 
                className="w-full sm:w-auto border border-[#00FFD1]/30 text-[#00FFD1] bg-transparent hover:bg-[#00FFD1]/10"
              >
                Post a Challenge
              </ButtonLink>
            </div>
          </motion.div>

          {/* Right Floating Lifecycle Card */}
          <div className="flex items-center justify-center w-full">
            <motion.div 
              {...hover3D}
              className="rounded-[2.5rem] border border-white/10 bg-black/80 p-6 shadow-premium backdrop-blur-xl w-full max-w-md"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-4">
                <div>
                  <p 
                    className="text-xs font-bold uppercase tracking-wider text-[#00FFD1]"
                    style={{ fontFamily: "'Kode Mono', monospace" }}
                  >
                    Sprint Lifecycle
                  </p>
                  <h3 className="mt-1 text-base font-bold text-white">How Teams Progress</h3>
                </div>
                <span className="inline-flex items-center rounded-full bg-[#00FFD1] px-2.5 py-1 text-xs font-bold text-black uppercase">
                  Robot Core
                </span>
              </div>
              <div className="mt-5 grid gap-3">
                {[
                  { title: "Challenge Sprint", color: "bg-[#00FFD1]/10 text-cyan-200 border-[#00FFD1]/20" },
                  { title: "Team Submission", color: "bg-white/5 text-slate-200 border-white/10" },
                  { title: "Portfolio Proof", color: "bg-[#00FFD1]/10 text-emerald-300 border-emerald-400/20" }
                ].map((item, index) => (
                  <div key={item.title} className={`flex items-center gap-3 rounded-2xl border ${item.color} p-4`}>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 text-xs font-extrabold text-white">
                      {index + 1}
                    </span>
                    <span className="font-bold text-sm text-white">{item.title}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* SECTION 2: TIMELINE FLOW STEPS (30% Scroll) */}
      <section className="min-h-screen flex items-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-20">
        <motion.div 
          {...cardAnimation}
          className="bg-black/85 border border-white/10 backdrop-blur-xl rounded-[3rem] p-6 sm:p-10 shadow-premium max-w-5xl mx-auto w-full"
        >
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span 
              className="text-xs font-extrabold uppercase tracking-wider text-[#00FFD1]"
              style={{ fontFamily: "'Kode Mono', monospace" }}
            >
              Our Process
            </span>
            <h2 
              className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              style={{ fontFamily: "'Orbitron', sans-serif" }}
            >
              A simple sprint model.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
              Every competition coordinates around verified hosts, student collaboration, and leaderboard visibility.
            </p>
          </div>
          
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { title: "Organizations post", desc: "Hosts create scoped prompts and submit them for review.", icon: <Building2 className="h-5 w-5 text-[#00FFD1]" />, tone: "border-[#00FFD1]/20 bg-[#00FFD1]/5 text-cyan-100" },
              { title: "Students team up", desc: "Students register teams and invite teammates by email.", icon: <UsersRound className="h-5 w-5 text-[#00FFD1]" />, tone: "border-white/10 bg-white/5 text-slate-200" },
              { title: "Judges review", desc: "Admins add real awards and results for the leaderboard.", icon: <ClipboardCheck className="h-5 w-5 text-[#00FFD1]" />, tone: "border-[#00FFD1]/20 bg-[#00FFD1]/5 text-cyan-100" }
            ].map((item) => (
              <motion.div 
                key={item.title} 
                {...hover3D}
                className={`rounded-[1.75rem] border p-5 shadow-sm transition-all duration-300 ${item.tone}`}
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
                  {item.icon}
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* SECTION 3: PRODUCT CONCEPT UI PREVIEW (65% Scroll) */}
      <section className="min-h-screen flex items-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-20">
        <motion.div 
          {...cardAnimation}
          className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] w-full items-center bg-black/85 border border-white/10 backdrop-blur-xl rounded-[3rem] p-6 sm:p-10 shadow-premium max-w-5xl mx-auto"
        >
          <div className="text-left flex flex-col justify-center">
            <span 
              className="text-xs font-extrabold uppercase tracking-wider text-[#00FFD1]"
              style={{ fontFamily: "'Kode Mono', monospace" }}
            >
              Structured Brief
            </span>
            <h2 
              className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              style={{ fontFamily: "'Orbitron', sans-serif" }}
            >
              Clean and structured.
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-400">
              SolveSprint provides a standard view for challenges—defining deliverables, size requirements, timeline milestones, and scoring rubrics.
            </p>
          </div>
          
          {/* Concept UI Card */}
          <div className="w-full">
            <motion.div 
              {...hover3D}
              className="rounded-[2rem] border border-white/10 bg-black/60 p-5 shadow-premium backdrop-blur-md"
            >
              <div className="rounded-[1.5rem] bg-white/5 p-5 border border-white/5 text-left">
                <span 
                  className="inline-flex items-center rounded-full border border-[#00FFD1]/30 bg-[#00FFD1]/10 px-3 py-1 text-xs font-bold text-[#00FFD1] uppercase"
                  style={{ fontFamily: "'Kode Mono', monospace" }}
                >
                  Concept UI Preview
                </span>
                <h3 
                  className="mt-4 text-xl sm:text-2xl font-bold text-white"
                  style={{ fontFamily: "'Orbitron', sans-serif" }}
                >
                  Engineering Outreach Sprint
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-400">A clean brief defining the requirements for the league.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    ["Team size", "2–4 members"],
                    ["Evaluation Rubric", "originality, usefulness, clarity"]
                  ].map(([label, body]) => (
                    <div key={label} className="rounded-xl border border-white/5 bg-black/40 p-4 shadow-sm">
                      <p 
                        className="font-bold text-white text-xs sm:text-sm"
                        style={{ fontFamily: "'Orbitron', sans-serif" }}
                      >
                        {label}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-400">{body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* SECTION 4: TRANSITION OUT PANEL (100% Scroll) */}
      <section className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-20 text-center">
        <motion.div 
          {...cardAnimation}
          className="bg-black/85 border border-white/10 backdrop-blur-xl rounded-[3rem] p-8 sm:p-12 shadow-premium max-w-3xl text-center"
        >
          <span 
            className="text-xs font-extrabold uppercase tracking-wider text-[#00FFD1]"
            style={{ fontFamily: "'Kode Mono', monospace" }}
          >
            Launch Pad
          </span>
          <h2 
            className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-6xl leading-none"
            style={{ fontFamily: "'Orbitron', sans-serif" }}
          >
            Start small. Build proof.<br />Compete again.
          </h2>
          <p className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed max-w-lg mx-auto">
            Ready to participate or sponsor? Discover open high-school opportunities on SolveSprint.
          </p>
        </motion.div>
      </section>

    </div>
  );
}
