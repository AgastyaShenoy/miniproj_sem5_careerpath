"use client";

import Link from "next/link";
import {
  Check,
  GitBranch,
  Save,
  Trash2,
  Trophy,
} from "lucide-react";
import type { CASVECompareItem, SavedOption } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { STAGE_LABELS } from "./exploreApi";

interface CasveMatrixTableProps {
  items: CASVECompareItem[];
  savedByOptionId: Record<number, SavedOption>;
  draftNotes: Record<number, string>;
  draftRanks: Record<number, number>;
  savingOptionId: number | null;
  recentlySavedId: number | null;
  onChangeNote: (optionId: number, value: string) => void;
  onChangeRank: (optionId: number, rank: number) => void;
  onSaveItem: (optionId: number) => void;
  onRemoveItem: (optionId: number) => void;
}

function getDifficultyTone(level: string): "amber" | "indigo" | "emerald" | "slate" {
  const lower = level.toLowerCase();
  if (lower.includes("high")) return "amber";
  if (lower.includes("accessible")) return "emerald";
  if (lower.includes("moderate")) return "indigo";
  return "slate";
}

function getCostTone(barrier: string): "emerald" | "indigo" | "amber" | "slate" {
  const lower = barrier.toLowerCase();
  if (lower.startsWith("low")) return "emerald";
  if (lower.startsWith("moderate")) return "indigo";
  if (lower.startsWith("higher")) return "amber";
  return "slate";
}

export function CasveMatrixTable({
  items,
  savedByOptionId,
  draftNotes,
  draftRanks,
  savingOptionId,
  recentlySavedId,
  onChangeNote,
  onChangeRank,
  onSaveItem,
  onRemoveItem,
}: CasveMatrixTableProps) {
  const topFitScore = items.reduce(
    (max, item) => (item.fit_score > max ? item.fit_score : max),
    0
  );

  function isDirty(item: CASVECompareItem): boolean {
    const saved = savedByOptionId[item.option.id];
    const currentNote = draftNotes[item.option.id] ?? item.notes ?? "";
    const savedNote = saved?.notes ?? item.notes ?? "";
    const currentRank = draftRanks[item.option.id] ?? saved?.priority_rank ?? 1;
    const savedRank = saved?.priority_rank ?? 1;
    return currentNote !== savedNote || currentRank !== savedRank;
  }

  return (
    <div className="space-y-4">
      {/* Desktop Side-by-Side Matrix Table */}
      <Card className="hidden overflow-hidden p-0 md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="w-48 p-4 align-top text-xs font-semibold uppercase tracking-wide text-slate-500">
                  CASVE Criterion
                </th>
                {items.map((item) => {
                  const isTopFit = item.fit_score === topFitScore && topFitScore > 0;
                  return (
                    <th
                      key={item.option.id}
                      className="min-w-[240px] border-l border-slate-200 p-4 align-top"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge tone="indigo">
                              {STAGE_LABELS[item.option.stage]}
                            </Badge>
                            {isTopFit && (
                              <Badge tone="emerald">
                                <Trophy className="mr-1 h-3 w-3" />
                                Top Fit
                              </Badge>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.option.id)}
                            disabled={savingOptionId === item.option.id}
                            title="Remove from compare"
                            aria-label={`Remove ${item.option.title}`}
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="text-base font-bold text-slate-900">
                          {item.option.title}
                        </div>
                        <div className="text-xs font-normal text-slate-500">
                          {item.option.category}
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 bg-white">
              {/* Fit Score */}
              <tr>
                <td className="bg-slate-50/50 p-4 align-top font-semibold text-slate-700">
                  <div>Fit Score</div>
                  <div className="mt-0.5 text-xs font-normal text-slate-500">
                    SCCT alignment with your interests, confidence &amp; values
                  </div>
                </td>
                {items.map((item) => (
                  <td
                    key={item.option.id}
                    className="border-l border-slate-200 p-4 align-top"
                  >
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-bold text-brand-600">
                        {item.fit_score}%
                      </span>
                      <span className="text-xs text-slate-500">Match</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-600 transition-all"
                        style={{ width: `${Math.min(100, Math.max(0, item.fit_score))}%` }}
                      />
                    </div>
                  </td>
                ))}
              </tr>

              {/* Difficulty */}
              <tr>
                <td className="bg-slate-50/50 p-4 align-top font-semibold text-slate-700">
                  <div>Difficulty</div>
                  <div className="mt-0.5 text-xs font-normal text-slate-500">
                    Prep rigor &amp; current skill readiness
                  </div>
                </td>
                {items.map((item) => (
                  <td
                    key={item.option.id}
                    className="border-l border-slate-200 p-4 align-top"
                  >
                    <Badge tone={getDifficultyTone(item.difficulty_level)}>
                      {item.difficulty_level}
                    </Badge>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {item.option.required_skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Cost Barrier */}
              <tr>
                <td className="bg-slate-50/50 p-4 align-top font-semibold text-slate-700">
                  <div>Cost Barrier</div>
                  <div className="mt-0.5 text-xs font-normal text-slate-500">
                    Financial &amp; weekly time commitment
                  </div>
                </td>
                {items.map((item) => (
                  <td
                    key={item.option.id}
                    className="border-l border-slate-200 p-4 align-top"
                  >
                    <Badge tone={getCostTone(item.cost_barrier)}>
                      {item.cost_barrier}
                    </Badge>
                    <p className="mt-2 text-xs text-slate-600">
                      {item.option.world_of_work.salary_or_outcome_band}
                    </p>
                  </td>
                ))}
              </tr>

              {/* Backup Flexibility */}
              <tr>
                <td className="bg-slate-50/50 p-4 align-top font-semibold text-slate-700">
                  <div>Backup Flexibility</div>
                  <div className="mt-0.5 text-xs font-normal text-slate-500">
                    Pivot optionality if plans change
                  </div>
                </td>
                {items.map((item) => (
                  <td
                    key={item.option.id}
                    className="border-l border-slate-200 p-4 align-top space-y-2"
                  >
                    <div className="text-xs font-semibold text-slate-800">
                      {item.backup_flexibility}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.option.backup_paths.map((path) => (
                        <Badge key={path} tone="emerald">
                          {path}
                        </Badge>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Reality Check & Entrance Path */}
              <tr>
                <td className="bg-slate-50/50 p-4 align-top font-semibold text-slate-700">
                  <div>Reality Check &amp; Path</div>
                  <div className="mt-0.5 text-xs font-normal text-slate-500">
                    Day-to-day trade-offs &amp; entry route
                  </div>
                </td>
                {items.map((item) => (
                  <td
                    key={item.option.id}
                    className="border-l border-slate-200 p-4 align-top space-y-2 text-xs text-slate-700"
                  >
                    <p className="rounded-lg border border-amber-200 bg-amber-50/70 p-2 text-amber-950">
                      {item.option.world_of_work.reality_check}
                    </p>
                    <div className="text-[11px] text-slate-500">
                      <strong>Path:</strong>{" "}
                      {item.option.world_of_work.entrance_or_degree_path.join(" → ")}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Priority & Editable Personal Notes */}
              <tr>
                <td className="bg-slate-50/50 p-4 align-top font-semibold text-slate-700">
                  <div>Personal Notes</div>
                  <div className="mt-0.5 text-xs font-normal text-slate-500">
                    Your CASVE reflections, pros/cons, and priority rank
                  </div>
                </td>
                {items.map((item) => {
                  const optId = item.option.id;
                  const noteValue = draftNotes[optId] ?? item.notes ?? "";
                  const rankValue =
                    draftRanks[optId] ?? savedByOptionId[optId]?.priority_rank ?? 1;
                  const dirty = isDirty(item);
                  const saving = savingOptionId === optId;
                  const justSaved = recentlySavedId === optId;

                  return (
                    <td
                      key={optId}
                      className="border-l border-slate-200 p-4 align-top space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`rank-${optId}`}
                          className="text-xs font-medium text-slate-600"
                        >
                          Priority Rank
                        </label>
                        <select
                          id={`rank-${optId}`}
                          value={rankValue}
                          onChange={(e) => onChangeRank(optId, Number(e.target.value))}
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
                            <option key={r} value={r}>
                              #{r}
                            </option>
                          ))}
                        </select>
                      </div>

                      <textarea
                        rows={3}
                        value={noteValue}
                        onChange={(e) => onChangeNote(optId, e.target.value)}
                        placeholder="Add personal pros, cons, micro-experiment reflection, or questions..."
                        aria-label={`Personal notes for ${item.option.title}`}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[11px]">
                          {justSaved && !dirty ? (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                              <Check className="h-3.5 w-3.5" />
                              Saved
                            </span>
                          ) : dirty ? (
                            <span className="font-medium text-amber-700">
                              Unsaved changes
                            </span>
                          ) : (
                            <span className="text-slate-400">Up to date</span>
                          )}
                        </div>

                        <Button
                          type="button"
                          variant={dirty ? "primary" : "secondary"}
                          disabled={saving || !dirty}
                          onClick={() => onSaveItem(optId)}
                          className="px-3 py-1.5 text-xs"
                        >
                          <Save className="h-3.5 w-3.5" />
                          {saving ? "Saving..." : "Save Notes"}
                        </Button>
                      </div>

                      <div className="border-t border-slate-100 pt-2">
                        <Link
                          href="/roadmap"
                          className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                        >
                          <GitBranch className="h-3.5 w-3.5" />
                          View Skill Roadmap →
                        </Link>
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile Card Fallback */}
      <div className="space-y-4 md:hidden">
        {items.map((item) => {
          const optId = item.option.id;
          const isTopFit = item.fit_score === topFitScore && topFitScore > 0;
          const noteValue = draftNotes[optId] ?? item.notes ?? "";
          const rankValue =
            draftRanks[optId] ?? savedByOptionId[optId]?.priority_rank ?? 1;
          const dirty = isDirty(item);
          const saving = savingOptionId === optId;
          const justSaved = recentlySavedId === optId;

          return (
            <Card key={optId} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone="indigo">{STAGE_LABELS[item.option.stage]}</Badge>
                    <Badge tone="slate">{item.option.category}</Badge>
                    {isTopFit && <Badge tone="emerald">Top Fit</Badge>}
                  </div>
                  <h2 className="text-base font-bold text-slate-900">
                    {item.option.title}
                  </h2>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-brand-600">
                    {item.fit_score}%
                  </div>
                  <div className="text-[11px] text-slate-500">Fit Score</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <div className="text-slate-500">Difficulty</div>
                  <div className="mt-1 font-semibold text-slate-900">
                    {item.difficulty_level}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <div className="text-slate-500">Cost Barrier</div>
                  <div className="mt-1 font-semibold text-slate-900">
                    {item.cost_barrier}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-700">
                  Backup Flexibility: {item.backup_flexibility}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {item.option.backup_paths.map((path) => (
                    <Badge key={path} tone="emerald">
                      {path}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={`mobile-rank-${optId}`}
                    className="text-xs font-medium text-slate-700"
                  >
                    Priority Rank
                  </label>
                  <select
                    id={`mobile-rank-${optId}`}
                    value={rankValue}
                    onChange={(e) => onChangeRank(optId, Number(e.target.value))}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
                      <option key={r} value={r}>
                        #{r}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={3}
                  value={noteValue}
                  onChange={(e) => onChangeNote(optId, e.target.value)}
                  placeholder="Add personal CASVE notes..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs"
                />

                <div className="flex items-center justify-between gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => onRemoveItem(optId)}
                    disabled={saving}
                    className="px-2 py-1 text-xs text-slate-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>

                  <Button
                    type="button"
                    variant={dirty ? "primary" : "secondary"}
                    disabled={saving || !dirty}
                    onClick={() => onSaveItem(optId)}
                    className="px-3 py-1.5 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : justSaved && !dirty ? "Saved" : "Save Notes"}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
