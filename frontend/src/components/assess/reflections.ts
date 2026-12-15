import type { EducationStage, ReflectionPrompt } from "@/lib/types";

export interface StageReflectionDefinition {
  id: string;
  prompt: string;
  placeholder: string;
}

export const STAGE_REFLECTIONS: Record<EducationStage, StageReflectionDefinition[]> = {
  class_10: [
    {
      id: "refl_energizing_activity",
      prompt:
        "Which school subject, hobby, or project makes you lose track of time—and why?",
      placeholder:
        "e.g., Solving math riddles or designing posters for school events because I enjoy figuring things out myself...",
    },
    {
      id: "refl_stream_concern",
      prompt:
        "What is your biggest question or worry about choosing a Class 11–12 stream right now?",
      placeholder:
        "e.g., I'm curious about Science/Tech, but unsure if I'll enjoy heavy exam prep or want a Commerce/Design backup...",
    },
  ],
  class_11_12: [
    {
      id: "refl_degree_curiosity",
      prompt:
        "Outside of exam scores, what kind of real-world problems would you enjoy studying for the next 3–4 years?",
      placeholder:
        "e.g., Building software tools, analyzing markets, understanding law/policy, or designing products...",
    },
    {
      id: "refl_plan_b_readiness",
      prompt:
        "If your first-choice entrance exam or college plan shifts, what backup direction still feels exciting to you?",
      placeholder:
        "e.g., Keeping BCA / B.Des / Economics open alongside engineering entrances...",
    },
  ],
  college: [
    {
      id: "refl_project_energizer",
      prompt:
        "Think about a recent lab, internship, or hackathon task: which part energized you most, and which part drained you?",
      placeholder:
        "e.g., Debugging APIs and seeing a feature work live energized me, while formatting long slide decks drained me...",
    },
    {
      id: "refl_confidence_blocker",
      prompt:
        "What skill or career step feels intimidating right now even though you are interested in trying it?",
      placeholder:
        "e.g., Applying for AI/ML internships because I feel rusty on statistics or system design...",
    },
  ],
  graduate: [
    {
      id: "refl_next_chapter",
      prompt:
        "What kind of work or responsibility do you want more of in your next 2–3 years?",
      placeholder:
        "e.g., Owning technical architecture, moving into product analytics, or pursuing applied research...",
    },
    {
      id: "refl_constraint_tradeoff",
      prompt:
        "What practical constraint (time, finances, location, or transition risk) matters most in your decision right now?",
      placeholder:
        "e.g., Need to upskill in 8 hours/week using free resources while working full time...",
    },
  ],
};

export function getReflectionDefinitions(
  stage: EducationStage
): StageReflectionDefinition[] {
  return STAGE_REFLECTIONS[stage];
}

export function buildReflectionPayloads(
  stage: EducationStage,
  answersById: Record<string, string>
): ReflectionPrompt[] {
  return getReflectionDefinitions(stage).map((def) => ({
    id: def.id,
    prompt: def.prompt,
    answer: (answersById[def.id] ?? "").trim(),
  }));
}
