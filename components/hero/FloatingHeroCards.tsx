"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Building2, UsersRound, ClipboardCheck, Sparkles } from "lucide-react";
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

  // Section 1: Opening Hero Scene (0% to 22% scroll)
  const opacity1 = useTransform(scrollYProgress, [0, 0.20, 0.25], [1, 1, 0]);
  const y1 = useTransform(scrollYProgress, [0, 0.20, 0.25], [0, 0, -40]);

  // Section 2: Flow Steps (28% to 55% scroll)
  const opacity2 = useTransform(scrollYProgress, [0.24, 0.30, 0.50, 0.55], [0, 1, 1, 0]);
  const y2 = useTransform(scrollYProgress, [0.24, 0.30, 0.50, 0.55], [40, 0, 0, -40]);

  // Section 3: Product Concept UI Preview (58% to 85% scroll)
  const opacity3 = useTransform(scrollYProgress, [0.54, 0.60, 0.82, 0.87], [0, 1, 1, 0]);
  const y3 = useTransform(scrollYProgress, [0.54, 0.60, 0.82, 0.87], [40, 0, 0, -40]);

  // Section 4: Exit & Transition (88% to 100% scroll)
  const opacity4 = useTransform(scrollYProgress, [0.86, 0.94, 1.0], [0, 1, 1]);
  const y4 = useTransform(scrollYProgress, [0.86, 0.94, 1.0], [40, 0, 0]);

  return (
    <div className="relative w-full z-10 pointer-events-none">
      
      {/* SECTION 1: HERO SCENE */}
      <motion.section 
        style={{ opacity: opacity1, y: y1 }}
        className="h-screen w-full flex items-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] w-full">
          <div className="flex flex-col justify-center text-left pointer-events-auto">
            <span className="inline-flex items-center rounded-full border border-sky-400/20 bg-sky-950/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300 w-fit backdrop-blur-md">
              High-school innovation league
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl max-w-2xl leading-none">
              Real-world challenges for high-school teams.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-300 max-w-xl">
              SolveSprint helps students form teams, solve scoped challenges from companies and colleges, and turn their work into portfolio proof.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/challenges" className="w-full sm:w-auto">
                Browse Challenges
                <ArrowRight className="h-4 w-4 ml-1" />
              </ButtonLink>
              <ButtonLink href="/student/signup" variant="secondary" className="w-full sm:w-auto border-white/10 bg-white/10 text-white hover:bg-white/20">
                Join as Student
              </ButtonLink>
              <ButtonLink href="/organization/signup" variant="warm" className="w-full sm:w-auto">
                Post a Challenge
              </ButtonLink>
            </div>
          </div>

          {/* Right Side: Floating Glass Card */}
          <div className="hidden lg:flex items-center justify-center pointer-events-auto">
            <div className="rounded-[2.5rem] border border-white/10 bg-slate-950/60 p-6 shadow-premium backdrop-blur-xl w-full max-w-md">
              <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-400">Sprint Lifecycle</p>
                  <h3 className="mt-1 text-lg font-bold text-white">How Teams Progress</h3>
                </div>
                <span className="inline-flex items-center rounded-full bg-orange px-2.5 py-1 text-xs font-bold text-midnight uppercase">
                  MVP
                </span>
              </div>
              <div className="mt-6 grid gap-3">
                {[
                  { title: "Challenge Sprint", color: "bg-peach/20 text-peach border-peach/30" },
                  { title: "Team Submission", color: "bg-sky/20 text-sky border-sky/30" },
                  { title: "Portfolio Proof", color: "bg-mint/20 text-emerald-300 border-mint/30" }
                ].map((item, index) => (
                  <div key={item.title} className={`flex items-center gap-3 rounded-2xl border ${item.color} p-4 bg-white/5`}>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-sm font-extrabold">
                      {index + 1}
                    </span>
                    <span className="font-semibold text-white">{item.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* SECTION 2: TIMELINE FLOW STEPS */}
      <motion.section 
        style={{ opacity: opacity2, y: y2 }}
        className="h-screen w-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <div className="text-center max-w-3xl mx-auto pointer-events-auto mb-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-orange">Our Process</span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            A simple sprint model.
          </h2>
          <p className="mt-4 text-base text-slate-300 leading-relaxed">
            Every competition coordinates around verified hosts, student collaboration, and leaderboard visibility.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3 max-w-5xl mx-auto w-full pointer-events-auto">
          {[
            { title: "Organizations post", desc: "Hosts create scoped prompts and submit them for review.", icon: <Building2 className="h-5 w-5" />, tone: "border-orange/20 bg-peach/10 text-orange-200" },
            { title: "Students team up", desc: "Students register teams and invite teammates by email.", icon: <UsersRound className="h-5 w-5" />, tone: "border-sky/20 bg-sky/10 text-sky-200" },
            { title: "Judges review", desc: "Admins add real awards and results for the leaderboard.", icon: <ClipboardCheck className="h-5 w-5" />, tone: "border-violet-300/20 bg-lavender/10 text-violet-200" }
          ].map((item, index) => (
            <div key={item.title} className={`rounded-[1.75rem] border p-6 bg-slate-950/60 shadow-sm backdrop-blur-md ${item.tone}`}>
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white shadow-sm">
                {item.icon}
              </div>
              <h3 className="text-lg font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* SECTION 3: PRODUCT CONCEPT UI PREVIEW */}
      <motion.section 
        style={{ opacity: opacity3, y: y3 }}
        className="h-screen w-full flex items-center justify-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] w-full items-center">
          <div className="text-left pointer-events-auto flex flex-col justify-center">
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">Structured Brief</span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Clean and structured.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300 max-w-lg">
              SolveSprint provides a standard view for challenges—defining deliverables, size requirements, timeline milestones, and scoring rubrics.
            </p>
          </div>
          
          {/* Concept UI Card */}
          <div className="flex justify-center pointer-events-auto w-full">
            <div className="rounded-[2rem] border border-white/15 bg-slate-950/60 p-6 shadow-premium backdrop-blur-xl w-full max-w-xl">
              <div className="rounded-[1.5rem] bg-white/5 p-5 border border-white/5">
                <span className="inline-flex items-center rounded-full border border-sky-400/20 bg-sky-950/30 px-3 py-1 text-xs font-bold text-sky-300 uppercase">
                  Concept UI Preview
                </span>
                <h3 className="mt-5 text-2xl font-bold text-white">Engineering Outreach Sprint</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">A clean brief defining the requirements for the league.</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[
                    ["Challenge Details", "Team size: 2-4 members"],
                    ["Evaluation Rubric", "originality, usefulness, clarity"]
                  ].map(([label, body]) => (
                    <div key={label} className="rounded-2xl border border-white/5 bg-slate-900/50 p-4 shadow-sm">
                      <p className="font-bold text-white text-sm">{label}</p>
                      <p className="mt-2 text-xs text-slate-300">{body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* SECTION 4: TRANSITION OUT OF SPACE */}
      <motion.section 
        style={{ opacity: opacity4, y: y4 }}
        className="h-screen w-full flex items-center justify-center text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto"
      >
        <div className="pointer-events-auto">
          <span className="text-xs font-extrabold uppercase tracking-wider text-orange">Launch Pad</span>
          <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-7xl leading-none">
            Start small. Build proof.<br />Compete again.
          </h2>
          <p className="mt-6 text-lg text-slate-300 max-w-xl mx-auto">
            Ready to participate or sponsor? Discover open high-school opportunities on SolveSprint.
          </p>
        </div>
      </motion.section>

    </div>
  );
}
