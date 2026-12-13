"""
Teammate 2 Ownership: World-of-Work Explorer & CASVE Decision Matrix (feat/explore-compare)
Provides stage/category filtering for World-of-Work options, shortlist management,
and profile-aware CASVE side-by-side decision matrix scoring.
"""
import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import CareerOption, SavedOption, StudentProfile, User
from app.schemas.schemas import (
    CASVECompareItem,
    CASVECompareResponse,
    CareerOptionOut,
    EducationStage,
    SavedOptionCreate,
    SavedOptionOut,
)
from app.seed.seed_data import option_to_schema

router = APIRouter(prefix="/options", tags=["Explore & CASVE Compare (Teammate 2)"])

DEFAULT_SIGNALS = {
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


def _compute_casve_metrics(
    option: CareerOption,
    profile: Optional[StudentProfile],
) -> tuple[float, str, str, str]:
    """Compute fit_score, difficulty_level, cost_barrier, and backup_flexibility."""
    target = option.target_profile_json or {}
    t_interest = target.get("interest", {})
    t_efficacy = target.get("efficacy", {})
    t_values = target.get("values", {})

    interest = (
        dict(profile.interest_scores_json)
        if profile and profile.interest_scores_json
        else dict(DEFAULT_SIGNALS["interest"])
    )
    efficacy = (
        dict(profile.efficacy_scores_json)
        if profile and profile.efficacy_scores_json
        else dict(DEFAULT_SIGNALS["efficacy"])
    )
    values = (
        dict(profile.values_scores_json)
        if profile and profile.values_scores_json
        else dict(DEFAULT_SIGNALS["values"])
    )
    constraints = (
        dict(profile.constraints_json)
        if profile and profile.constraints_json
        else dict(DEFAULT_SIGNALS["constraints"])
    )
    student_skills = {s.lower() for s in (profile.skills_json or [])} if profile else set()

    interest_match = _cosine_similarity(interest, t_interest)
    efficacy_readiness = _cosine_similarity(efficacy, t_efficacy)
    values_alignment = _cosine_similarity(values, t_values)

    budget_tier = constraints.get("budget_tier", "free_only")
    cost_tier = target.get("cost_tier", "free_only")
    constraint_fit = 1.0 if (budget_tier != "free_only" or cost_tier == "free_only") else 0.78

    overall = (
        0.45 * interest_match + 0.30 * efficacy_readiness + 0.25 * values_alignment
    ) * (0.9 + 0.1 * constraint_fit)
    fit_score = round(overall * 100, 1)

    # Difficulty combines target efficacy demand, skill count, and student readiness
    avg_demand = sum(t_efficacy.values()) / len(t_efficacy) if t_efficacy else 0.6
    required_skills = option.required_skills_json or []
    matched_count = sum(
        1
        for req in required_skills
        if any(req_tok in sk or sk in req_tok for sk in student_skills for req_tok in [req.lower()])
    )
    skill_gap_ratio = (
        1.0 - (matched_count / len(required_skills)) if required_skills and student_skills else 0.5
    )

    difficulty_index = (0.55 * avg_demand) + (0.25 * (1.0 - efficacy_readiness)) + (0.20 * skill_gap_ratio)
    if difficulty_index >= 0.66 or max(t_interest.values(), default=0) >= 0.95:
        difficulty_level = "High (Rigorous Prep)"
    elif difficulty_index >= 0.52:
        difficulty_level = "Moderate-High"
    elif difficulty_index >= 0.38:
        difficulty_level = "Moderate"
    else:
        difficulty_level = "Accessible (Hands-On)"

    # Human-readable Cost & Time Barrier
    weekly_hours = int(constraints.get("weekly_hours", 8) or 8)
    if cost_tier == "free_only":
        cost_barrier = "Low (Free / Open Resources)"
    elif cost_tier == "low":
        cost_barrier = (
            "Moderate (Exam / Prep Fees — Check Free Tracks)"
            if budget_tier == "free_only"
            else "Moderate (Low Coaching / Exam Fees)"
        )
    else:
        cost_barrier = "Higher (Tuition / Paid Track)"

    if weekly_hours < 6 and difficulty_level.startswith("High"):
        cost_barrier = f"{cost_barrier} · Time-Intensive"

    # Backup Flexibility combines stream_flexibility metadata & backup pivot count
    backups = option.backup_paths_json or []
    flexibility = (option.eligibility_json or {}).get("stream_flexibility", "Medium")
    backup_flexibility = f"{flexibility} ({len(backups)} pivot paths)"

    return fit_score, difficulty_level, cost_barrier, backup_flexibility


@router.get("", response_model=list[CareerOptionOut])
def list_options(
    stage: Optional[EducationStage] = None,
    category: Optional[str] = None,
    q: Optional[str] = Query(default=None, description="Optional search keyword across title, summary, and skills"),
    db: Session = Depends(get_db),
):
    """List World-of-Work career/study options filtered by stage, category, or search keyword."""
    query = db.query(CareerOption)
    if stage:
        query = query.filter(CareerOption.stage == stage)
    if category and category.strip() and category.strip().lower() != "all":
        query = query.filter(CareerOption.category == category.strip())

    results = [option_to_schema(opt) for opt in query.order_by(CareerOption.id.asc()).all()]

    if q and q.strip():
        needle = q.strip().lower()
        results = [
            opt
            for opt in results
            if needle in opt.title.lower()
            or needle in opt.summary.lower()
            or needle in opt.category.lower()
            or any(needle in skill.lower() for skill in opt.required_skills)
            or any(needle in path.lower() for path in opt.backup_paths)
        ]

    return results


@router.get("/saved", response_model=list[SavedOptionOut])
def get_saved_options(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    saved = (
        db.query(SavedOption)
        .filter(SavedOption.user_id == current_user.id)
        .order_by(SavedOption.priority_rank.asc(), SavedOption.created_at.asc())
        .all()
    )
    return [
        SavedOptionOut(
            id=item.id,
            option=option_to_schema(item.option),
            notes=item.notes or "",
            priority_rank=item.priority_rank,
        )
        for item in saved
        if item.option is not None
    ]


@router.post("/saved", response_model=SavedOptionOut)
def save_option(
    payload: SavedOptionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    option = db.get(CareerOption, payload.option_id)
    if not option:
        raise HTTPException(status_code=404, detail="Option not found")

    existing = (
        db.query(SavedOption)
        .filter(SavedOption.user_id == current_user.id, SavedOption.option_id == payload.option_id)
        .first()
    )
    if existing:
        existing.notes = payload.notes
        existing.priority_rank = payload.priority_rank
        db.commit()
        db.refresh(existing)
        item = existing
    else:
        item = SavedOption(
            user_id=current_user.id,
            option_id=payload.option_id,
            notes=payload.notes,
            priority_rank=payload.priority_rank,
        )
        db.add(item)
        db.commit()
        db.refresh(item)

    return SavedOptionOut(
        id=item.id,
        option=option_to_schema(option),
        notes=item.notes or "",
        priority_rank=item.priority_rank,
    )


@router.delete("/saved/{saved_id}")
def delete_saved_option(
    saved_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(SavedOption)
        .filter(SavedOption.id == saved_id, SavedOption.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Saved option not found")
    db.delete(item)
    db.commit()
    return {"deleted": True}


@router.get("/compare", response_model=CASVECompareResponse)
def casve_compare(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return profile-aware CASVE side-by-side decision matrix for the student's saved options."""
    saved = (
        db.query(SavedOption)
        .filter(SavedOption.user_id == current_user.id)
        .order_by(SavedOption.priority_rank.asc(), SavedOption.created_at.asc())
        .all()
    )
    profile = (
        db.query(StudentProfile)
        .filter(StudentProfile.user_id == current_user.id)
        .first()
    )

    items: list[CASVECompareItem] = []
    for s in saved:
        if s.option is None:
            continue
        fit_score, difficulty_level, cost_barrier, backup_flexibility = _compute_casve_metrics(
            s.option, profile
        )
        items.append(
            CASVECompareItem(
                option=option_to_schema(s.option),
                fit_score=fit_score,
                difficulty_level=difficulty_level,
                cost_barrier=cost_barrier,
                backup_flexibility=backup_flexibility,
                notes=s.notes or "",
            )
        )

    return CASVECompareResponse(items=items)
