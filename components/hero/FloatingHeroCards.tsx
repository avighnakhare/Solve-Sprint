"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Building2, UsersRound, ClipboardCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui";

interface FloatingHeroCardsProps {
  containerRef: React.RefObject<HTMLDivElement>;
}

export default function FloatingHeroCards({ containerRef }: FloatingHeroCardsProps) {
  // Track scroll position of the 300vh hero wrapper
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Scroll mapping for Section 1 (0% to 22% scroll)
  const opacity1 = useTransform(scrollYProgress, [0, 0.20, 0.25], [1, 1, 0]);
  const y1 = useTransform(scrollYProgress, [0, 0.20, 0.25], [0, 0, -50]);
  const pointerEvents1 = useTransform(scrollYProgress, (v) => v < 0.22 ? "auto" : "none");

  // Scroll mapping for Section 2 (28% to 55% scroll)
  const opacity2 = useTransform(scrollYProgress, [0.24, 0.29, 0.50, 0.55], [0, 1, 1, 0]);
  const y2 = useTransform(scrollYProgress, [0.24, 0.29, 0.50, 0.55], [50, 0, 0, -50]);
  const pointerEvents2 = useTransform(scrollYProgress, (v) => (v >= 0.25 && v < 0.53) ? "auto" : "none");

  // Scroll mapping for Section 3 (58% to 85% scroll)
  const opacity3 = useTransform(scrollYProgress, [0.54, 0.59, 0.82, 0.87], [0, 1, 1, 0]);
  const y3 = useTransform(scrollYProgress, [0.54, 0.59, 0.82, 0.87], [50, 0, 0, -50]);
  const pointerEvents3 = useTransform(scrollYProgress, (v) => (v >= 0.55 && v < 0.85) ? "auto" : "none");

  // Scroll mapping for Section 4 (88% to 100% scroll)
  const opacity4 = useTransform(scrollYProgress, [0.86, 0.92, 1.0], [0, 1, 1]);
  const y4 = useTransform(scrollYProgress, [0.86, 0.92, 1.0], [40, 0, 0]);
  const pointerEvents4 = useTransform(scrollYProgress, (v) => v >= 0.86 ? "auto" : "none");

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none select-none">
      
      {/* SECTION 1: HERO COVERSHEET */}
      <motion.section 
        style={{ opacity: opacity1, y: y1, pointerEvents: pointerEvents1 }}
        className="absolute inset-0 w-full h-screen flex items-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10"
      >
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] w-full items-center">
          
          {/* Hero Copy Panel */}
          <div className="flex flex-col justify-center text-left bg-slate-950/70 p-6 sm:p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-xl shadow-premium">
            <span className="inline-flex items-center rounded-full border border-sky-400/25 bg-sky-950/50 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-sky-200 w-fit">
              High-school innovation league
            </span>
            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-none">
              Real-world challenges for high-school teams.
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-200">
              SolveSprint helps students form teams, solve scoped challenges from companies and colleges, and turn their work into portfolio proof.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/challenges" className="w-full sm:w-auto bg-orange text-midnight hover:bg-peach">
                Browse Challenges
                <ArrowRight className="h-4 w-4 ml-1" />
              </ButtonLink>
              <ButtonLink href="/student/signup" variant="secondary" className="w-full sm:w-auto border-white/20 bg-white/10 text-white hover:bg-white/20">
                Join as Student
              </ButtonLink>
              <ButtonLink href="/organization/signup" variant="warm" className="w-full sm:w-auto">
                Post a Challenge
              </ButtonLink>
            </div>
          </div>

          {/* Right Floating Life Cycle Card */}
          <div className="hidden lg:flex items-center justify-center">
            <div className="rounded-[2.5rem] border border-white/10 bg-slate-950/75 p-6 shadow-premium backdrop-blur-xl w-full max-w-sm">
              <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-400">Sprint Lifecycle</p>
                  <h3 className="mt-1 text-base font-bold text-white">How Teams Progress</h3>
                </div>
                <span className="inline-flex items-center rounded-full bg-orange px-2.5 py-1 text-xs font-bold text-midnight uppercase">
                  MVP
                </span>
              </div>
              <div className="mt-5 grid gap-3">
                {[
                  { title: "Challenge Sprint", color: "bg-peach/15 text-orange-200 border-peach/20" },
                  { title: "Team Submission", color: "bg-sky/15 text-sky-200 border-sky/20" },
                  { title: "Portfolio Proof", color: "bg-mint/15 text-emerald-300 border-mint/20" }
                ].map((item, index) => (
                  <div key={item.title} className={`flex items-center gap-3 rounded-2xl border ${item.color} p-4 bg-white/5`}>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-xs font-extrabold text-white">
                      {index + 1}
                    </span>
                    <span className="font-bold text-sm text-white">{item.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </motion.section>

      {/* SECTION 2: TIMELINE FLOW CARD */}
      <motion.section 
        style={{ opacity: opacity2, y: y2, pointerEvents: pointerEvents2 }}
        className="absolute inset-0 w-full h-screen flex flex-col justify-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10"
      >
        <div className="bg-slate-950/75 border border-white/10 backdrop-blur-xl rounded-[3rem] p-6 sm:p-10 shadow-premium max-w-5xl mx-auto w-full">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange">Our Process</span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              A simple sprint model.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              Every competition coordinates around verified hosts, student collaboration, and leaderboard visibility.
            </p>
          </div>
          
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { title: "Organizations post", desc: "Hosts create scoped prompts and submit them for review.", icon: <Building2 className="h-5 w-5" />, tone: "border-orange/20 bg-orange/5 text-orange-200" },
              { title: "Students team up", desc: "Students register teams and invite teammates by email.", icon: <UsersRound className="h-5 w-5" />, tone: "border-sky/20 bg-sky/5 text-sky-200" },
              { title: "Judges review", desc: "Admins add real awards and results for the leaderboard.", icon: <ClipboardCheck className="h-5 w-5" />, tone: "border-violet-300/20 bg-purple/5 text-violet-200" }
            ].map((item) => (
              <div key={item.title} className={`rounded-[1.75rem] border p-5 shadow-sm ${item.tone}`}>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
                  {item.icon}
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* SECTION 3: PRODUCT CONCEPT UI PREVIEW */}
      <motion.section 
        style={{ opacity: opacity3, y: y3, pointerEvents: pointerEvents3 }}
        className="absolute inset-0 w-full h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10"
      >
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] w-full items-center bg-slate-950/75 border border-white/10 backdrop-blur-xl rounded-[3rem] p-6 sm:p-10 shadow-premium max-w-5xl">
          
          <div className="text-left flex flex-col justify-center">
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">Structured Brief</span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Clean and structured.
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
              SolveSprint provides a standard view for challenges—defining deliverables, size requirements, timeline milestones, and scoring rubrics.
            </p>
          </div>
          
          {/* Concept UI Card */}
          <div className="w-full">
            <div className="rounded-[2rem] border border-white/10 bg-slate-900/60 p-5 shadow-premium backdrop-blur-md">
              <div className="rounded-[1.5rem] bg-white/5 p-5 border border-white/5 text-left">
                <span className="inline-flex items-center rounded-full border border-sky-400/20 bg-sky-950/30 px-3 py-1 text-xs font-bold text-sky-300 uppercase">
                  Concept UI Preview
                </span>
                <h3 className="mt-4 text-xl sm:text-2xl font-bold text-white">Engineering Outreach Sprint</h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">A clean brief defining the requirements for the league.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    ["Challenge Details", "Team size: 2-4 members"],
                    ["Evaluation Rubric", "originality, usefulness, clarity"]
                  ].map(([label, body]) => (
                    <div key={label} className="rounded-xl border border-white/5 bg-slate-950/40 p-4 shadow-sm">
                      <p className="font-bold text-white text-xs sm:text-sm">{label}</p>
                      <p className="mt-1.5 text-xs text-slate-300">{body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </motion.section>

      {/* SECTION 4: TRANSITION OUT PANEL */}
      <motion.section 
        style={{ opacity: opacity4, y: y4, pointerEvents: pointerEvents4 }}
        className="absolute inset-0 w-full h-screen flex items-center justify-center text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto z-10"
      >
        <div className="bg-slate-950/70 border border-white/10 backdrop-blur-xl rounded-[3rem] p-8 sm:p-12 shadow-premium max-w-3xl">
          <span className="text-xs font-extrabold uppercase tracking-wider text-orange">Launch Pad</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-6xl leading-none">
            Start small. Build proof.<br />Compete again.
          </h2>
          <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-lg mx-auto">
            Ready to participate or sponsor? Discover open high-school opportunities on SolveSprint.
          </p>
        </div>
      </motion.section>

    </div>
  );
}
