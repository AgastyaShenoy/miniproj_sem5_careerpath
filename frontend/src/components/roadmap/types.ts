export interface RoleSummary {
  slug: string;
  title: string;
  stage: string;
  category: string;
}

export interface LearningResource {
  title: string;
  type: string;
  url: string;
}

export interface AdaptiveRemediation {
  title: string;
  type: string;
  resource_type: string;
  url: string;
  reason: string;
  estimated_minutes: number;
  practice_prompt: string;
  target_skill: string;
}

export interface DagNode {
  id: string;
  title: string;
  tier: "foundational" | "core" | "advanced";
  difficulty_tier: string;
  estimated_hours: number;
  description: string;
  resources: string[];
  primary_resource: LearningResource;
  dependencies: string[];
  parent_ids: string[];
  completed: boolean;
  confidence: number | null;
  confidence_rating: number | null;
  unlocked: boolean;
  needs_remediation: boolean;
  remediation: AdaptiveRemediation | null;
}

export interface RoadmapEdge {
  id: string;
  source: string;
  target: string;
}

export interface DagRoadmapResponse {
  role_slug: string;
  target_role_slug: string;
  target_role_title: string;
  readiness_score: number;
  skill_gap_index: number;
  matched_skills: string[];
  missing_skills: string[];
  nodes: DagNode[];
  edges: RoadmapEdge[];
  available_roles: RoleSummary[];
}

export interface CheckInRequest {
  role_slug: string;
  milestone_id: string;
  completed: boolean;
  confidence: number;
}

export interface CheckInResponse {
  saved: boolean;
  needs_remediation: boolean;
  remediation: AdaptiveRemediation | null;
  milestone: DagNode;
  roadmap: DagRoadmapResponse;
}
