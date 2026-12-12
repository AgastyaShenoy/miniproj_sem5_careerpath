from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field

EducationStage = Literal["class_10", "class_11_12", "college", "graduate"]


# ---------------------------------------------------------------------------
# Auth Contracts (Tech Lead)
# ---------------------------------------------------------------------------
class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    education_stage: EducationStage = "class_10"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    education_stage: EducationStage

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------------------------------------------------------------------------
# Assessment & Student Profile Contracts (Teammate 1)
# ---------------------------------------------------------------------------
class AssessmentQuestion(BaseModel):
    id: str
    stage: EducationStage
    dimension: str  # e.g. "analytical", "creative", "social", "practical", "stability"
    signal_type: Literal["interest", "efficacy", "values"]
    prompt: str
    helper_text: Optional[str] = None


class ReflectionPrompt(BaseModel):
    id: str
    prompt: str
    answer: str = ""


class StudentConstraints(BaseModel):
    weekly_hours: int = Field(default=8, ge=1, le=60)
    budget_tier: Literal["free_only", "low", "flexible"] = "free_only"
    preferred_pace: Literal["steady", "intensive"] = "steady"
    location_preference: str = "Any"


class AssessmentSubmission(BaseModel):
    education_stage: EducationStage
    interest_scores: dict[str, float] = Field(default_factory=dict)
    efficacy_scores: dict[str, float] = Field(default_factory=dict)
    values_scores: dict[str, float] = Field(default_factory=dict)
    reflections: list[ReflectionPrompt] = Field(default_factory=list)
    constraints: StudentConstraints = Field(default_factory=StudentConstraints)
    academic_marks: dict[str, float] = Field(default_factory=dict)
    skills: list[str] = Field(default_factory=list)


class StudentProfileOut(BaseModel):
    education_stage: EducationStage
    interest_scores: dict[str, float]
    efficacy_scores: dict[str, float]
    values_scores: dict[str, float]
    reflections: list[ReflectionPrompt]
    constraints: StudentConstraints
    academic_marks: dict[str, float]
    skills: list[str]
    profile_summary: str
    updated_at: Optional[datetime] = None


# ---------------------------------------------------------------------------
# World-of-Work & CASVE Compare Contracts (Teammate 2)
# ---------------------------------------------------------------------------
class WorldOfWorkInfo(BaseModel):
    day_in_life: str
    market_demand: str
    salary_or_outcome_band: str
    reality_check: str
    entrance_or_degree_path: list[str] = Field(default_factory=list)


class MicroExperiment(BaseModel):
    title: str
    duration_minutes: int = 30
    instructions: str
    reflection_question: str


class CareerOptionOut(BaseModel):
    id: int
    slug: str
    title: str
    stage: EducationStage
    category: str
    summary: str
    world_of_work: WorldOfWorkInfo
    micro_experiment: MicroExperiment
    eligibility: dict[str, str] = Field(default_factory=dict)
    backup_paths: list[str] = Field(default_factory=list)
    required_skills: list[str] = Field(default_factory=list)


class SavedOptionCreate(BaseModel):
    option_id: int
    notes: str = ""
    priority_rank: int = Field(default=1, ge=1, le=10)


class SavedOptionOut(BaseModel):
    id: int
    option: CareerOptionOut
    notes: str
    priority_rank: int


class CASVECompareItem(BaseModel):
    option: CareerOptionOut
    fit_score: float
    difficulty_level: str
    cost_barrier: str
    backup_flexibility: str
    notes: str


class CASVECompareResponse(BaseModel):
    items: list[CASVECompareItem]


# ---------------------------------------------------------------------------
# XAI Recommendations & Guided Reflection Advisor Contracts (Tech Lead)
# ---------------------------------------------------------------------------
class XAIWeights(BaseModel):
    """Interactive What-If sliders (normalized automatically on backend)."""

    interest_weight: float = Field(default=0.45, ge=0.0, le=1.0)
    efficacy_weight: float = Field(default=0.30, ge=0.0, le=1.0)
    values_weight: float = Field(default=0.25, ge=0.0, le=1.0)


class XAIFactorBreakdown(BaseModel):
    interest_match: float
    efficacy_readiness: float
    values_alignment: float
    constraint_fit: float
    top_positive_drivers: list[str]
    watchouts_or_barriers: list[str]


class RecommendationItem(BaseModel):
    option: CareerOptionOut
    overall_score: float
    confidence_gap_flag: bool = False
    explanation_summary: str
    xai_breakdown: XAIFactorBreakdown


class RecommendationRequest(BaseModel):
    stage: Optional[EducationStage] = None
    weights: XAIWeights = Field(default_factory=XAIWeights)
    # Optional overrides for live "What-If" simulation without overwriting profile
    simulated_efficacy_boost: Optional[dict[str, float]] = None


class RecommendationResponse(BaseModel):
    stage: EducationStage
    weights_used: XAIWeights
    recommendations: list[RecommendationItem]


class AdvisorReflectionRequest(BaseModel):
    option_slug: str
    student_question: str = Field(min_length=3, max_length=600)


class AdvisorReflectionResponse(BaseModel):
    advisor_reply: str
    guiding_questions: list[str]
    suggested_micro_step: str


# ---------------------------------------------------------------------------
# Adaptive Skill-Gap & Scaffolded DAG Contracts (Teammate 3)
# ---------------------------------------------------------------------------
class RemediationResource(BaseModel):
    title: str
    resource_type: Literal["video", "article", "mini_project"]
    url: str
    reason: str


class RoadmapNode(BaseModel):
    id: str
    title: str
    tier: Literal["foundational", "core", "advanced"]
    estimated_hours: int
    description: str
    resources: list[str] = Field(default_factory=list)
    completed: bool = False
    confidence_rating: Optional[int] = Field(default=None, ge=1, le=5)
    needs_remediation: bool = False
    remediation: Optional[RemediationResource] = None


class RoadmapEdge(BaseModel):
    id: str
    source: str
    target: str


class RoadmapResponse(BaseModel):
    target_role_slug: str
    target_role_title: str
    skill_gap_index: float  # 0 to 100 readiness %
    matched_skills: list[str]
    missing_skills: list[str]
    nodes: list[RoadmapNode]
    edges: list[RoadmapEdge]


class MilestoneCheckInRequest(BaseModel):
    target_role_slug: str
    node_id: str
    completed: bool
    confidence_rating: int = Field(ge=1, le=5)
