"use client";

import { useEffect, useState } from "react";
import { Sparkles, Sliders, AlertTriangle, MessageCircle } from "lucide-react";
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

export default function DashboardPage() {
  const [stage, setStage] = useState<EducationStage>("class_10");
  const [weights, setWeights] = useState<XAIWeights>({
    interest_weight: 0.45,
    efficacy_weight: 0.3,
    values_weight: 0.25,
  });
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Guided Reflection Advisor state
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [question, setQuestion] = useState("");
  const [advisorReply, setAdvisorReply] = useState<AdvisorReflectionResponse | null>(null);
  const [reflecting, setReflecting] = useState(false);

  async function loadRecommendations(
    targetStage: EducationStage,
    w: XAIWeights
  ) {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getRecommendations({ stage: targetStage, weights: w });
      setItems(res.recommendations);
      if (res.recommendations.length > 0 && !selectedSlug) {
        setSelectedSlug(res.recommendations[0].option.slug);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load recommendations");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRecommendations(stage, weights);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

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
      setError(err instanceof Error ? err.message : "Advisor request failed");
    } finally {
      setReflecting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Explainable Career & Stream Advisor
          </h1>
          <p className="text-sm text-slate-600">
            Adjust the SCCT priority sliders to test &ldquo;What-If&rdquo; trade-offs in real time.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="stage-select" className="text-xs font-medium text-slate-600">
            Stage:
          </label>
          <select
            id="stage-select"
            value={stage}
            onChange={(e) => {
              setSelectedSlug("");
              setStage(e.target.value as EducationStage);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm"
          >
            <option value="class_10">Class 10</option>
            <option value="class_11_12">Class 11–12</option>
            <option value="college">College / UG</option>
            <option value="graduate">Graduate</option>
          </select>
        </div>
      </div>

      {/* Interactive XAI What-If Sliders */}
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <Sliders className="h-4 w-4 text-brand-600" />
            <span>What-If Priority Weights</span>
          </div>
          <Button
            variant="secondary"
            onClick={() => void loadRecommendations(stage, weights)}
          >
            Recalculate Rankings
          </Button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Interest Fit</span>
              <span>{Math.round(weights.interest_weight * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={weights.interest_weight}
              onChange={(e) =>
                setWeights({ ...weights, interest_weight: Number(e.target.value) })
              }
              className="mt-1 w-full accent-brand-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Confidence (Self-Efficacy)</span>
              <span>{Math.round(weights.efficacy_weight * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={weights.efficacy_weight}
              onChange={(e) =>
                setWeights({ ...weights, efficacy_weight: Number(e.target.value) })
              }
              className="mt-1 w-full accent-brand-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Values Alignment</span>
              <span>{Math.round(weights.values_weight * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={weights.values_weight}
              onChange={(e) =>
                setWeights({ ...weights, values_weight: Number(e.target.value) })
              }
              className="mt-1 w-full accent-brand-600"
            />
          </div>
        </div>
      </Card>

      {error && (
        <Card className="border-amber-200 bg-amber-50 text-sm text-amber-900">
          {error} — make sure the FastAPI backend is running on port 8000.
        </Card>
      )}

      {/* Ranked XAI Recommendations */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {loading ? (
            <Card>Loading explainable recommendations...</Card>
          ) : (
            items.map((item) => (
              <Card key={item.option.id} className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge tone="indigo">{item.option.category}</Badge>
                    <h2 className="mt-1.5 text-lg font-semibold text-slate-900">
                      {item.option.title}
                    </h2>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-brand-600">
                      {item.overall_score}%
                    </div>
                    <div className="text-xs text-slate-500">Overall Fit</div>
                  </div>
                </div>

                <p className="text-sm text-slate-600">{item.explanation_summary}</p>

                {item.confidence_gap_flag && (
                  <div className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      High interest, lower confidence right now — try the 30-min micro-experiment before ruling it out.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">
                      {item.xai_breakdown.interest_match}%
                    </div>
                    <div className="text-slate-500">Interest</div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">
                      {item.xai_breakdown.efficacy_readiness}%
                    </div>
                    <div className="text-slate-500">Confidence</div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">
                      {item.xai_breakdown.values_alignment}%
                    </div>
                    <div className="text-slate-500">Values</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {item.xai_breakdown.top_positive_drivers.map((driver) => (
                    <Badge key={driver} tone="emerald">
                      {driver}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span>
                    <strong>30-min Try-It:</strong> {item.option.micro_experiment.title}
                  </span>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedSlug(item.option.slug)}
                  >
                    Ask Advisor
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Guided Socratic Reflection Advisor */}
        <div>
          <Card className="sticky top-20 space-y-4">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <MessageCircle className="h-4 w-4 text-brand-600" />
              <span>Guided Reflection Advisor</span>
            </div>
            <p className="text-xs text-slate-600">
              Unsure about a path? Ask a question and get Socratic reflection prompts grounded in SCCT.
            </p>

            <form onSubmit={handleReflect} className="space-y-3">
              <select
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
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
                placeholder="e.g., I like Science but I'm worried about JEE pressure..."
                className="w-full rounded-lg border border-slate-200 p-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />

              <Button type="submit" disabled={reflecting} className="w-full">
                <Sparkles className="h-4 w-4" />
                {reflecting ? "Thinking..." : "Reflect with Advisor"}
              </Button>
            </form>

            {advisorReply && (
              <div className="space-y-2 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-slate-800">
                <p>{advisorReply.advisor_reply}</p>
                <div className="font-semibold text-indigo-900">Questions to ask yourself:</div>
                <ul className="list-disc space-y-1 pl-4">
                  {advisorReply.guiding_questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
                <div className="rounded bg-white p-2 font-medium text-indigo-800">
                  Next Micro-Step: {advisorReply.suggested_micro_step}
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
