"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookmarkCheck,
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  Clock,
  FlaskConical,
  Sparkles,
} from "lucide-react";
import type { CareerOption, MicroExperiment } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface MicroExperimentCardProps {
  option: CareerOption;
  experiment: MicroExperiment;
  isSaved: boolean;
  isSaving: boolean;
  onSaveToCompare: (option: CareerOption, reflectionNote?: string) => void;
}

export function MicroExperimentCard({
  option,
  experiment,
  isSaved,
  isSaving,
  onSaveToCompare,
}: MicroExperimentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [reflectionNote, setReflectionNote] = useState("");
  const [markedTried, setMarkedTried] = useState(false);

  return (
    <Card className="border-indigo-100 bg-indigo-50/40 p-4 shadow-none space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex flex-1 items-center justify-between gap-2 text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
              <FlaskConical className="h-4 w-4" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                  {experiment.duration_minutes}-min Micro-Experiment
                </span>
                <Badge tone="indigo">
                  <Clock className="mr-1 h-3 w-3" />
                  {experiment.duration_minutes} min
                </Badge>
                {markedTried && <Badge tone="emerald">Tried</Badge>}
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {experiment.title}
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand-700 hover:bg-white/80">
            {expanded ? (
              <>
                Hide <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Try It <ChevronDown className="h-4 w-4" />
              </>
            )}
          </span>
        </button>
      </div>

      {expanded && (
        <div className="space-y-3 border-t border-indigo-100 pt-3 text-sm">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Starter Task Instructions
            </div>
            <p className="mt-1 text-sm text-slate-700">{experiment.instructions}</p>
          </div>

          <div className="rounded-lg border border-indigo-100 bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-800">
              <Sparkles className="h-3.5 w-3.5" />
              Self-Reflection Prompt
            </div>
            <p className="mt-1 text-xs text-slate-700">
              {experiment.reflection_question}
            </p>
            <textarea
              rows={2}
              value={reflectionNote}
              onChange={(e) => setReflectionNote(e.target.value)}
              placeholder="Optional: jot down how this 30-min experiment felt (saved as your compare note)..."
              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setMarkedTried((prev) => !prev)}
            >
              {markedTried ? "Marked as Tried" : "Mark Experiment Tried"}
            </Button>

            <div className="flex flex-wrap items-center gap-2">
              {isSaved && (
                <Link
                  href="/compare"
                  className="text-xs font-medium text-brand-700 hover:underline"
                >
                  Open CASVE Matrix →
                </Link>
              )}
              <Button
                type="button"
                variant={isSaved ? "secondary" : "primary"}
                disabled={isSaving}
                onClick={() =>
                  onSaveToCompare(option, reflectionNote.trim() || undefined)
                }
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4 text-emerald-600" />
                    {isSaving ? "Saving..." : "Saved to Compare"}
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-4 w-4" />
                    {isSaving ? "Saving..." : "Save to Compare"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
