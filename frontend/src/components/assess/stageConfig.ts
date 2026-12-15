import type { AssessmentQuestion, EducationStage } from "@/lib/types";

export const EDUCATION_STAGES: Array<{
  value: EducationStage;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    value: "class_10",
    label: "Class 10",
    shortLabel: "Class 10",
    description:
      "Choosing between Science (PCM/PCB), Commerce, Humanities, or Vocational/Polytechnic streams.",
  },
  {
    value: "class_11_12",
    label: "Class 11–12",
    shortLabel: "Class 11–12",
    description:
      "Aligning higher secondary subjects with college degrees, entrance exams, and Plan B paths.",
  },
  {
    value: "college",
    label: "College / UG",
    shortLabel: "College",
    description:
      "Selecting domain tracks, internships, projects, and skill roadmaps for early-career roles.",
  },
  {
    value: "graduate",
    label: "Graduate",
    shortLabel: "Graduate",
    description:
      "Evaluating career pivots, postgraduate study, or specialized leadership and technical roles.",
  },
];

export const STAGE_SKILLS_META: Record<
  EducationStage,
  { label: string; placeholder: string; helper: string }
> = {
  class_10: {
    label: "Subjects, Hobbies & Activities (Optional)",
    placeholder: "e.g., Algebra, Sketching, Robotics Club, Debate...",
    helper:
      "Add school subjects, hobbies, or activities you enjoy—used to personalize your Skill Roadmap.",
  },
  class_11_12: {
    label: "Subjects, Projects & Areas of Exposure (Optional)",
    placeholder: "e.g., Calculus, Accountancy, Science Fair Project, Basic HTML...",
    helper:
      "Add Class 11–12 subjects, projects, or areas you have explored so far.",
  },
  college: {
    label: "Technical Skills, Coursework & Projects (Optional)",
    placeholder: "e.g., Python, SQL, React, Data Structures, Hackathon App...",
    helper:
      "Used by the Skill Roadmap to highlight what you already know.",
  },
  graduate: {
    label: "Professional Skills, Experience & Projects (Optional)",
    placeholder: "e.g., System Design, Product Analytics, FastAPI, Research...",
    helper:
      "Used by the Skill Roadmap to compare your current experience with target roles.",
  },
};

export const INTEREST_DIMENSIONS = [
  "analytical",
  "creative",
  "social",
  "practical",
] as const;

export const EFFICACY_DIMENSIONS = [
  "analytical",
  "creative",
  "social",
  "practical",
] as const;

export const VALUES_DIMENSIONS = [
  "stability",
  "income",
  "autonomy",
  "impact",
] as const;

export type InterestDimension = (typeof INTEREST_DIMENSIONS)[number];
export type EfficacyDimension = (typeof EFFICACY_DIMENSIONS)[number];
export type ValuesDimension = (typeof VALUES_DIMENSIONS)[number];

export const DIMENSION_META: Record<
  string,
  { label: string; description: string }
> = {
  analytical: {
    label: "Analytical",
    description: "Logic, data analysis, structured problem-solving, and systems",
  },
  creative: {
    label: "Creative",
    description: "Design, storytelling, ideation, and original synthesis",
  },
  social: {
    label: "Social",
    description: "Collaboration, empathy, mentoring, communication, and leadership",
  },
  practical: {
    label: "Practical",
    description: "Hands-on building, tooling, prototyping, and applied execution",
  },
  stability: {
    label: "Stability",
    description: "Predictable growth, safety nets, and low-volatility career paths",
  },
  income: {
    label: "Income & ROI",
    description: "Earning potential, compensation growth, and financial independence",
  },
  autonomy: {
    label: "Autonomy",
    description: "Freedom to choose direction, flexible work, and self-direction",
  },
  impact: {
    label: "Societal Impact",
    description: "Meaningful contribution to people, science, or communities",
  },
};

export const LIKERT_SCALE = [
  { value: 1, label: "Strongly Disagree", short: "1" },
  { value: 2, label: "Disagree", short: "2" },
  { value: 3, label: "Neutral", short: "3" },
  { value: 4, label: "Agree", short: "4" },
  { value: 5, label: "Strongly Agree", short: "5" },
] as const;

export const BUDGET_TIER_OPTIONS: Array<{
  value: "free_only" | "low" | "flexible";
  label: string;
  description: string;
}> = [
  {
    value: "free_only",
    label: "Free Only",
    description: "Prefer zero-cost open courses, scholarships, and public resources.",
  },
  {
    value: "low",
    label: "Low Budget",
    description: "Open to modest exam fees, books, or affordable certifications.",
  },
  {
    value: "flexible",
    label: "Flexible",
    description: "Able to consider paid coaching, bootcamps, or degree programs.",
  },
];

export const PACE_OPTIONS: Array<{
  value: "steady" | "intensive";
  label: string;
  description: string;
}> = [
  {
    value: "steady",
    label: "Steady",
    description: "Consistent weekly exploration alongside regular classes or work.",
  },
  {
    value: "intensive",
    label: "Intensive",
    description: "Focused sprint preparation for upcoming exams or role transitions.",
  },
];

/**
 * Deterministic fallback map when resolving dimensions from stable question IDs.
 */
const KNOWN_DIMENSIONS = new Set<string>([
  ...INTEREST_DIMENSIONS,
  ...VALUES_DIMENSIONS,
]);

export function resolveQuestionDimension(question: AssessmentQuestion): string | null {
  const explicit = question.dimension?.trim().toLowerCase();
  if (explicit && KNOWN_DIMENSIONS.has(explicit)) {
    return explicit;
  }
  const parts = question.id.toLowerCase().split("_");
  const suffix = parts[parts.length - 1];
  return KNOWN_DIMENSIONS.has(suffix) ? suffix : null;
}

export function normalizeLikert(rating: number): number {
  const clamped = Math.max(1, Math.min(5, rating));
  return Number(((clamped - 1) / 4).toFixed(4));
}

export function getStageLabel(stage: EducationStage): string {
  return (
    EDUCATION_STAGES.find((item) => item.value === stage)?.label ?? stage
  );
}

export interface AggregatedSignals {
  interest_scores: Record<string, number>;
  efficacy_scores: Record<string, number>;
  values_scores: Record<string, number>;
}

/**
 * Aggregate 1–5 Likert question answers into normalized [0.0, 1.0] SCCT score maps
 * containing the exact dimension keys required by the recommendation engine.
 */
export function aggregateSignalScores(
  questions: AssessmentQuestion[],
  answers: Record<string, number>
): AggregatedSignals {
  const buckets: Record<
    "interest" | "efficacy" | "values",
    Record<string, number[]>
  > = {
    interest: {},
    efficacy: {},
    values: {},
  };

  for (const q of questions) {
    const rating = answers[q.id];
    if (typeof rating !== "number" || rating < 1 || rating > 5) {
      continue;
    }
    const dim = resolveQuestionDimension(q);
    if (!dim) {
      continue;
    }
    if (!buckets[q.signal_type][dim]) {
      buckets[q.signal_type][dim] = [];
    }
    buckets[q.signal_type][dim].push(normalizeLikert(rating));
  }

  const averageFor = (
    requiredDims: readonly string[],
    group: Record<string, number[]>
  ): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const dim of requiredDims) {
      const list = group[dim];
      if (list && list.length > 0) {
        const avg = list.reduce((sum, v) => sum + v, 0) / list.length;
        out[dim] = Number(avg.toFixed(4));
      } else {
        out[dim] = 0.5;
      }
    }
    return out;
  };

  return {
    interest_scores: averageFor(INTEREST_DIMENSIONS, buckets.interest),
    efficacy_scores: averageFor(EFFICACY_DIMENSIONS, buckets.efficacy),
    values_scores: averageFor(VALUES_DIMENSIONS, buckets.values),
  };
}
