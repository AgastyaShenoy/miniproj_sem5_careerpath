"use client";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { DagRoadmapResponse } from "./types";

interface Props {
  roadmap: DagRoadmapResponse;
  selectedRole: string;
  onSelectRole: (slug: string) => void;
}

type BadgeTone = "indigo" | "emerald" | "amber" | "slate";

function SkillList({
  label,
  skills,
  tone,
  empty,
}: {
  label: string;
  skills: string[];
  tone: BadgeTone;
  empty: string;
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">
        {label} ({skills.length})
      </h3>
      {skills.length === 0 ? (
        <p className="text-sm opacity-70">{empty}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <li key={skill}>
              <Badge tone={tone}>{skill}</Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SkillGapHeader({ roadmap, selectedRole, onSelectRole }: Props) {
  const score = Math.round(Math.min(100, Math.max(0, roadmap.readiness_score)));

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Target role
          <select
            value={selectedRole}
            onChange={(e) => onSelectRole(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 sm:w-80 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {roadmap.available_roles.map((role) => (
              <option key={role.slug} value={role.slug}>
                {role.title} ({role.category}, {role.stage})
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm">
          <span className="text-3xl font-semibold tabular-nums">{score}%</span> ready for{" "}
          {roadmap.target_role_title}
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="Readiness score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        className="h-2 overflow-hidden rounded-full bg-amber-200 dark:bg-amber-900"
      >
        <div className="h-full bg-emerald-600" style={{ width: `${score}%` }} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SkillList
          label="Matched skills"
          skills={roadmap.matched_skills}
          tone="emerald"
          empty="No matched skills yet."
        />
        <SkillList
          label="Skill gaps"
          skills={roadmap.missing_skills}
          tone="amber"
          empty="No gaps left for this role."
        />
      </div>
    </Card>
  );
}

export default SkillGapHeader;