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
    <div className="space-y-8 pb-12">
      {/* Header & Stage Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-orange-400">
            Transparent Recommendations
          </span>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#16181d] dark:text-[#f5f4ec]">
            Career &amp; Stream Advisor
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-stone-300">
            Move the sliders below to see how your priorities change the rankings in real time.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Education stage"
          className="inline-flex rounded-xl border border-surface-border bg-white p-1 shadow-sm dark:border-surface-darkBorder dark:bg-surface-darkCard"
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
                className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "text-brand-700 dark:text-orange-200"
                    : "text-slate-600 hover:text-slate-900 dark:text-stone-400 dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dashboard-stage-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded-lg bg-brand-50 ring-1 ring-brand-100 dark:bg-brand-900/40 dark:ring-brand-700/40"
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
          <div className="flex items-center gap-2 text-sm font-semibold text-[#16181d] dark:text-[#f5f4ec]">
            <Sliders className="h-4 w-4 text-brand-600 dark:text-orange-400" strokeWidth={1.75} />
            <span>Adjust what matters most to you</span>
            {recomputing && (
              <span className="text-xs font-normal text-brand-600 dark:text-orange-400">
                Updating rankings…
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
            Reset to balanced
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
              hint: "Current comfort with the subjects",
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
                    <div className="text-xs font-semibold text-slate-800 dark:text-stone-200">
                      {slider.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-stone-400">
                      {slider.hint}
                    </div>
                  </div>
                  <span className="tabular-nums text-sm font-bold text-brand-700 dark:text-orange-300">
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
        <Card className="flex flex-wrap items-center justify-between gap-3 border-amber-200 bg-amber-50 text-sm text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-200">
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
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {loading ? (
            <Card className="p-8 text-center text-sm text-slate-600 dark:text-stone-300" role="status">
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
                  <Card className="space-y-4 hover:shadow-card-hover">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-nums text-xs font-bold text-slate-400 dark:text-stone-500">
                            #{idx + 1}
                          </span>
                          <Badge tone={idx === 0 ? "emerald" : "indigo"}>
                            {item.option.category}
                          </Badge>
                        </div>
                        <h2 className="font-display text-xl font-semibold text-[#16181d] dark:text-[#f5f4ec]">
                          {item.option.title}
                        </h2>
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="tabular-nums font-display text-3xl font-semibold text-brand-600 dark:text-orange-400">
                          {item.overall_score}%
                        </div>
                        <div className="text-[11px] font-medium text-slate-500 dark:text-stone-400">
                          Overall Fit
                        </div>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-600 dark:text-stone-300">
                      {item.explanation_summary}
                    </p>

                    {item.confidence_gap_flag && (
                      <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-800/40 dark:bg-amber-950/40 dark:text-amber-200">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
                        <span>
                          <strong>Great interest, lower confidence right now:</strong> Don&apos;t
                          rule this out yet—try the 30-min starter task below first.
                        </span>
                      </div>
                    )}

                    {/* XAI Factor Bars */}
                    <div className="grid gap-3 rounded-xl bg-surface-muted p-4 dark:bg-surface-darkMuted sm:grid-cols-3">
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
                          bar: "bg-slate-800 dark:bg-stone-300",
                        },
                      ].map((metric) => (
                        <div key={metric.label} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-600 dark:text-stone-300">
                              {metric.label}
                            </span>
                            <span className="tabular-nums font-semibold text-slate-900 dark:text-[#f5f4ec]">
                              {metric.val}%
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white dark:bg-surface-darkCanvas">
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

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-border pt-3 dark:border-surface-darkBorder">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSlug(isExpanded ? null : item.option.slug)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-brand-700 dark:text-stone-300 dark:hover:text-orange-300"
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
                          className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-stone-400 dark:hover:text-white"
                        >
                          See Skill Roadmap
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
                          className="space-y-2 rounded-xl border border-surface-border bg-surface-canvas p-4 text-xs text-slate-700 dark:border-surface-darkBorder dark:bg-surface-darkMuted dark:text-stone-300"
                        >
                          <p>
                            <strong>
                              Starter Task ({item.option.micro_experiment.duration_minutes} min):
                            </strong>{" "}
                            {item.option.micro_experiment.instructions}
                          </p>
                          <p className="text-slate-600 dark:text-stone-400">
                            <strong>Ask yourself after:</strong>{" "}
                            {item.option.micro_experiment.reflection_question}
                          </p>
                          {item.option.backup_paths.length > 0 && (
                            <p className="text-slate-600 dark:text-stone-400">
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
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-orange-300">
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[#16181d] dark:text-[#f5f4ec]">
                  Talk Through Your Doubts
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-stone-400">
                  Guided questions to help you decide clearly
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuestion(q)}
                  className="rounded-lg border border-surface-border bg-surface-canvas px-2.5 py-1 text-left text-[11px] text-slate-700 transition-colors hover:border-brand-500 hover:bg-brand-50 dark:border-surface-darkBorder dark:bg-surface-darkMuted dark:text-stone-300 dark:hover:border-orange-400"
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
                className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-xs text-slate-800 focus:border-brand-500 focus:outline-none dark:border-surface-darkBorder dark:bg-surface-darkMuted dark:text-[#f5f4ec]"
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
                className="w-full rounded-xl border border-surface-border bg-surface-canvas p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-surface-darkBorder dark:bg-surface-darkMuted dark:text-[#f5f4ec] dark:placeholder:text-stone-500"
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
                  className="space-y-2.5 rounded-xl border border-teal-100 bg-teal-50/70 p-4 text-xs text-slate-800 dark:border-teal-800/40 dark:bg-teal-800/20 dark:text-stone-200"
                >
                  <p className="leading-relaxed">{advisorReply.advisor_reply}</p>
                  <div className="font-semibold text-teal-800 dark:text-teal-300">
                    Questions to ask yourself:
                  </div>
                  <ul className="list-disc space-y-1 pl-4 text-slate-700 dark:text-stone-300">
                    {advisorReply.guiding_questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                  <div className="rounded-lg bg-white p-2.5 font-medium text-teal-800 shadow-sm dark:bg-surface-darkCard dark:text-teal-200">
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
