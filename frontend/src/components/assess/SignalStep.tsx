"use client";

import type { AssessmentQuestion } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  DIMENSION_META,
  LIKERT_SCALE,
  resolveQuestionDimension,
} from "./stageConfig";

interface SignalStepProps {
  signalTitle: string;
  signalDescription: string;
  tone: "indigo" | "emerald" | "amber";
  questions: AssessmentQuestion[];
  answers: Record<string, number>;
  showValidationErrors: boolean;
  onAnswer: (questionId: string, rating: number) => void;
}

export function SignalStep({
  signalTitle,
  signalDescription,
  tone,
  questions,
  answers,
  showValidationErrors,
  onAnswer,
}: SignalStepProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Badge tone={tone}>{signalTitle}</Badge>
        <p className="text-sm text-slate-600">{signalDescription}</p>
      </div>

      {questions.map((question, idx) => {
        const selected = answers[question.id];
        const missing = showValidationErrors && !selected;
        const dimension = resolveQuestionDimension(question) ?? question.dimension;
        const dimLabel = DIMENSION_META[dimension]?.label ?? dimension;

        return (
          <Card
            key={question.id}
            className={`space-y-3 ${
              missing ? "border-amber-400 bg-amber-50/40" : ""
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">
                    Q{idx + 1}
                  </span>
                  <Badge tone="slate">{dimLabel}</Badge>
                </div>
                <p className="text-sm font-medium text-slate-900">
                  {question.prompt}
                </p>
                {question.helper_text && (
                  <p className="text-xs text-slate-500">{question.helper_text}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {LIKERT_SCALE.map((option) => {
                const isSelected = selected === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onAnswer(question.id, option.value)}
                    className={`flex flex-col items-center justify-center rounded-lg border px-2 py-2.5 text-center transition-colors ${
                      isSelected
                        ? "border-brand-600 bg-brand-50 text-brand-700 shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-sm font-bold">{option.short}</span>
                    <span className="mt-0.5 hidden text-[11px] leading-tight sm:block">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between text-[11px] text-slate-400 sm:hidden">
              <span>1 = Strongly Disagree</span>
              <span>5 = Strongly Agree</span>
            </div>

            {missing && (
              <p className="text-xs font-medium text-amber-800">
                Please select a rating from 1 to 5 before continuing.
              </p>
            )}
          </Card>
        );
      })}
    </div>
  );
}
