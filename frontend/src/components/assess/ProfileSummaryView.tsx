"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  Compass,
  MessageSquareQuote,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { StudentProfile } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  BUDGET_TIER_OPTIONS,
  DIMENSION_META,
  EFFICACY_DIMENSIONS,
  INTEREST_DIMENSIONS,
  VALUES_DIMENSIONS,
  getStageLabel,
} from "./stageConfig";

interface ProfileSummaryViewProps {
  profile: StudentProfile;
  isDemo: boolean;
}

function ScoreBarList({
  title,
  tone,
  keys,
  scores,
  barColorClass,
}: {
  title: string;
  tone: "indigo" | "emerald" | "amber";
  keys: readonly string[];
  scores: Record<string, number>;
  barColorClass: string;
}) {
  const extraKeys = Object.keys(scores).filter((k) => !keys.includes(k));
  const orderedKeys = [...keys, ...extraKeys];

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <Badge tone={tone}>{title}</Badge>
        <span className="text-xs text-slate-500">0–100%</span>
      </div>
      <div className="space-y-3">
        {orderedKeys.map((dim) => {
          const val = scores[dim] ?? 0;
          const pct = Math.round(Math.max(0, Math.min(1, val)) * 100);
          const meta = DIMENSION_META[dim];
          return (
            <div key={dim} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">
                  {meta?.label ?? dim}
                </span>
                <span className="font-semibold text-slate-900">{pct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${barColorClass}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {meta?.description && (
                <p className="text-[11px] text-slate-500">{meta.description}</p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function ProfileSummaryView({
  profile,
  isDemo,
}: ProfileSummaryViewProps) {
  const stageLabel = getStageLabel(profile.education_stage);
  const budgetLabel =
    BUDGET_TIER_OPTIONS.find((b) => b.value === profile.constraints.budget_tier)
      ?.label ?? profile.constraints.budget_tier;

  const confidenceGaps = INTEREST_DIMENSIONS.filter((dim) => {
    const interest = profile.interest_scores[dim] ?? 0;
    const efficacy = profile.efficacy_scores[dim] ?? 0;
    return interest >= 0.65 && interest - efficacy >= 0.2;
  }).map((dim) => ({
    dimension: dim,
    label: DIMENSION_META[dim]?.label ?? dim,
    interestPct: Math.round((profile.interest_scores[dim] ?? 0) * 100),
    efficacyPct: Math.round((profile.efficacy_scores[dim] ?? 0) * 100),
  }));

  const formattedUpdated = profile.updated_at
    ? new Date(profile.updated_at).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;

  return (
    <div className="space-y-6">
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="indigo">{stageLabel}</Badge>
            <Badge tone={isDemo ? "amber" : "emerald"}>
              {isDemo ? "Guest Demo Preview (Not Saved)" : "Saved Personal Profile"}
            </Badge>
          </div>
          {formattedUpdated && !isDemo ? (
            <span className="text-xs text-slate-500">
              Last updated: {formattedUpdated}
            </span>
          ) : (
            <span className="text-xs text-slate-500">
              Not yet saved to an account
            </span>
          )}
        </div>

        <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3.5 text-sm text-slate-800">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          <p>{profile.profile_summary}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 pt-1">
          <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
            <Clock className="h-4 w-4 text-brand-600" />
            <div>
              <div className="text-xs text-slate-500">Weekly Study Time</div>
              <div className="text-sm font-semibold text-slate-900">
                {profile.constraints.weekly_hours} hrs / week
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
            <Wallet className="h-4 w-4 text-brand-600" />
            <div>
              <div className="text-xs text-slate-500">Budget Tier</div>
              <div className="text-sm font-semibold text-slate-900">
                {budgetLabel}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
            <Compass className="h-4 w-4 text-brand-600" />
            <div>
              <div className="text-xs text-slate-500">Pace &amp; Location</div>
              <div className="text-sm font-semibold text-slate-900 capitalize">
                {profile.constraints.preferred_pace} ·{" "}
                {profile.constraints.location_preference || "Any"}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {confidenceGaps.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/70 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
            <span>Interest vs. Confidence Gaps to Explore Gently</span>
          </div>
          <p className="text-xs text-amber-900/90">
            In SCCT, strong curiosity paired with lower current confidence does not mean a path is wrong—it highlights where a short, low-stakes 30-minute micro-experiment can help you build firsthand clarity.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {confidenceGaps.map((gap) => (
              <Badge key={gap.dimension} tone="amber">
                {gap.label}: {gap.interestPct}% interest vs. {gap.efficacyPct}% confidence
              </Badge>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <ScoreBarList
          title="Signal 1: Interest"
          tone="indigo"
          keys={INTEREST_DIMENSIONS}
          scores={profile.interest_scores}
          barColorClass="bg-brand-600"
        />
        <ScoreBarList
          title="Signal 2: Confidence (Efficacy)"
          tone="emerald"
          keys={EFFICACY_DIMENSIONS}
          scores={profile.efficacy_scores}
          barColorClass="bg-emerald-600"
        />
        <ScoreBarList
          title="Signal 3: Core Values"
          tone="amber"
          keys={VALUES_DIMENSIONS}
          scores={profile.values_scores}
          barColorClass="bg-amber-500"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <MessageSquareQuote className="h-4 w-4 text-brand-600" />
            <span>Saved Reflections</span>
          </div>

          {profile.reflections.length === 0 ? (
            <p className="text-xs text-slate-500">
              {isDemo
                ? "Guest demo profiles do not include personal reflections. Sign in and complete the assessment to save yours."
                : "No reflection notes saved yet. Complete or retake the assessment to add your reflections."}
            </p>
          ) : (
            <div className="space-y-3">
              {profile.reflections.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1"
                >
                  <div className="text-xs font-medium text-slate-700">
                    {item.prompt}
                  </div>
                  <p className="text-sm text-slate-900">
                    {item.answer.trim() ? item.answer : "No response provided."}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-3">
          <div className="text-sm font-semibold text-slate-900">
            Current Skills &amp; Next Steps
          </div>
          {profile.skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.map((skill) => (
                <Badge key={skill} tone="slate">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              No baseline skills listed yet—you can add them anytime during the assessment.
            </p>
          )}

          <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-3">
            <Link
              href="/assess"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {isDemo ? "Take Assessment" : "Retake / Update Assessment"}
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              View XAI Advisor
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
