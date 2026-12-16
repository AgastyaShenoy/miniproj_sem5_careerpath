"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { DagNode } from "./types";

interface Props {
  node: DagNode | null;
  allNodes: DagNode[];
  isSubmitting: boolean;
  isAuthenticated: boolean;
  onCheckIn: (milestoneId: string, completed: boolean, confidence: number) => void;
}

const LEVELS = ["Lost", "Shaky", "Okay", "Solid", "Mastered"];

const openExternal = (url: string) => window.open(url, "_blank", "noopener,noreferrer");

export function MilestoneDetailPanel({ node, ...rest }: Props) {
  if (!node) {
    return (
      <Card className="flex flex-col gap-4 p-5">
        <p className="text-sm opacity-70">Select a milestone on the roadmap to see its details.</p>
      </Card>
    );
  }
  // The key resets any unsaved preview when the selection changes.
  return <Details key={node.id} node={node} {...rest} />;
}

export default MilestoneDetailPanel;

function Details({
  node,
  allNodes,
  isSubmitting,
  isAuthenticated,
  onCheckIn,
}: Props & { node: DagNode }) {
  const [preview, setPreview] = useState<{ completed?: boolean; confidence?: number }>({});

  const completed = isAuthenticated ? node.completed : preview.completed ?? node.completed;
  const saved = node.confidence ?? node.confidence_rating;
  const confidence = isAuthenticated ? saved : preview.confidence ?? saved;

  const checkIn = (nextCompleted: boolean, nextConfidence: number) => {
    if (isAuthenticated) onCheckIn(node.id, nextCompleted, nextConfidence);
    else setPreview({ completed: nextCompleted, confidence: nextConfidence });
  };

  const prerequisites = node.parent_ids.map((id) => allNodes.find((n) => n.id === id)?.title ?? id);
  const remediation = node.needs_remediation ? node.remediation : null;

  return (
    <div className="flex flex-col gap-4">
      {remediation && (
        <Card className="flex flex-col gap-3 border-2 border-rose-400 bg-amber-50 p-5 text-slate-900 dark:border-rose-500/60 dark:bg-amber-950/40 dark:text-amber-100">
          <h3 className="text-lg font-semibold">{remediation.title}</h3>
          <div className="flex flex-wrap gap-2">
            <Badge tone="amber">{remediation.type}</Badge>
            <Badge tone="amber">{remediation.estimated_minutes} min</Badge>
          </div>
          <p className="text-sm">{remediation.reason}</p>
          <div>
            <h4 className="text-sm font-medium">Practice steps</h4>
            <p className="mt-1 whitespace-pre-line text-sm">{remediation.practice_prompt}</p>
          </div>
          <Button type="button" onClick={() => openExternal(remediation.url)}>
            Open bridge resource
          </Button>
        </Card>
      )}

      <Card className="flex flex-col gap-4 p-5">
        <div>
          <h2 className="text-xl font-semibold">{node.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <Badge tone="indigo">{node.tier}</Badge>
            <span>{node.estimated_hours} h estimated</span>
          </div>
        </div>
        <p className="text-sm leading-relaxed">{node.description}</p>

        <section>
          <h3 className="text-sm font-medium">Prerequisites</h3>
          <p className="text-sm opacity-80">
            {prerequisites.length ? prerequisites.join(", ") : "None. You can start here."}
          </p>
        </section>

        <section>
          <h3 className="text-sm font-medium">Start with</h3>
          <a
            href={node.primary_resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-brand-600 underline dark:text-orange-400"
          >
            {node.primary_resource.title}
          </a>
          <span className="text-sm opacity-70"> ({node.primary_resource.type})</span>
        </section>

        {node.resources.length > 0 && (
          <section>
            <h3 className="text-sm font-medium">More resources</h3>
            <ul className="list-disc pl-5 text-sm">
              {node.resources.map((r, i) => (
                <li key={`${i}-${r}`} className="break-words">
                  {/^https?:\/\//.test(r) ? (
                    <a href={r} target="_blank" rel="noopener noreferrer" className="underline">
                      {r}
                    </a>
                  ) : (
                    r
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <fieldset disabled={isSubmitting} className="flex flex-col gap-2 disabled:opacity-60">
          <legend className="mb-2 text-sm font-medium">How confident are you?</legend>
          <div className="grid grid-cols-5 gap-1">
            {LEVELS.map((label, i) => (
              <Button
                key={label}
                type="button"
                aria-pressed={confidence === i + 1}
                onClick={() => checkIn(completed, i + 1)}
                className={`!h-auto flex-col !px-1 !py-2 text-xs ${
                  confidence === i + 1
                    ? "border-brand-600 bg-brand-600 text-white hover:bg-brand-500"
                    : "border border-black/20 bg-transparent text-slate-800 hover:bg-surface-muted dark:border-white/20 dark:text-zinc-200 dark:hover:bg-white/10"
                }`}
              >
                <span className="text-base font-semibold">{i + 1}</span>
                {label}
              </Button>
            ))}
          </div>
          <Button
            type="button"
            aria-pressed={completed}
            disabled={isSubmitting || confidence === null}
            onClick={() => confidence !== null && checkIn(!completed, confidence)}
          >
            {isSubmitting ? "Saving…" : completed ? "Mark as not completed" : "Mark as completed"}
          </Button>
          {confidence === null && (
            <p className="text-xs opacity-70">Rate your confidence first, then mark it completed.</p>
          )}
        </fieldset>

        {!isAuthenticated && (
          <p role="status" className="rounded-md border border-black/10 bg-surface-muted p-3 text-sm text-slate-800 dark:border-white/10 dark:bg-surface-darkMuted dark:text-zinc-200">
            You can try the check-in, but this is only a preview. Sign in to save your progress.
          </p>
        )}
      </Card>
    </div>
  );
}