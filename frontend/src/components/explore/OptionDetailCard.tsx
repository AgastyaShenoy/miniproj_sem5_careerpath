"use client";

import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  Briefcase,
  GitBranch,
  GraduationCap,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import type { CareerOption } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MicroExperimentCard } from "./MicroExperimentCard";
import { STAGE_LABELS } from "./exploreApi";

interface OptionDetailCardProps {
  option: CareerOption;
  isSaved: boolean;
  isSaving: boolean;
  onSaveToCompare: (option: CareerOption, reflectionNote?: string) => void;
  onRemoveSaved?: (option: CareerOption) => void;
}

export function OptionDetailCard({
  option,
  isSaved,
  isSaving,
  onSaveToCompare,
  onRemoveSaved,
}: OptionDetailCardProps) {
  const eligibilityEntries = Object.entries(option.eligibility || {});

  return (
    <Card className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="indigo">{STAGE_LABELS[option.stage]}</Badge>
            <Badge tone="slate">{option.category}</Badge>
            {isSaved && <Badge tone="emerald">Shortlisted in Compare</Badge>}
          </div>
          <h2 className="text-lg font-bold text-slate-900">{option.title}</h2>
          <p className="text-sm text-slate-600">{option.summary}</p>
        </div>

        <div className="flex items-center gap-2">
          {isSaved && onRemoveSaved ? (
            <Button
              type="button"
              variant="secondary"
              disabled={isSaving}
              onClick={() => onRemoveSaved(option)}
            >
              <BookmarkCheck className="h-4 w-4 text-emerald-600" />
              Saved
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              disabled={isSaving}
              onClick={() => onSaveToCompare(option)}
            >
              <BookmarkPlus className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save to Compare"}
            </Button>
          )}
        </div>
      </div>

      {/* Day-in-the-Life & Market Reality */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
            <Briefcase className="h-3.5 w-3.5 text-brand-600" />
            Day in the Life
          </div>
          <p className="text-sm text-slate-700">{option.world_of_work.day_in_life}</p>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-900">
            <AlertCircle className="h-3.5 w-3.5 text-amber-700" />
            Reality Check
          </div>
          <p className="text-sm text-amber-950">{option.world_of_work.reality_check}</p>
        </div>
      </div>

      {/* Market Demand & Outcomes */}
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3.5 sm:grid-cols-2">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
            Market Demand
          </div>
          <p className="text-xs text-slate-700">{option.world_of_work.market_demand}</p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
            Outcome / Salary Band
          </div>
          <p className="text-xs text-slate-700">
            {option.world_of_work.salary_or_outcome_band}
          </p>
        </div>
      </div>

      {/* Entrance / Degree Paths & Backup Paths */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <GraduationCap className="h-3.5 w-3.5 text-brand-600" />
            Entrance &amp; Degree Paths
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {option.world_of_work.entrance_or_degree_path.map((step, idx) => (
              <div key={step} className="flex items-center gap-1.5">
                <Badge tone="indigo">
                  {idx + 1}. {step}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <GitBranch className="h-3.5 w-3.5 text-emerald-600" />
            Backup &amp; Pivot Paths
          </div>
          <div className="flex flex-wrap gap-1.5">
            {option.backup_paths.map((path) => (
              <Badge key={path} tone="emerald">
                {path}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Required Skills & Eligibility */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500">Core Skills:</span>
          {option.required_skills.map((skill) => (
            <Badge key={skill} tone="slate">
              {skill}
            </Badge>
          ))}
        </div>

        {eligibilityEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {eligibilityEntries.map(([key, val]) => (
              <span
                key={key}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px]"
              >
                <strong className="capitalize">{key.replaceAll("_", " ")}:</strong>{" "}
                {val}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Expandable 30-min Micro-Experiment Card */}
      <MicroExperimentCard
        option={option}
        experiment={option.micro_experiment}
        isSaved={isSaved}
        isSaving={isSaving}
        onSaveToCompare={onSaveToCompare}
      />
    </Card>
  );
}
