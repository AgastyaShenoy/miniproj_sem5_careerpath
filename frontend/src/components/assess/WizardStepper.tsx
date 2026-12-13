"use client";

import { Check } from "lucide-react";

export interface WizardStepMeta {
  id: number;
  label: string;
  shortLabel: string;
}

interface WizardStepperProps {
  steps: WizardStepMeta[];
  currentStep: number;
  onSelectStep?: (step: number) => void;
}

export function WizardStepper({
  steps,
  currentStep,
  onSelectStep,
}: WizardStepperProps) {
  const progressPct = Math.round(((currentStep + 1) / steps.length) * 100);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-medium text-slate-600">
        <span>
          Step {currentStep + 1} of {steps.length}:{" "}
          <strong className="text-slate-900">{steps[currentStep]?.label}</strong>
        </span>
        <span>{progressPct}%</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isCurrent = idx === currentStep;
          const canJump = onSelectStep && idx < currentStep;

          return (
            <button
              key={step.id}
              type="button"
              disabled={!canJump}
              onClick={() => canJump && onSelectStep(idx)}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                isCurrent
                  ? "border-brand-600 bg-brand-50 text-brand-700 font-semibold"
                  : isCompleted
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-50"
                    : "border-slate-200 bg-white text-slate-500"
              } ${canJump ? "cursor-pointer" : "cursor-default"}`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                  isCurrent
                    ? "bg-brand-600 text-white"
                    : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-500"
                }`}
              >
                {isCompleted ? <Check className="h-3 w-3" /> : idx + 1}
              </span>
              <span className="truncate">{step.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
