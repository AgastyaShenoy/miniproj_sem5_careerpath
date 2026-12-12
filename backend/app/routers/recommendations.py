import math
from typing import Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_optional_user
from app.models.models import CareerOption, StudentProfile, User
from app.schemas.schemas import (
    AdvisorReflectionRequest,
    AdvisorReflectionResponse,
    EducationStage,
    RecommendationItem,
    RecommendationRequest,
    RecommendationResponse,
    XAIFactorBreakdown,
    XAIWeights,
)
from app.seed.seed_data import option_to_schema

router = APIRouter(prefix="/recommendations", tags=["XAI Recommendations & Advisor"])
settings = get_settings()

DEFAULT_PROFILE = {
    "interest": {"analytical": 0.75, "creative": 0.55, "social": 0.50, "practical": 0.70},
    "efficacy": {"analytical": 0.65, "creative": 0.55, "social": 0.50, "practical": 0.65},
    "values": {"stability": 0.75, "income": 0.80, "autonomy": 0.65, "impact": 0.70},
    "constraints": {"weekly_hours": 10, "budget_tier": "free_only"},
}


def _cosine_similarity(vec_a: dict[str, float], vec_b: dict[str, float]) -> float:
    keys = set(vec_a.keys()) | set(vec_b.keys())
    if not keys:
        return 0.5
    dot = sum(vec_a.get(k, 0.5) * vec_b.get(k, 0.5) for k in keys)
    mag_a = math.sqrt(sum(vec_a.get(k, 0.5) ** 2 for k in keys))
    mag_b = math.sqrt(sum(vec_b.get(k, 0.5) ** 2 for k in keys))
    if mag_a == 0 or mag_b == 0:
        return 0.5
    return max(0.0, min(1.0, dot / (mag_a * mag_b)))


def _normalize_weights(w: XAIWeights) -> XAIWeights:
    total = w.interest_weight + w.efficacy_weight + w.values_weight
    if total <= 0:
        return XAIWeights(interest_weight=0.45, efficacy_weight=0.30, values_weight=0.25)
    return XAIWeights(
        interest_weight=round(w.interest_weight / total, 3),
        efficacy_weight=round(w.efficacy_weight / total, 3),
        values_weight=round(w.values_weight / total, 3),
    )


def _score_option(
    option: CareerOption,
    interest: dict[str, float],
    efficacy: dict[str, float],
    values: dict[str, float],
    constraints: dict,
    weights: XAIWeights,
) -> RecommendationItem:
    target = option.target_profile_json or {}
    t_interest = target.get("interest", {})
    t_efficacy = target.get("efficacy", {})
    t_values = target.get("values", {})

    interest_match = _cosine_similarity(interest, t_interest)
    efficacy_readiness = _cosine_similarity(efficacy, t_efficacy)
    values_alignment = _cosine_similarity(values, t_values)

    # Contextual constraint check (SCCT barriers)
    budget = constraints.get("budget_tier", "free_only")
    opt_cost = target.get("cost_tier", "free_only")
    constraint_fit = 1.0 if (budget != "free_only" or opt_cost == "free_only") else 0.78

    overall = (
        weights.interest_weight * interest_match
        + weights.efficacy_weight * efficacy_readiness
        + weights.values_weight * values_alignment
    ) * (0.9 + 0.1 * constraint_fit)

    # Identify SCCT confidence gap (high interest, lower self-efficacy)
    confidence_gap = interest_match >= 0.80 and efficacy_readiness < 0.72

    # Human-readable XAI drivers
    drivers: list[str] = []
    for dim, score in sorted(t_interest.items(), key=lambda x: x[1], reverse=True):
        if interest.get(dim, 0) >= 0.65 and score >= 0.65:
            drivers.append(f"Strong {dim} interest alignment ({int(interest.get(dim, 0)*100)}%)")
    for dim, score in sorted(t_values.items(), key=lambda x: x[1], reverse=True):
        if values.get(dim, 0) >= 0.7 and score >= 0.7:
            drivers.append(f"Matches your {dim} priority")

    watchouts: list[str] = []
    if confidence_gap:
        watchouts.append("Interest is high, but self-efficacy is currently lower — start with a micro-experiment.")
    if constraint_fit < 1.0:
        watchouts.append("May involve paid exam/coaching costs; look for scholarship or free prep tracks.")

    summary = (
        f"{round(overall * 100)}% overall fit — driven by "
        f"{round(interest_match * 100)}% interest, {round(efficacy_readiness * 100)}% confidence readiness, "
        f"and {round(values_alignment * 100)}% values alignment."
    )

    return RecommendationItem(
        option=option_to_schema(option),
        overall_score=round(overall * 100, 1),
        confidence_gap_flag=confidence_gap,
        explanation_summary=summary,
        xai_breakdown=XAIFactorBreakdown(
            interest_match=round(interest_match * 100, 1),
            efficacy_readiness=round(efficacy_readiness * 100, 1),
            values_alignment=round(values_alignment * 100, 1),
            constraint_fit=round(constraint_fit * 100, 1),
            top_positive_drivers=drivers[:3] or ["Balanced match across your current profile"],
            watchouts_or_barriers=watchouts,
        ),
    )


@router.post("", response_model=RecommendationResponse)
def generate_recommendations(
    payload: RecommendationRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Compute SCCT + XAI recommendations with live What-If weight simulation."""
    profile: Optional[StudentProfile] = None
    if current_user:
        profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()

    stage: EducationStage = (
        payload.stage
        or (profile.education_stage if profile else None)  # type: ignore[assignment]
        or "class_10"
    )
    interest = dict(profile.interest_scores_json) if profile and profile.interest_scores_json else dict(DEFAULT_PROFILE["interest"])
    efficacy = dict(profile.efficacy_scores_json) if profile and profile.efficacy_scores_json else dict(DEFAULT_PROFILE["efficacy"])
    values = dict(profile.values_scores_json) if profile and profile.values_scores_json else dict(DEFAULT_PROFILE["values"])
    constraints = dict(profile.constraints_json) if profile and profile.constraints_json else dict(DEFAULT_PROFILE["constraints"])

    if payload.simulated_efficacy_boost:
        for k, v in payload.simulated_efficacy_boost.items():
            efficacy[k] = max(0.0, min(1.0, v))

    weights = _normalize_weights(payload.weights)
    options = db.query(CareerOption).filter(CareerOption.stage == stage).all()
    if not options:
        options = db.query(CareerOption).all()

    scored = [
        _score_option(opt, interest, efficacy, values, constraints, weights)
        for opt in options
    ]
    scored.sort(key=lambda item: item.overall_score, reverse=True)

    return RecommendationResponse(
        stage=stage,
        weights_used=weights,
        recommendations=scored,
    )


@router.post("/reflect", response_model=AdvisorReflectionResponse)
async def guided_reflection(
    payload: AdvisorReflectionRequest,
    db: Session = Depends(get_db),
):
    """Scoped Socratic Guided Reflection Advisor (Gemini-powered when API key is configured)."""
    option = db.query(CareerOption).filter(CareerOption.slug == payload.option_slug).first()
    if not option:
        raise HTTPException(status_code=404, detail="Career option not found")

    if settings.gemini_api_key:
        prompt = (
            f"You are an empathetic, Socratic career advisor using Social Cognitive Career Theory (SCCT). "
            f"The student is considering '{option.title}' ({option.summary}). "
            f"Their question/concern is: '{payload.student_question}'. "
            f"Give a concise 2-3 sentence grounded response, 2 clarifying questions they should ask themselves, "
            f"and encourage trying this 30-min micro-experiment: {option.micro_experiment_json.get('title', '')}."
        )
        try:
            url = (
                "https://generativelanguage.googleapis.com/v1beta/models/"
                f"gemini-2.0-flash:generateContent?key={settings.gemini_api_key}"
            )
            async with httpx.AsyncClient(timeout=12.0) as client:
                resp = await client.post(
                    url,
                    json={"contents": [{"parts": [{"text": prompt}]}]},
                )
                if resp.status_code == 200:
                    data = resp.json()
                    text = data["candidates"][0]["content"]["parts"][0]["text"]
                    return AdvisorReflectionResponse(
                        advisor_reply=text.strip(),
                        guiding_questions=[
                            "Which part of this path excites you vs. feels like external pressure?",
                            "What is one small skill you could test this week to build confidence?",
                        ],
                        suggested_micro_step=option.micro_experiment_json.get(
                            "title", "Complete the 30-minute starter experiment"
                        ),
                    )
        except Exception:
            pass

    # Deterministic research-grounded fallback when no Gemini key is configured
    reality = option.world_of_work_json.get("reality_check", "")
    micro_title = option.micro_experiment_json.get("title", "30-minute starter task")
    return AdvisorReflectionResponse(
        advisor_reply=(
            f"It is completely normal to weigh doubts before choosing {option.title}. "
            f"Keep in mind: {reality} Instead of deciding purely on marks or hearsay, "
            f"test your real-world comfort with a low-risk experiment first."
        ),
        guiding_questions=[
            "If you spent 5 hours a week on this subject's daily work, would it energize or drain you?",
            "Which backup path alongside this option would still feel meaningful to you?",
        ],
        suggested_micro_step=f"Try '{micro_title}' (30 mins) and log how confident you felt afterward.",
    )
