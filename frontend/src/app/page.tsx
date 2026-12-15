"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

const EASE_OUT = [0.25, 1, 0.5, 1] as const;

const STAGES = [
  {
    tag: "01 · Class 10",
    title: "Stream Selection",
    desc: "Weigh Science, Commerce, Humanities, and Vocational paths by interest, confidence, and values—never marks alone.",
    href: "/dashboard?stage=class_10",
  },
  {
    tag: "02 · Class 11–12",
    title: "Degrees & Entrances",
    desc: "Map subject combinations to real entrance tracks, eligibility rules, and low-risk backup pivots.",
    href: "/explore",
  },
  {
    tag: "03 · College & Grad",
    title: "Skill Gaps & DAG",
    desc: "Diagnose missing competencies and follow a scaffolded learning graph with confidence check-ins.",
    href: "/roadmap",
  },
];

const RESEARCH_PILLARS = [
  {
    label: "SCCT 3-Signal Model",
    detail: "Separates what you enjoy (Interest) from what you feel ready for (Self-Efficacy) and what you value.",
  },
  {
    label: "Interactive XAI",
    detail: "Drag What-If priority sliders to inspect why each path ranks where it does—zero black-box scores.",
  },
  {
    label: "CASVE Decision Matrix",
    detail: "Compare fit, cost/time barriers, and backup pivot paths side by side before committing.",
  },
  {
    label: "30-Min Micro-Experiments",
    detail: "Test a real starter task for any career or stream before locking in a multi-year commitment.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-14 pb-10">
      {/* Asymmetric Editorial Hero */}
      <section className="grid items-center gap-8 pt-4 lg:grid-cols-12 lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="space-y-6 lg:col-span-7"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
            Grounded in SCCT, CASVE &amp; Explainable AI
          </div>

          <h1 className="font-display text-[clamp(2.1rem,4vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#16181d]">
            Career advice that shows its{" "}
            <span className="italic text-brand-600">reasoning</span>, not just a label.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            CareerPath helps students move past marks-only pressure and generic
            quizzes—combining interest, self-efficacy, and personal values into
            transparent, testable roadmaps.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/dashboard"
              className="group inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition-all duration-150 hover:bg-brand-700 active:scale-[0.98]"
            >
              Explore XAI Advisor
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/assess"
              className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-white px-5 py-3 text-sm font-medium text-slate-800 shadow-sm transition-all duration-150 hover:bg-surface-muted active:scale-[0.98]"
            >
              Take 3-Signal Assessment
            </Link>
          </div>
        </motion.div>

        {/* Right: Editorial XAI Signal Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
          className="lg:col-span-5"
        >
          <div className="rounded-2xl border border-transparent bg-white p-6 shadow-card-hover">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Sample XAI Breakdown
              </span>
              <span className="tabular-nums rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                87.4% Fit
              </span>
            </div>

            <h2 className="mt-4 font-display text-xl font-semibold text-[#16181d]">
              Full-Stack Software Engineer
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              High analytical &amp; practical alignment; strong autonomy match.
            </p>

            <div className="mt-5 space-y-3">
              {[
                { label: "Interest Fit", pct: 91, color: "bg-brand-600" },
                { label: "Confidence (Self-Efficacy)", pct: 82, color: "bg-teal-600" },
                { label: "Values Alignment", pct: 86, color: "bg-slate-800" },
              ].map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{bar.label}</span>
                    <span className="tabular-nums font-semibold text-slate-900">
                      {bar.pct}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${bar.pct}%` }}
                      transition={{ duration: 0.7, delay: 0.25, ease: EASE_OUT }}
                      className={`h-full rounded-full ${bar.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-xl bg-surface-muted px-3.5 py-2.5 text-xs text-slate-700">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" strokeWidth={1.75} />
              <span>Includes 30-min starter experiment &amp; 3 backup paths</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stage-Aware Entry Strip */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-surface-border pb-3">
          <h2 className="font-display text-2xl font-semibold text-[#16181d]">
            Choose your current stage
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Adapts questions, options &amp; roadmaps
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {STAGES.map((stage, idx) => (
            <motion.div
              key={stage.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.12 + idx * 0.06, ease: EASE_OUT }}
            >
              <Link
                href={stage.href}
                className="group flex h-full flex-col justify-between rounded-2xl border border-transparent bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                    {stage.tag}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#16181d] group-hover:text-brand-700">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {stage.desc}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-slate-800 group-hover:text-brand-700">
                  Enter stage{" "}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Editorial Research Pillars (Clean, Border-Separated Grid) */}
      <section className="rounded-2xl border border-surface-border bg-white p-6 sm:p-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {RESEARCH_PILLARS.map((pillar) => (
            <div key={pillar.label} className="space-y-1.5">
              <h3 className="text-sm font-semibold text-[#16181d]">{pillar.label}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{pillar.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
