export type EducationStage = "class_10" | "class_11_12" | "college" | "graduate";

export interface User {
  id: number;
  name: string;
  email: string;
  education_stage: EducationStage;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface AssessmentQuestion {
  id: string;
  stage: EducationStage;
  dimension: string;
  signal_type: "interest" | "efficacy" | "values";
  prompt: string;
  helper_text?: string | null;
}

export interface ReflectionPrompt {
  id: string;
  prompt: string;
  answer: string;
}

export interface StudentConstraints {
  weekly_hours: number;
  budget_tier: "free_only" | "low" | "flexible";
  preferred_pace: "steady" | "intensive";
  location_preference: string;
}

export interface StudentProfile {
  education_stage: EducationStage;
  interest_scores: Record<string, number>;
  efficacy_scores: Record<string, number>;
  values_scores: Record<string, number>;
  reflections: ReflectionPrompt[];
  constraints: StudentConstraints;
  academic_marks: Record<string, number>;
  skills: string[];
  profile_summary: string;
  updated_at?: string | null;
}

export interface WorldOfWorkInfo {
  day_in_life: string;
  market_demand: string;
  salary_or_outcome_band: string;
  reality_check: string;
  entrance_or_degree_path: string[];
}

export interface MicroExperiment {
  title: string;
  duration_minutes: number;
  instructions: string;
  reflection_question: string;
}

export interface CareerOption {
  id: number;
  slug: string;
  title: string;
  stage: EducationStage;
  category: string;
  summary: string;
  world_of_work: WorldOfWorkInfo;
  micro_experiment: MicroExperiment;
  eligibility: Record<string, string>;
  backup_paths: string[];
  required_skills: string[];
}

export interface XAIWeights {
  interest_weight: number;
  efficacy_weight: number;
  values_weight: number;
}

export interface XAIFactorBreakdown {
  interest_match: number;
  efficacy_readiness: number;
  values_alignment: number;
  constraint_fit: number;
  top_positive_drivers: string[];
  watchouts_or_barriers: string[];
}

export interface RecommendationItem {
  option: CareerOption;
  overall_score: number;
  confidence_gap_flag: boolean;
  explanation_summary: string;
  xai_breakdown: XAIFactorBreakdown;
}

export interface RecommendationResponse {
  stage: EducationStage;
  weights_used: XAIWeights;
  recommendations: RecommendationItem[];
}

export interface AdvisorReflectionResponse {
  advisor_reply: string;
  guiding_questions: string[];
  suggested_micro_step: string;
}

export interface SavedOption {
  id: number;
  option: CareerOption;
  notes: string;
  priority_rank: number;
}

export interface CASVECompareItem {
  option: CareerOption;
  fit_score: number;
  difficulty_level: string;
  cost_barrier: string;
  backup_flexibility: string;
  notes: string;
}

export interface RoadmapNode {
  id: string;
  title: string;
  tier: "foundational" | "core" | "advanced";
  estimated_hours: number;
  description: string;
  resources: string[];
  completed: boolean;
  confidence_rating?: number | null;
  needs_remediation: boolean;
  remediation?: {
    title: string;
    resource_type: "video" | "article" | "mini_project";
    url: string;
    reason: string;
  } | null;
}

export interface RoadmapEdge {
  id: string;
  source: string;
  target: string;
}

export interface RoadmapResponse {
  target_role_slug: string;
  target_role_title: string;
  skill_gap_index: number;
  matched_skills: string[];
  missing_skills: string[];
  nodes: RoadmapNode[];
  edges: RoadmapEdge[];
}
