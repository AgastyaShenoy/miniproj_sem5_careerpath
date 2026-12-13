"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import type { EducationStage, StudentConstraints } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getReflectionDefinitions } from "./reflections";
import {
  BUDGET_TIER_OPTIONS,
  PACE_OPTIONS,
  STAGE_SKILLS_META,
} from "./stageConfig";

interface ConstraintsReflectionsStepProps {
  stage: EducationStage;
  reflectionAnswers: Record<string, string>;
  constraints: StudentConstraints;
  skills: string[];
  showValidationErrors: boolean;
  onReflectionChange: (id: string, answer: string) => void;
  onConstraintsChange: (next: StudentConstraints) => void;
  onSkillsChange: (next: string[]) => void;
}

export function ConstraintsReflectionsStep({
  stage,
  reflectionAnswers,
  constraints,
  skills,
  showValidationErrors,
  onReflectionChange,
  onConstraintsChange,
  onSkillsChange,
}: ConstraintsReflectionsStepProps) {
  const [skillInput, setSkillInput] = useState("");
  const [hoursText, setHoursText] = useState(() =>
    constraints.weekly_hours >= 1 && constraints.weekly_hours <= 60
      ? String(constraints.weekly_hours)
      : ""
  );
  const prompts = getReflectionDefinitions(stage);
  const skillsMeta = STAGE_SKILLS_META[stage];

  useEffect(() => {
    if (constraints.weekly_hours >= 1 && constraints.weekly_hours <= 60) {
      setHoursText(String(constraints.weekly_hours));
    }
  }, [constraints.weekly_hours]);

  const weeklyHoursInvalid =
    !Number.isInteger(constraints.weekly_hours) ||
    constraints.weekly_hours < 1 ||
    constraints.weekly_hours > 60;

  function addSkill() {
    const cleaned = skillInput.trim();
    if (!cleaned) return;
    if (!skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      onSkillsChange([...skills, cleaned]);
    }
    setSkillInput("");
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-1">
          <Badge tone="indigo">Short Reflections (2 Prompts)</Badge>
          <p className="text-sm text-slate-600">
            Briefly share what energizes you and what questions or trade-offs are on your mind.
          </p>
        </div>

        {prompts.map((item, idx) => {
          const val = reflectionAnswers[item.id] ?? "";
          const missing = showValidationErrors && val.trim().length < 3;
          return (
            <Card
              key={item.id}
              className={`space-y-2 ${
                missing ? "border-amber-400 bg-amber-50/40" : ""
              }`}
            >
              <label
                htmlFor={item.id}
                className="block text-sm font-medium text-slate-900"
              >
                {idx + 1}. {item.prompt}
              </label>
              <textarea
                id={item.id}
                rows={3}
                value={val}
                onChange={(e) => onReflectionChange(item.id, e.target.value)}
                placeholder={item.placeholder}
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
              {missing && (
                <p className="text-xs font-medium text-amber-800">
                  Please write a short response (at least a few words) to continue.
                </p>
              )}
            </Card>
          );
        })}
      </div>

      <Card className="space-y-5">
        <div className="space-y-1">
          <Badge tone="emerald">Practical Study Constraints</Badge>
          <p className="text-sm text-slate-600">
            Tell us your realistic weekly capacity and resource budget so recommendations stay grounded.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="weekly-hours-input"
              className="text-sm font-medium text-slate-900"
            >
              Weekly Study / Exploration Hours
            </label>
            <span className="text-sm font-semibold text-brand-700">
              {weeklyHoursInvalid
                ? "Enter 1–60 hrs/week"
                : `${constraints.weekly_hours} hrs/week`}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={60}
              step={1}
              value={
                Math.min(60, Math.max(1, Number(constraints.weekly_hours) || 8))
              }
              onChange={(e) => {
                setHoursText(e.target.value);
                onConstraintsChange({
                  ...constraints,
                  weekly_hours: Number(e.target.value),
                });
              }}
              className="w-full accent-brand-600"
            />
            <input
              id="weekly-hours-input"
              type="number"
              min={1}
              max={60}
              step={1}
              value={hoursText}
              onChange={(e) => {
                const raw = e.target.value;
                setHoursText(raw);
                const trimmed = raw.trim();
                if (trimmed === "") {
                  onConstraintsChange({
                    ...constraints,
                    weekly_hours: 0,
                  });
                  return;
                }
                const parsed = Number(trimmed);
                onConstraintsChange({
                  ...constraints,
                  weekly_hours: Number.isNaN(parsed) ? 0 : parsed,
                });
              }}
              placeholder="1–60"
              className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-center"
            />
          </div>
          <p className="text-xs text-slate-500">
            Enter a realistic number between 1 and 60 hours per week.
          </p>
          {showValidationErrors && weeklyHoursInvalid && (
            <p className="text-xs font-medium text-amber-800">
              Weekly hours must be an integer between 1 and 60.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-slate-900">
            Learning &amp; Prep Budget Tier
          </span>
          <div className="grid gap-3 sm:grid-cols-3">
            {BUDGET_TIER_OPTIONS.map((option) => {
              const selected = constraints.budget_tier === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onConstraintsChange({
                      ...constraints,
                      budget_tier: option.value,
                    })
                  }
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    selected
                      ? "border-brand-600 bg-brand-50 text-brand-900"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="text-sm font-semibold">{option.label}</div>
                  <p className="mt-1 text-xs text-slate-600">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-900">
              Preferred Pace
            </span>
            <div className="grid grid-cols-2 gap-2">
              {PACE_OPTIONS.map((opt) => {
                const selected = constraints.preferred_pace === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      onConstraintsChange({
                        ...constraints,
                        preferred_pace: opt.value,
                      })
                    }
                    className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      selected
                        ? "border-brand-600 bg-brand-50 text-brand-800 font-medium"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="font-semibold">{opt.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {opt.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="location-pref"
              className="block text-sm font-medium text-slate-900"
            >
              Location Preference (Optional)
            </label>
            <input
              id="location-pref"
              type="text"
              value={constraints.location_preference}
              onChange={(e) =>
                onConstraintsChange({
                  ...constraints,
                  location_preference: e.target.value,
                })
              }
              placeholder="Any, Bengaluru, Remote..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-4">
          <label
            htmlFor="skills-input"
            className="block text-sm font-medium text-slate-900"
          >
            {skillsMeta.label}
          </label>
          <p className="text-xs text-slate-500">{skillsMeta.helper}</p>
          <div className="flex gap-2">
            <input
              id="skills-input"
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder={skillsMeta.placeholder}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
            <Button type="button" variant="secondary" onClick={addSkill}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>

          {skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                >
                  {skill}
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() =>
                      onSkillsChange(skills.filter((s) => s !== skill))
                    }
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
