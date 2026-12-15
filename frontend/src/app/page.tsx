"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function StageArtwork({ kind }: { kind: "signals" | "matrix" | "dag" }) {
  if (kind === "signals") {
    return (
      <svg
        viewBox="0 0 320 160"
        className="h-full w-full"
        aria-hidden="true"
      >
        <circle
          cx="160"
          cy="82"
          r="54"
          className="fill-none stroke-black/15 dark:stroke-white/15"
          strokeDasharray="4 4"
        />
        <circle
          cx="160"
          cy="82"
          r="32"
          className="fill-none stroke-brand-600/50 dark:stroke-orange-400/50"
        />
        <path
          d="M78 110 L160 82 L242 52 M122 36 L160 82 L208 124"
          className="fill-none stroke-black/25 dark:stroke-sky-300/35"
          strokeWidth="1.25"
        />
        <circle cx="160" cy="82" r="7" className="fill-brand-600 dark:fill-orange-400" />
        <circle cx="78" cy="110" r="4" className="fill-teal-700 dark:fill-teal-300" />
        <circle cx="242" cy="52" r="4" className="fill-slate-800 dark:fill-sky-300" />
        <circle cx="122" cy="36" r="3.5" className="fill-brand-500 dark:fill-orange-300" />
        <circle cx="208" cy="124" r="3.5" className="fill-slate-700 dark:fill-zinc-300" />
      </svg>
    );
  }

  if (kind === "matrix") {
    return (
      <svg
        viewBox="0 0 320 160"
        className="h-full w-full"
        aria-hidden="true"
      >
        <ellipse
          cx="160"
          cy="82"
          rx="74"
          ry="42"
          transform="rotate(-14 160 82)"
          className="fill-none stroke-teal-700/45 dark:stroke-teal-300/45"
          strokeWidth="1.25"
        />
        <ellipse
          cx="160"
          cy="82"
          rx="74"
          ry="42"
          transform="rotate(24 160 82)"
          className="fill-none stroke-brand-600/55 dark:stroke-orange-400/55"
          strokeWidth="1.25"
        />
        <rect
          x="138"
          y="60"
          width="44"
          height="44"
          rx="6"
          className="fill-white/70 stroke-black/25 dark:fill-white/5 dark:stroke-white/25"
        />
        <circle cx="160" cy="82" r="5" className="fill-teal-700 dark:fill-teal-300" />
        <circle cx="96" cy="96" r="3.5" className="fill-brand-600 dark:fill-orange-400" />
        <circle cx="224" cy="68" r="3.5" className="fill-slate-800 dark:fill-zinc-200" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 160"
      className="h-full w-full"
      aria-hidden="true"
    >
      <path
        d="M64 82 C98 82, 102 48, 136 48 M64 82 C98 82, 102 114, 136 114 M176 48 C206 48, 212 82, 242 82 M176 114 C206 114, 212 82, 242 82"
        className="fill-none stroke-black/30 dark:stroke-sky-300/40"
        strokeWidth="1.5"
      />
      <rect
        x="42"
        y="70"
        width="34"
        height="24"
        rx="4"
        className="fill-white/80 stroke-black/25 dark:fill-white/10 dark:stroke-white/25"
      />
      <rect
        x="136"
        y="36"
        width="40"
        height="24"
        rx="4"
        className="fill-brand-600/15 stroke-brand-600 dark:fill-orange-400/20 dark:stroke-orange-400"
      />
      <rect
        x="136"
        y="102"
        width="40"
        height="24"
        rx="4"
        className="fill-teal-600/15 stroke-teal-700 dark:fill-teal-400/20 dark:stroke-teal-300"
      />
      <rect
        x="240"
        y="70"
        width="38"
        height="24"
        rx="4"
        className="fill-brand-600 stroke-brand-600 dark:fill-brand-500 dark:stroke-orange-300"
      />
    </svg>
  );
}

const STAGES: {
  index: string;
  tag: string;
  title: string;
  desc: string;
  href: string;
  kind: "signals" | "matrix" | "dag";
  plateClass: string;
}[] = [
  {
    index: "01",
    tag: "CLASS 10 · STREAM",
    title: "Stream Selection Without Bias",
    desc: "Compare Science, Commerce, Humanities, and Vocational tracks by interest, confidence, and life values—never board marks alone.",
    href: "/dashboard?stage=class_10",
    kind: "signals",
    plateClass:
      "bg-[#eaeae4] dark:bg-gradient-to-br dark:from-[#d9531e]/25 dark:via-[#161922] dark:to-[#0b0c0d]",
  },
  {
    index: "02",
    tag: "CLASS 11–12 · ENTRANCES",
    title: "World-of-Work & Backup Paths",
    desc: "Inspect real day-in-the-life realities, entrance paths, 30-min micro-experiments, and side-by-side trade-offs.",
    href: "/explore",
    kind: "matrix",
    plateClass:
      "bg-[#e6ebe8] dark:bg-gradient-to-br dark:from-[#0d9488]/25 dark:via-[#131a1f] dark:to-[#0b0c0d]",
  },
  {
    index: "03",
    tag: "COLLEGE · SKILL DAG",
    title: "Skill Gaps & Adaptive Roadmap",
    desc: "Spot missing competencies for target tech roles and track milestones with confidence check-ins.",
    href: "/roadmap",
    kind: "dag",
    plateClass:
      "bg-[#e8e9ed] dark:bg-gradient-to-br dark:from-[#3b82f6]/20 dark:via-[#d9531e]/15 dark:to-[#0b0c0d]",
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
          className="mt-5 max-w-[540px] font-mono text-xs leading-relaxed text-slate-700 dark:text-zinc-400 sm:text-sm"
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
            className="inline-flex items-center justify-center rounded-md border border-black/25 bg-white px-6 py-2.5 font-mono text-xs font-medium text-[#16181d] transition-all duration-150 hover:bg-[#16181d] hover:text-white active:scale-[0.98] dark:border-white/25 dark:bg-surface-darkMuted dark:text-zinc-100 dark:hover:bg-white/10"
          >
            Take 5-Min Assessment
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-mono text-[11px] text-slate-600 dark:text-zinc-500"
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
              className="group flex h-full flex-col overflow-hidden rounded-lg border border-black/15 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-black/30 hover:shadow-card-hover dark:border-white/15 dark:bg-surface-darkCard dark:shadow-card-dark dark:hover:border-white/30"
            >
              {/* Daylight & Dark-Native Blueprint Visual Header */}
              <div
                className={`relative h-48 w-full overflow-hidden border-b border-black/15 p-4 dark:border-white/10 ${stage.plateClass}`}
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-30 dark:opacity-25"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(120,120,120,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,120,120,0.18) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#16181d] dark:text-white/85">
                    {stage.index}
                  </span>
                  <span className="font-mono text-[10px] tracking-wider text-slate-600 dark:text-white/60">
                    {stage.tag}
                  </span>
                </div>
                <div className="relative z-10 -mt-2 h-36 w-full transition-transform duration-300 group-hover:scale-[1.03]">
                  <StageArtwork kind={stage.kind} />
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

                <div className="mt-5 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-800 group-hover:text-brand-600 dark:text-zinc-300 dark:group-hover:text-orange-400">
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
