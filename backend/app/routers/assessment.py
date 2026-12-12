"""
Teammate 1 Ownership: Assessment & Student Profiling Module (feat/assessment-profile)
Base contract stubs are wired so the app runs end-to-end on Day 1.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, get_optional_user
from app.models.models import StudentProfile, User
from app.schemas.schemas import (
    AssessmentQuestion,
    AssessmentSubmission,
    EducationStage,
    ReflectionPrompt,
    StudentConstraints,
    StudentProfileOut,
)

router = APIRouter(prefix="/assessment", tags=["Assessment & Profile (Teammate 1)"])

SAMPLE_QUESTIONS: list[AssessmentQuestion] = [
    AssessmentQuestion(
        id="q_interest_analytical",
        stage="class_10",
        dimension="analytical",
        signal_type="interest",
        prompt="I enjoy breaking down puzzles, math problems, or logical systems to see how they work.",
    ),
    AssessmentQuestion(
        id="q_efficacy_analytical",
        stage="class_10",
        dimension="analytical",
        signal_type="efficacy",
        prompt="When I get stuck on a tough quantitative problem, I feel confident I can figure it out with effort.",
    ),
    AssessmentQuestion(
        id="q_interest_creative",
        stage="class_10",
        dimension="creative",
        signal_type="interest",
        prompt="I enjoy designing, writing, storytelling, or inventing original ways to present ideas.",
    ),
    AssessmentQuestion(
        id="q_values_stability",
        stage="class_10",
        dimension="stability",
        signal_type="values",
        prompt="Having a predictable career path and strong job security matters a lot to me.",
    ),
]


@router.get("/questions", response_model=list[AssessmentQuestion])
def get_questions(stage: EducationStage = "class_10"):
    """Return stage-aware 3-signal assessment questions (Interest, Self-Efficacy, Values)."""
    return [q.model_copy(update={"stage": stage}) for q in SAMPLE_QUESTIONS]


@router.post("/submit", response_model=StudentProfileOut)
def submit_assessment(
    payload: AssessmentSubmission,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Save 3-signal assessment, reflections, and constraints to StudentProfile."""
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    profile.education_stage = payload.education_stage
    profile.interest_scores_json = payload.interest_scores
    profile.efficacy_scores_json = payload.efficacy_scores
    profile.values_scores_json = payload.values_scores
    profile.reflections_json = [r.model_dump() for r in payload.reflections]
    profile.constraints_json = payload.constraints.model_dump()
    profile.academic_marks_json = payload.academic_marks
    profile.skills_json = payload.skills
    current_user.education_stage = payload.education_stage

    db.commit()
    db.refresh(profile)

    return _profile_to_out(profile)


@router.get("/profile", response_model=StudentProfileOut)
def get_profile(
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Fetch current student's Interest & Study Profile (falls back to demo profile if guest)."""
    if not current_user:
        return StudentProfileOut(
            education_stage="class_10",
            interest_scores={"analytical": 0.75, "creative": 0.55, "social": 0.5, "practical": 0.7},
            efficacy_scores={"analytical": 0.65, "creative": 0.55, "social": 0.5, "practical": 0.65},
            values_scores={"stability": 0.75, "income": 0.8, "autonomy": 0.65, "impact": 0.7},
            reflections=[],
            constraints=StudentConstraints(),
            academic_marks={},
            skills=[],
            profile_summary="Demo profile — sign in or complete the 3-signal assessment to personalize.",
        )

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return _profile_to_out(profile)


def _profile_to_out(profile: StudentProfile) -> StudentProfileOut:
    top_interest = max(profile.interest_scores_json.items(), key=lambda x: x[1], default=("balanced", 0.5))[0]
    return StudentProfileOut(
        education_stage=profile.education_stage,  # type: ignore[arg-type]
        interest_scores=profile.interest_scores_json or {},
        efficacy_scores=profile.efficacy_scores_json or {},
        values_scores=profile.values_scores_json or {},
        reflections=[ReflectionPrompt(**r) for r in (profile.reflections_json or [])],
        constraints=StudentConstraints(**(profile.constraints_json or {})),
        academic_marks=profile.academic_marks_json or {},
        skills=profile.skills_json or [],
        profile_summary=f"Stage: {profile.education_stage.replace('_', ' ').title()} | Top interest signal: {top_interest.title()}",
        updated_at=profile.updated_at,
    )
