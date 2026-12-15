"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronDown,
  FlaskConical,
  MessageCircle,
  RotateCcw,
  Sliders,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { api } from "@/lib/api";
import type {
  AdvisorReflectionResponse,
  EducationStage,
  RecommendationItem,
  XAIWeights,
} from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const DEFAULT_WEIGHTS: XAIWeights = {
  interest_weight: 0.45,
  efficacy_weight: 0.3,
  values_weight: 0.25,
};

const STAGES: { id: EducationStage; label: string }[] = [
  { id: "class_10", label: "Class 10" },
  { id: "class_11_12", label: "Class 11–12" },
  { id: "college", label: "College / UG" },
  { id: "graduate", label: "Graduate" },
];

const QUICK_QUESTIONS = [
  "Am I picking this for marks or real interest?",
  "What if I feel weak at math right now?",
  "What backup paths exist if I change my mind?",
];

export default function DashboardPage() {
  const [stage, setStage] = useState<EducationStage>("class_10");
  const [weights, setWeights] = useState<XAIWeights>(DEFAULT_WEIGHTS);
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [recomputing, setRecomputing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [question, setQuestion] = useState("");
  const [advisorReply, setAdvisorReply] = useState<AdvisorReflectionResponse | null>(null);
  const [reflecting, setReflecting] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function fetchRecommendations(
    targetStage: EducationStage,
    w: XAIWeights,
    isInitial = false
  ) {
    if (isInitial) setLoading(true);
    else setRecomputing(true);
    setError(null);
    try {
      const res = await api.getRecommendations({ stage: targetStage, weights: w });
      setItems(res.recommendations);
      if (res.recommendations.length > 0) {
        setSelectedSlug((prev) =>
          res.recommendations.some((r) => r.option.slug === prev)
            ? prev
            : res.recommendations[0].option.slug
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load recommendations.");
    } finally {
      setLoading(false);
      setRecomputing(false);
    }
  }

  useEffect(() => {
    void fetchRecommendations(stage, weights, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  function handleWeightChange(key: keyof XAIWeights, value: number) {
    const next = { ...weights, [key]: value };
    setWeights(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      void fetchRecommendations(stage, next, false);
    }, 160);
  }

  async function handleReflect(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlug || !question.trim()) return;
    setReflecting(true);
    try {
      const res = await api.reflectWithAdvisor({
        option_slug: selectedSlug,
        student_question: question.trim(),
      });
      setAdvisorReply(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Advisor could not respond right now.");
    } finally {
      setReflecting(false);
    }
  }

  const totalW =
    weights.interest_weight + weights.efficacy_weight + weights.values_weight || 1;

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Stage Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-brand-600 dark:text-orange-400">
            {"// TRANSPARENT XAI ENGINE"}
          </span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#16181d] dark:text-zinc-100">
            Career &amp; Stream Advisor
          </h1>
          <p className="mt-1 font-mono text-xs text-slate-600 dark:text-zinc-400">
            Move the sliders below to see how your priorities change the rankings in real time.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Education stage"
          className="inline-flex rounded-md border border-black/15 bg-white p-1 dark:border-white/15 dark:bg-surface-darkCard"
        >
          {STAGES.map((s) => {
            const active = stage === s.id;
            return (
              <button
                key={s.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setStage(s.id)}
                className={`relative rounded px-3 py-1.5 font-mono text-xs transition-colors ${
                  active
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dashboard-stage-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded bg-brand-600"
                  />
                )}
                <span className="relative z-10">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live What-If Priority Sliders */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#16181d] dark:text-zinc-100">
            <Sliders className="h-4 w-4 text-brand-600 dark:text-orange-400" strokeWidth={1.75} />
            <span>Adjust what matters most to you</span>
            {recomputing && (
              <span className="font-mono text-xs font-normal text-brand-600 dark:text-orange-400">
                Updating…
              </span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setWeights(DEFAULT_WEIGHTS);
              void fetchRecommendations(stage, DEFAULT_WEIGHTS, false);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          {[
            {
              key: "interest_weight" as const,
              label: "What You Enjoy (Interest)",
              hint: "Curiosity and daily topics",
              value: weights.interest_weight,
            },
            {
              key: "efficacy_weight" as const,
              label: "How Ready You Feel (Confidence)",
              hint: "Comfort with the subjects",
              value: weights.efficacy_weight,
            },
            {
              key: "values_weight" as const,
              label: "Life Goals (Values)",
              hint: "Stability, pay, and freedom",
              value: weights.values_weight,
            },
          ].map((slider) => {
            const normalizedPct = Math.round((slider.value / totalW) * 100);
            return (
              <div key={slider.key} className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                      {slider.label}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 dark:text-zinc-500">
                      {slider.hint}
                    </div>
                  </div>
                  <span className="tabular-nums font-mono text-sm font-bold text-brand-600 dark:text-orange-400">
                    {normalizedPct}%
                  </span>
                </div>
                <input
                  type="range"
                  aria-label={slider.label}
                  min={0}
                  max={1}
                  step={0.05}
                  value={slider.value}
                  onChange={(e) =>
                    handleWeightChange(slider.key, Number(e.target.value))
                  }
                  className="cp-slider w-full"
                />
              </div>
            );
          })}
        </div>
      </Card>

      {error && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-amber-500/40 bg-amber-50 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <span>
            {error} Check that the backend API is running on port 8000, then retry.
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void fetchRecommendations(stage, weights, true)}
          >
            Retry
          </Button>
        </Card>
      )}

      {/* Ranked Recommendations + Guided Reflection */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {loading ? (
            <Card className="p-8 text-center font-mono text-xs text-slate-600 dark:text-zinc-400" role="status">
              Calculating your personalized rankings…
            </Card>
          ) : (
            items.map((item, idx) => {
              const isExpanded = expandedSlug === item.option.slug;
              return (
                <motion.div
                  key={item.option.id}
                  layout
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                >
                  <Card className="space-y-4 hover:border-black/25 dark:hover:border-white/25">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-nums font-mono text-xs font-bold text-slate-400 dark:text-zinc-500">
                            0{idx + 1}
                          </span>
                          <Badge tone={idx === 0 ? "emerald" : "indigo"}>
                            {item.option.category}
                          </Badge>
                        </div>
                        <h2 className="text-lg font-semibold tracking-tight text-[#16181d] dark:text-zinc-100">
                          {item.option.title}
                        </h2>
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="tabular-nums font-mono text-2xl font-bold text-brand-600 dark:text-orange-400">
                          {item.overall_score}%
                        </div>
                        <div className="font-mono text-[10px] uppercase text-slate-500 dark:text-zinc-500">
                          Overall Fit
                        </div>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                      {item.explanation_summary}
                    </p>

                    {item.confidence_gap_flag && (
                      <div className="flex items-center gap-2.5 rounded-md border border-amber-500/30 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <span>
                          <strong>Great interest, lower confidence right now:</strong> Don&apos;t
                          rule this out yet—try the 30-min starter task below first.
                        </span>
                      </div>
                    )}

                    {/* XAI Factor Bars */}
                    <div className="grid gap-3 rounded-md border border-black/5 bg-surface-muted p-3.5 dark:border-white/5 dark:bg-surface-darkMuted sm:grid-cols-3">
                      {[
                        {
                          label: "Interest",
                          val: item.xai_breakdown.interest_match,
                          bar: "bg-brand-600",
                        },
                        {
                          label: "Confidence",
                          val: item.xai_breakdown.efficacy_readiness,
                          bar: "bg-teal-600",
                        },
                        {
                          label: "Values",
                          val: item.xai_breakdown.values_alignment,
                          bar: "bg-slate-700 dark:bg-zinc-300",
                        },
                      ].map((metric) => (
                        <div key={metric.label} className="space-y-1">
                          <div className="flex justify-between font-mono text-[11px]">
                            <span className="text-slate-600 dark:text-zinc-400">
                              {metric.label}
                            </span>
                            <span className="tabular-nums font-semibold text-slate-900 dark:text-zinc-100">
                              {metric.val}%
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white dark:bg-black/40">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${metric.bar}`}
                              style={{ width: `${metric.val}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {item.xai_breakdown.top_positive_drivers.map((driver) => (
                        <Badge key={driver} tone="emerald">
                          {driver}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSlug(isExpanded ? null : item.option.slug)
                        }
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-slate-700 hover:text-brand-600 dark:text-zinc-300 dark:hover:text-orange-400"
                      >
                        <FlaskConical className="h-3.5 w-3.5 text-brand-600 dark:text-orange-400" />
                        Try for 30 mins: {item.option.micro_experiment.title}
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <div className="flex items-center gap-2">
                        <Link
                          href="/roadmap"
                          className="font-mono text-xs text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
                        >
                          Skill Roadmap
                        </Link>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedSlug(item.option.slug)}
                        >
                          Ask Advisor
                        </Button>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                          className="space-y-2 rounded-md border border-black/10 bg-surface-canvas p-4 text-xs text-slate-700 dark:border-white/10 dark:bg-surface-darkMuted dark:text-zinc-300"
                        >
                          <p>
                            <strong>
                              Starter Task ({item.option.micro_experiment.duration_minutes} min):
                            </strong>{" "}
                            {item.option.micro_experiment.instructions}
                          </p>
                          <p className="text-slate-600 dark:text-zinc-400">
                            <strong>Ask yourself after:</strong>{" "}
                            {item.option.micro_experiment.reflection_question}
                          </p>
                          {item.option.backup_paths.length > 0 && (
                            <p className="text-slate-600 dark:text-zinc-400">
                              <strong>Backup / Pivot Paths:</strong>{" "}
                              {item.option.backup_paths.join(" · ")}
                            </p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Guided Reflection Advisor */}
        <div className="lg:col-span-4">
          <Card className="sticky top-20 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-600/15 text-brand-600 dark:text-orange-400">
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[#16181d] dark:text-zinc-100">
                  Talk Through Your Doubts
                </h2>
                <p className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                  Guided questions to decide clearly
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuestion(q)}
                  className="rounded border border-black/10 bg-surface-canvas px-2.5 py-1 text-left text-[11px] text-slate-700 transition-colors hover:border-brand-500 dark:border-white/10 dark:bg-surface-darkMuted dark:text-zinc-300 dark:hover:border-orange-400"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleReflect} className="space-y-3">
              <select
                aria-label="Option to reflect on"
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="w-full rounded-md border border-black/15 bg-white px-3 py-2 text-xs text-slate-800 focus:border-brand-500 focus:outline-none dark:border-white/15 dark:bg-surface-darkMuted dark:text-zinc-100"
              >
                {items.map((i) => (
                  <option key={i.option.slug} value={i.option.slug}>
                    {i.option.title}
                  </option>
                ))}
              </select>

              <textarea
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Write a worry or trade-off you're weighing..."
                className="w-full rounded-md border border-black/15 bg-surface-canvas p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none dark:border-white/15 dark:bg-surface-darkMuted dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />

              <Button type="submit" disabled={reflecting} className="w-full">
                <Sparkles className="h-4 w-4" />
                {reflecting ? "Thinking…" : "Get Guided Reflection"}
              </Button>
            </form>

            <AnimatePresence>
              {advisorReply && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-2.5 rounded-md border border-teal-500/30 bg-teal-50/70 p-4 text-xs text-slate-800 dark:bg-teal-950/30 dark:text-zinc-200"
                >
                  <p className="leading-relaxed">{advisorReply.advisor_reply}</p>
                  <div className="font-semibold text-teal-800 dark:text-teal-300">
                    Questions to ask yourself:
                  </div>
                  <ul className="list-disc space-y-1 pl-4 text-slate-700 dark:text-zinc-300">
                    {advisorReply.guiding_questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                  <div className="rounded bg-white p-2.5 font-medium text-teal-800 dark:bg-black/30 dark:text-teal-200">
                    Next Step: {advisorReply.suggested_micro_step}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </div>
      </div>
    </div>
  );
}
