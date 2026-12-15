"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

const EASE_OUT = [0.25, 1, 0.5, 1] as const;

const STAGES = [
  {
    tag: "01 · Class 10",
    title: "Choosing Your Stream",
    desc: "Compare Science, Commerce, Humanities, and Vocational paths based on what you enjoy, how confident you feel, and what you value—not just board marks.",
    href: "/dashboard?stage=class_10",
  },
  {
    tag: "02 · Class 11–12",
    title: "Degrees & Entrance Paths",
    desc: "See how your subjects connect to real college degrees, entrance exams, and backup options if your plans change.",
    href: "/explore",
  },
  {
    tag: "03 · College & Graduate",
    title: "Skill Gaps & Learning Plan",
    desc: "Find out which skills you already have, what's missing for your target role, and follow a step-by-step plan.",
    href: "/roadmap",
  },
];

const RESEARCH_PILLARS = [
  {
    label: "Interest vs. Confidence",
    detail: "We separate what you enjoy from how ready you feel, so low confidence doesn't hide a great fit.",
  },
  {
    label: "Clear Explanations",
    detail: "Adjust sliders to see why each option ranks #1 and what changes if your priorities shift.",
  },
  {
    label: "Side-by-Side Trade-Offs",
    detail: "Compare cost, time, difficulty, and backup options in one table before deciding.",
  },
  {
    label: "30-Min Starter Tasks",
    detail: "Try a quick real-world task for any stream or career before making a multi-year commitment.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-16 pb-12">
      {/* Evergrid-inspired Editorial Centered Hero */}
      <section className="mx-auto flex max-w-[820px] flex-col items-center pt-4 text-center sm:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-white px-3.5 py-1 text-xs font-medium text-slate-700 shadow-sm dark:border-surface-darkBorder dark:bg-surface-darkCard dark:text-stone-300"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
          Research-backed career &amp; stream guidance
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: EASE_OUT }}
          className="mt-5 font-display text-[clamp(2.4rem,4.6vw,3.75rem)] font-semibold leading-[1.06] tracking-tight text-[#16181d] dark:text-[#f5f4ec]"
        >
          Career advice that shows its{" "}
          <span className="italic text-brand-600 dark:text-orange-400">reasoning</span>,
          not just a label.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: EASE_OUT }}
          className="mt-5 max-w-[650px] text-base leading-relaxed text-slate-600 dark:text-stone-300 sm:text-lg"
        >
          Stop guessing from scattered websites or marks alone. Explore streams,
          degrees, and tech careers with clear explanations, 30-minute try-it
          tasks, and backup plans you can compare side by side.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease: EASE_OUT }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-medium text-white shadow-sm transition-all duration-150 hover:bg-brand-700 active:scale-[0.98]"
          >
            Open Career Advisor
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/assess"
            className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-white px-6 py-3 text-sm font-medium text-slate-800 shadow-sm transition-all duration-150 hover:bg-surface-muted active:scale-[0.98] dark:border-surface-darkBorder dark:bg-surface-darkCard dark:text-[#f5f4ec] dark:hover:bg-surface-darkMuted"
          >
            Take 5-Min Assessment
          </Link>
        </motion.div>
      </section>

      {/* Evergrid 3-Column Stage Grid (gap-8 lg:gap-10) */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-surface-border pb-3 dark:border-surface-darkBorder">
          <h2 className="font-display text-2xl font-semibold text-[#16181d] dark:text-[#f5f4ec]">
            Pick where you are right now
          </h2>
          <span className="text-xs font-medium text-slate-500 dark:text-stone-400">
            Questions and recommendations adapt to your stage
          </span>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {STAGES.map((stage, idx) => (
            <motion.div
              key={stage.title}
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 + idx * 0.08, ease: EASE_OUT }}
            >
              <Link
                href={stage.href}
                className="group flex h-full flex-col justify-between rounded-2xl border border-transparent bg-white p-7 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover dark:bg-surface-darkCard dark:shadow-card-dark"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-orange-400">
                    {stage.tag}
                  </span>
                  <h3 className="mt-2.5 font-display text-2xl font-semibold text-[#16181d] group-hover:text-brand-700 dark:text-[#f5f4ec] dark:group-hover:text-orange-300">
                    {stage.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-300">
                    {stage.desc}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-slate-800 group-hover:text-brand-700 dark:text-stone-200 dark:group-hover:text-orange-300">
                  Explore this stage{" "}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Editorial Feature Preview + Research Pillars */}
      <section className="grid items-center gap-8 rounded-2xl border border-surface-border bg-white p-7 dark:border-surface-darkBorder dark:bg-surface-darkCard sm:p-10 lg:grid-cols-12 lg:gap-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
          {RESEARCH_PILLARS.map((pillar) => (
            <div key={pillar.label} className="space-y-1.5">
              <h3 className="text-sm font-semibold text-[#16181d] dark:text-[#f5f4ec]">
                {pillar.label}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-stone-400">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-surface-border bg-surface-canvas p-6 dark:border-surface-darkBorder dark:bg-surface-darkMuted lg:col-span-5">
          <div className="flex items-center justify-between border-b border-surface-border pb-3 dark:border-surface-darkBorder">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-stone-400">
              How We Score Fit
            </span>
            <span className="tabular-nums rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:bg-teal-800/40 dark:text-teal-200">
              87.4% Fit
            </span>
          </div>

          <h3 className="mt-4 font-display text-lg font-semibold text-[#16181d] dark:text-[#f5f4ec]">
            Full-Stack Software Engineer
          </h3>

          <div className="mt-4 space-y-3">
            {[
              { label: "Interest (What you enjoy)", pct: 91, color: "bg-brand-600" },
              { label: "Confidence (How ready you feel)", pct: 82, color: "bg-teal-600" },
              { label: "Values (Stability & growth)", pct: 86, color: "bg-slate-800 dark:bg-stone-300" },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-stone-300">
                    {bar.label}
                  </span>
                  <span className="tabular-nums font-semibold text-slate-900 dark:text-[#f5f4ec]">
                    {bar.pct}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white dark:bg-surface-darkCanvas">
                  <div
                    className={`h-full rounded-full ${bar.color}`}
                    style={{ width: `${bar.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-slate-600 dark:text-stone-300">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-300" strokeWidth={1.75} />
            <span>Every match includes a 30-min task &amp; 3 backup paths</span>
          </div>
        </div>
      </section>
    </div>
  );
}
