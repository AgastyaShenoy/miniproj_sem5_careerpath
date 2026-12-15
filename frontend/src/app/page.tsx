"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const STAGES = [
  {
    index: "01",
    tag: "CLASS 10 · STREAM",
    title: "Stream Selection Without Bias",
    desc: "Compare Science, Commerce, Humanities, and Vocational tracks by interest, confidence, and life values—never board marks alone.",
    href: "/dashboard?stage=class_10",
    glow: "from-[#d9531e]/30 via-[#1f2937]/40 to-[#0c0d0e]",
  },
  {
    index: "02",
    tag: "CLASS 11–12 · ENTRANCES",
    title: "World-of-Work & Backup Paths",
    desc: "Inspect real day-in-the-life realities, entrance paths, 30-min micro-experiments, and side-by-side trade-offs.",
    href: "/explore",
    glow: "from-[#0d9488]/30 via-[#1e293b]/40 to-[#0c0d0e]",
  },
  {
    index: "03",
    tag: "COLLEGE · SKILL DAG",
    title: "Skill Gaps & Adaptive Roadmap",
    desc: "Spot missing competencies for target tech roles and track milestones with confidence check-ins.",
    href: "/roadmap",
    glow: "from-[#3b82f6]/25 via-[#d9531e]/20 to-[#0c0d0e]",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12 py-4 sm:py-8">
      {/* Synaptiq-style Centered Hero */}
      <section className="mx-auto flex max-w-[780px] flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="text-[clamp(2.3rem,5vw,3.9rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#16181d] dark:text-[#f4f4f5]"
        >
          Turning Signals Into Clarity
          <br />
          One Decision At A Time
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT }}
          className="mt-5 max-w-[540px] font-mono text-xs leading-relaxed text-slate-600 dark:text-zinc-400 sm:text-sm"
        >
          CareerPath pairs your interests, confidence, and values — so every
          stream or career recommendation shows its reasoning, intact.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: EASE_OUT }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-md bg-brand-600 px-6 py-2.5 font-mono text-xs font-medium text-white shadow-sm transition-all duration-150 hover:bg-brand-500 active:scale-[0.98]"
          >
            Open Career Advisor
          </Link>
          <Link
            href="/assess"
            className="inline-flex items-center justify-center rounded-md border border-black/20 bg-white px-6 py-2.5 font-mono text-xs font-medium text-[#16181d] transition-all duration-150 hover:bg-surface-muted active:scale-[0.98] dark:border-white/25 dark:bg-surface-darkMuted dark:text-zinc-100 dark:hover:bg-white/10"
          >
            Take 5-Min Assessment
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-mono text-[11px] text-slate-500 dark:text-zinc-500"
        >
          <span>4 education stages</span>
          <span>·</span>
          <span>3 SCCT signals</span>
          <span>·</span>
          <span>0 black-box scores</span>
        </motion.div>
      </section>

      {/* 3-Column Numbered Visual Studio Cards (01 / 02 / 03) */}
      <section className="grid gap-6 md:grid-cols-3">
        {STAGES.map((stage, idx) => (
          <motion.div
            key={stage.index}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 + idx * 0.08, ease: EASE_OUT }}
          >
            <Link
              href={stage.href}
              className="group flex h-full flex-col overflow-hidden rounded-lg border border-black/10 bg-white transition-all duration-200 hover:border-black/25 dark:border-white/15 dark:bg-surface-darkCard dark:hover:border-white/30"
            >
              {/* Atmospheric Visual Panel matching video.mp4 */}
              <div
                className={`relative h-48 w-full overflow-hidden border-b border-black/10 bg-gradient-to-br ${stage.glow} p-4 dark:border-white/10`}
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-25"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
                    backgroundSize: "28px 28px",
                  }}
                />
                <div className="relative flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-white/80">
                    {stage.index}
                  </span>
                  <span className="font-mono text-[10px] tracking-wider text-white/60">
                    {stage.tag}
                  </span>
                </div>
                <div className="relative mt-10 flex items-center justify-center">
                  <div className="h-20 w-20 rounded-full bg-brand-500/25 blur-2xl transition-transform duration-500 group-hover:scale-125" />
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-[#16181d] group-hover:text-brand-600 dark:text-zinc-100 dark:group-hover:text-orange-400">
                    {stage.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                    {stage.desc}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-700 group-hover:text-brand-600 dark:text-zinc-300 dark:group-hover:text-orange-400">
                  OPEN MODULE{" "}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
