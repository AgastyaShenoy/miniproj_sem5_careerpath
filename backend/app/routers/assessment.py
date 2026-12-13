"""
Teammate 1 Ownership: Assessment & Student Profiling Module (feat/assessment-profile)
Stage-aware 3-signal SCCT assessment (Interest, Self-Efficacy, Values),
reflection prompts, and practical study constraints.
"""
import math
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

STAGE_LABELS: dict[EducationStage, str] = {
    "class_10": "Class 10",
    "class_11_12": "Class 11–12",
    "college": "College / UG",
    "graduate": "Graduate",
}

BUDGET_LABELS: dict[str, str] = {
    "free_only": "Free resources only",
    "low": "Low-cost budget",
    "flexible": "Flexible budget",
}

STAGE_QUESTION_BANK: dict[EducationStage, list[AssessmentQuestion]] = {
    "class_10": [
        # Interest (4)
        AssessmentQuestion(
            id="c10_interest_analytical",
            stage="class_10",
            dimension="analytical",
            signal_type="interest",
            prompt="I enjoy solving Class 10 algebra, geometry, or science logic puzzles to figure out why a rule works.",
            helper_text="Think about how you feel during math brainteasers or science experiments—not just exam marks.",
        ),
        AssessmentQuestion(
            id="c10_interest_creative",
            stage="class_10",
            dimension="creative",
            signal_type="interest",
            prompt="I look forward to sketching, storytelling, designing posters, or coming up with original school project ideas.",
            helper_text="Includes visual design, creative writing, media, or inventing fresh ways to explain a topic.",
        ),
        AssessmentQuestion(
            id="c10_interest_social",
            stage="class_10",
            dimension="social",
            signal_type="interest",
            prompt="I enjoy discussing ideas with classmates, helping friends understand tough homework, or organizing group activities.",
            helper_text="Consider debates, peer tutoring, clubs, or understanding how people think and feel.",
        ),
        AssessmentQuestion(
            id="c10_interest_practical",
            stage="class_10",
            dimension="practical",
            signal_type="interest",
            prompt="I prefer building working models, tinkering with gadgets or basic code, or learning skills I can apply right away.",
            helper_text="Hands-on labs, electronics kits, spreadsheets, or simple web pages count here.",
        ),
        # Efficacy (4)
        AssessmentQuestion(
            id="c10_efficacy_analytical",
            stage="class_10",
            dimension="analytical",
            signal_type="efficacy",
            prompt="When I get stuck on a tricky Class 10 numerical or reasoning problem, I feel confident I can break it down and solve it.",
            helper_text="Rate your current belief that steady practice helps you master analytical subjects.",
        ),
        AssessmentQuestion(
            id="c10_efficacy_creative",
            stage="class_10",
            dimension="creative",
            signal_type="efficacy",
            prompt="I feel confident turning a blank page into an engaging presentation, story, or design without copying a template.",
            helper_text="Focus on how comfortable you feel expressing original ideas.",
        ),
        AssessmentQuestion(
            id="c10_efficacy_social",
            stage="class_10",
            dimension="social",
            signal_type="efficacy",
            prompt="I feel comfortable speaking up in class discussions, collaborating in team projects, and explaining my view clearly.",
            helper_text="Consider both one-on-one teamwork and presenting to a small group.",
        ),
        AssessmentQuestion(
            id="c10_efficacy_practical",
            stage="class_10",
            dimension="practical",
            signal_type="efficacy",
            prompt="If a science model, computer tool, or step-by-step task doesn't work on the first try, I can troubleshoot it.",
            helper_text="Reflect on following instructions, spotting errors, and fixing things hands-on.",
        ),
        # Values (4)
        AssessmentQuestion(
            id="c10_values_stability",
            stage="class_10",
            dimension="stability",
            signal_type="values",
            prompt="Choosing a Class 11–12 stream with reliable career paths and multiple safe backup options matters a lot to me.",
            helper_text="Think about how important predictability and low risk are when picking your next stream.",
        ),
        AssessmentQuestion(
            id="c10_values_income",
            stage="class_10",
            dimension="income",
            signal_type="values",
            prompt="Preparing early for fields known for strong future salaries and financial independence is a top priority for me.",
            helper_text="Reflect honestly on how strongly future earning potential guides your stream choice.",
        ),
        AssessmentQuestion(
            id="c10_values_autonomy",
            stage="class_10",
            dimension="autonomy",
            signal_type="values",
            prompt="Having freedom to explore subjects I genuinely choose—rather than following one rigid path—is essential to me.",
            helper_text="Consider whether flexible electives and self-directed exploration matter in your daily study.",
        ),
        AssessmentQuestion(
            id="c10_values_impact",
            stage="class_10",
            dimension="impact",
            signal_type="values",
            prompt="I want my future work to make a visible, positive difference to people, communities, or the environment.",
            helper_text="Think about healthcare, education, climate, policy, or building tools people rely on.",
        ),
    ],
    "class_11_12": [
        # Interest (4)
        AssessmentQuestion(
            id="c11_interest_analytical",
            stage="class_11_12",
            dimension="analytical",
            signal_type="interest",
            prompt="I genuinely enjoy deep quantitative or conceptual problem-solving in my Class 11–12 subjects or entrance prep.",
            helper_text="Think beyond rote formulas—do you enjoy analyzing calculus, economics models, or logical arguments?",
        ),
        AssessmentQuestion(
            id="c11_interest_creative",
            stage="class_11_12",
            dimension="creative",
            signal_type="interest",
            prompt="I am drawn to degree tracks that involve design portfolios, media, architecture, or creative problem-framing.",
            helper_text="Includes UI/UX, product design, writing, architecture, or creative tech projects.",
        ),
        AssessmentQuestion(
            id="c11_interest_social",
            stage="class_11_12",
            dimension="social",
            signal_type="interest",
            prompt="I enjoy studying human behavior, law, business communication, or mentoring juniors alongside my regular coursework.",
            helper_text="Consider fields where persuasion, empathy, teamwork, or policy discussion are central.",
        ),
        AssessmentQuestion(
            id="c11_interest_practical",
            stage="class_11_12",
            dimension="practical",
            signal_type="interest",
            prompt="I enjoy applying what I learn in Class 11–12 to real mini-projects, coding exercises, case studies, or lab builds.",
            helper_text="Rate how much you prefer applied execution over pure textbook theory.",
        ),
        # Efficacy (4)
        AssessmentQuestion(
            id="c11_efficacy_analytical",
            stage="class_11_12",
            dimension="analytical",
            signal_type="efficacy",
            prompt="I feel confident handling multi-step analytical or timed competitive-exam problems (e.g., JEE, CUET, CLAT, CA) with steady prep.",
            helper_text="Separate realistic self-belief from exam anxiety or comparison with others.",
        ),
        AssessmentQuestion(
            id="c11_efficacy_creative",
            stage="class_11_12",
            dimension="creative",
            signal_type="efficacy",
            prompt="I feel capable of building original essays, design concepts, or visual portfolios that reflect my own perspective.",
            helper_text="Consider how confident you feel pitching or defending original work.",
        ),
        AssessmentQuestion(
            id="c11_efficacy_social",
            stage="class_11_12",
            dimension="social",
            signal_type="efficacy",
            prompt="I can communicate clearly in interviews, group discussions, and collaborative student activities.",
            helper_text="Think about articulating ideas under time pressure or coordinating with peers.",
        ),
        AssessmentQuestion(
            id="c11_efficacy_practical",
            stage="class_11_12",
            dimension="practical",
            signal_type="efficacy",
            prompt="I feel confident picking up new practical tools (coding, spreadsheets, lab setups) independently outside school lectures.",
            helper_text="Reflect on learning from tutorials, documentation, and hands-on practice.",
        ),
        # Values (4)
        AssessmentQuestion(
            id="c11_values_stability",
            stage="class_11_12",
            dimension="stability",
            signal_type="values",
            prompt="Keeping strong Plan B degrees and avoiding all-or-nothing entrance exam risk is very important to me.",
            helper_text="Consider balancing stretch entrance exams with dependable parallel applications.",
        ),
        AssessmentQuestion(
            id="c11_values_income",
            stage="class_11_12",
            dimension="income",
            signal_type="values",
            prompt="Selecting an undergraduate degree with high placement prospects and strong return on tuition investment matters most.",
            helper_text="Think about college fees, scholarship needs, and expected post-degree earnings.",
        ),
        AssessmentQuestion(
            id="c11_values_autonomy",
            stage="class_11_12",
            dimension="autonomy",
            signal_type="values",
            prompt="I want a college major and career track that lets me explore interdisciplinary electives and work independently.",
            helper_text="Contrast flexible project-based learning with strictly structured tracks.",
        ),
        AssessmentQuestion(
            id="c11_values_impact",
            stage="class_11_12",
            dimension="impact",
            signal_type="values",
            prompt="Solving meaningful societal, scientific, or civic problems matters more to me than chasing prestige alone.",
            helper_text="Consider what kind of problems you would be proud to spend 4+ years studying.",
        ),
    ],
    "college": [
        # Interest (4)
        AssessmentQuestion(
            id="col_interest_analytical",
            stage="college",
            dimension="analytical",
            signal_type="interest",
            prompt="I enjoy dissecting algorithms, statistical datasets, system architectures, or complex business metrics in coursework or projects.",
            helper_text="Think about whether deep analytical debugging and modeling energize you.",
        ),
        AssessmentQuestion(
            id="col_interest_creative",
            stage="college",
            dimension="creative",
            signal_type="interest",
            prompt="I enjoy designing intuitive user experiences, crafting product narratives, or inventing original technical/creative solutions.",
            helper_text="Includes UI/UX, product strategy, content, or creative engineering.",
        ),
        AssessmentQuestion(
            id="col_interest_social",
            stage="college",
            dimension="social",
            signal_type="interest",
            prompt="I enjoy user interviews, cross-functional team collaboration, stakeholder communication, or mentoring peers.",
            helper_text="Think about roles blending human interaction with technical or business execution.",
        ),
        AssessmentQuestion(
            id="col_interest_practical",
            stage="college",
            dimension="practical",
            signal_type="interest",
            prompt="I prefer shipping deployed apps, analyzing real datasets, or completing hands-on internships over purely theoretical study.",
            helper_text="Consider hackathons, open-source contributions, or applied lab/studio work.",
        ),
        # Efficacy (4)
        AssessmentQuestion(
            id="col_efficacy_analytical",
            stage="college",
            dimension="analytical",
            signal_type="efficacy",
            prompt="I feel confident learning unfamiliar technical or quantitative concepts (e.g., ML metrics, SQL, financial modeling) from scratch.",
            helper_text="Focus on your self-belief when tackling steep technical learning curves.",
        ),
        AssessmentQuestion(
            id="col_efficacy_creative",
            stage="college",
            dimension="creative",
            signal_type="efficacy",
            prompt="I feel confident turning ambiguous project prompts into well-structured designs, prototypes, or case studies.",
            helper_text="Rate how comfortable you are creating solutions without step-by-step instructions.",
        ),
        AssessmentQuestion(
            id="col_efficacy_social",
            stage="college",
            dimension="social",
            signal_type="efficacy",
            prompt="I feel confident presenting projects, networking for internships, and handling constructive feedback in reviews.",
            helper_text="Consider technical interviews, team standups, and stakeholder demos.",
        ),
        AssessmentQuestion(
            id="col_efficacy_practical",
            stage="college",
            dimension="practical",
            signal_type="efficacy",
            prompt="When my code, pipeline, or prototype breaks before a deadline, I trust my ability to debug and ship a working fix.",
            helper_text="Think about troubleshooting real tools, APIs, and project workflows.",
        ),
        # Values (4)
        AssessmentQuestion(
            id="col_values_stability",
            stage="college",
            dimension="stability",
            signal_type="values",
            prompt="Securing a structured full-time role with clear mentorship and steady growth out of college is a priority for me.",
            helper_text="Compare structured corporate/engineering roles against early-stage startup risk.",
        ),
        AssessmentQuestion(
            id="col_values_income",
            stage="college",
            dimension="income",
            signal_type="values",
            prompt="Maximizing early-career compensation and rapid salary progression strongly shapes which roles I target.",
            helper_text="Be candid about how heavily entry CTC/stipend weighs in your decisions.",
        ),
        AssessmentQuestion(
            id="col_values_autonomy",
            stage="college",
            dimension="autonomy",
            signal_type="values",
            prompt="Having ownership over how I solve problems, flexible/remote options, and room to build side projects matters deeply.",
            helper_text="Think about day-to-day freedom versus tightly prescribed tasks.",
        ),
        AssessmentQuestion(
            id="col_values_impact",
            stage="college",
            dimension="impact",
            signal_type="values",
            prompt="Working on products, research, or services with measurable real-world benefit motivates me more than routine work.",
            helper_text="Consider healthcare, education, climate, accessibility, or high-utility tools.",
        ),
    ],
    "graduate": [
        # Interest (4)
        AssessmentQuestion(
            id="grad_interest_analytical",
            stage="graduate",
            dimension="analytical",
            signal_type="interest",
            prompt="I enjoy deep specialized investigation—such as rigorous research methodology, quantitative modeling, or systems optimization.",
            helper_text="Consider thesis/research depth, advanced analytics, or architectural decision-making.",
        ),
        AssessmentQuestion(
            id="grad_interest_creative",
            stage="graduate",
            dimension="creative",
            signal_type="interest",
            prompt="I am energized by formulating novel hypotheses, designing new product paradigms, or synthesizing original strategic frameworks.",
            helper_text="Think about innovation, R&D, product vision, or thought leadership.",
        ),
        AssessmentQuestion(
            id="grad_interest_social",
            stage="graduate",
            dimension="social",
            signal_type="interest",
            prompt="I enjoy leading cross-functional teams, aligning executive stakeholders, teaching, or mentoring early-career talent.",
            helper_text="Rate how much people leadership and collaboration drive your career satisfaction.",
        ),
        AssessmentQuestion(
            id="grad_interest_practical",
            stage="graduate",
            dimension="practical",
            signal_type="interest",
            prompt="I enjoy translating advanced domain knowledge into production systems, measurable business outcomes, or field deployments.",
            helper_text="Focus on applied execution versus purely abstract exploration.",
        ),
        # Efficacy (4)
        AssessmentQuestion(
            id="grad_efficacy_analytical",
            stage="graduate",
            dimension="analytical",
            signal_type="efficacy",
            prompt="I feel confident evaluating competing technical papers, datasets, or strategic trade-offs in an unfamiliar domain.",
            helper_text="Assess your readiness for senior-level or postgraduate analytical rigor.",
        ),
        AssessmentQuestion(
            id="grad_efficacy_creative",
            stage="graduate",
            dimension="creative",
            signal_type="efficacy",
            prompt="I feel confident defining an original direction when no proven playbook or benchmark exists yet.",
            helper_text="Think about pioneering new initiatives, research proposals, or product pivots.",
        ),
        AssessmentQuestion(
            id="grad_efficacy_social",
            stage="graduate",
            dimension="social",
            signal_type="efficacy",
            prompt="I can influence decisions, negotiate priorities, and resolve disagreements across diverse technical and non-technical teams.",
            helper_text="Consider leadership readiness in industry or academic collaborations.",
        ),
        AssessmentQuestion(
            id="grad_efficacy_practical",
            stage="graduate",
            dimension="practical",
            signal_type="efficacy",
            prompt="I feel confident scoping, executing, and delivering complex multi-month projects end-to-end.",
            helper_text="Reflect on closing the gap between strategy and reliable delivery.",
        ),
        # Values (4)
        AssessmentQuestion(
            id="grad_values_stability",
            stage="graduate",
            dimension="stability",
            signal_type="values",
            prompt="Long-term role durability, sustainable work-life balance, and predictable career progression are key priorities now.",
            helper_text="Consider how much stability matters during a career transition or specialization.",
        ),
        AssessmentQuestion(
            id="grad_values_income",
            stage="graduate",
            dimension="income",
            signal_type="values",
            prompt="Achieving top-quartile total compensation and strong financial upside for my specialized skills is a major driver.",
            helper_text="Includes salary, equity, or ROI on graduate study/upskilling.",
        ),
        AssessmentQuestion(
            id="grad_values_autonomy",
            stage="graduate",
            dimension="autonomy",
            signal_type="values",
            prompt="High decision-making autonomy—choosing my research/project focus, schedule, or consulting path—is non-negotiable.",
            helper_text="Think about independent ownership versus hierarchical management.",
        ),
        AssessmentQuestion(
            id="grad_values_impact",
            stage="graduate",
            dimension="impact",
            signal_type="values",
            prompt="Leaving a lasting, meaningful mark on my field, organization, or society guides my next career move.",
            helper_text="Consider long-horizon impact over short-term title changes.",
        ),
    ],
}

# Backwards-compatible alias for Class 10 baseline bank
SAMPLE_QUESTIONS: list[AssessmentQuestion] = STAGE_QUESTION_BANK["class_10"]


def _clamp_scores(scores: dict[str, float]) -> dict[str, float]:
    """Clamp all dimension score values into the normalized [0.0, 1.0] range."""
    clamped: dict[str, float] = {}
    for key, value in (scores or {}).items():
        if not isinstance(key, str) or not key.strip():
            continue
        try:
            numeric = float(value)
        except (TypeError, ValueError):
            numeric = 0.5
        if not math.isfinite(numeric):
            numeric = 0.5
        clamped[key.strip()] = round(max(0.0, min(1.0, numeric)), 4)
    return clamped


def _build_profile_summary(
    stage: str,
    interest: dict[str, float],
    efficacy: dict[str, float],
    values: dict[str, float],
    constraints: StudentConstraints,
) -> str:
    """Create a descriptive, non-judgmental SCCT profile summary."""
    stage_label = STAGE_LABELS.get(stage, stage.replace("_", " ").title())  # type: ignore[arg-type]
    top_interest = max(interest.items(), key=lambda x: x[1], default=("balanced", 0.5))[0]
    top_efficacy = max(efficacy.items(), key=lambda x: x[1], default=("balanced", 0.5))[0]
    top_value = max(values.items(), key=lambda x: x[1], default=("balanced", 0.5))[0]

    gap_dims = [
        dim
        for dim, int_score in interest.items()
        if int_score >= 0.65 and (int_score - efficacy.get(dim, 0.0)) >= 0.2
    ]
    budget_text = BUDGET_LABELS.get(constraints.budget_tier, constraints.budget_tier)

    base = (
        f"{stage_label} profile | Top interest: {top_interest.title()} | "
        f"Strongest confidence: {top_efficacy.title()} | Top value: {top_value.title()} | "
        f"Capacity: {constraints.weekly_hours} hrs/wk ({budget_text})."
    )
    if gap_dims:
        joined = ", ".join(d.title() for d in gap_dims)
        return (
            f"{base} Exploration note: curiosity in {joined} currently outpaces confidence—"
            "low-risk 30-minute micro-experiments can help test fit comfortably."
        )
    return base


@router.get("/questions", response_model=list[AssessmentQuestion])
def get_questions(stage: EducationStage = "class_10"):
    """Return stage-aware 3-signal assessment questions (Interest, Self-Efficacy, Values)."""
    return STAGE_QUESTION_BANK[stage]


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
    profile.interest_scores_json = _clamp_scores(payload.interest_scores)
    profile.efficacy_scores_json = _clamp_scores(payload.efficacy_scores)
    profile.values_scores_json = _clamp_scores(payload.values_scores)
    profile.reflections_json = [r.model_dump() for r in payload.reflections]
    profile.constraints_json = payload.constraints.model_dump()

    if "academic_marks" in payload.model_fields_set:
        profile.academic_marks_json = dict(payload.academic_marks)
    elif profile.academic_marks_json is None:
        profile.academic_marks_json = {}

    if "skills" in payload.model_fields_set:
        profile.skills_json = [s.strip() for s in payload.skills if s.strip()]
    elif profile.skills_json is None:
        profile.skills_json = []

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
    interest = dict(profile.interest_scores_json or {})
    efficacy = dict(profile.efficacy_scores_json or {})
    values = dict(profile.values_scores_json or {})

    raw_constraints = {
        k: v for k, v in (profile.constraints_json or {}).items() if v is not None
    }
    constraints = StudentConstraints(**raw_constraints)

    reflections = [
        ReflectionPrompt(**r)
        for r in (profile.reflections_json or [])
        if isinstance(r, dict) and "id" in r and "prompt" in r
    ]

    return StudentProfileOut(
        education_stage=profile.education_stage,  # type: ignore[arg-type]
        interest_scores=interest,
        efficacy_scores=efficacy,
        values_scores=values,
        reflections=reflections,
        constraints=constraints,
        academic_marks=dict(profile.academic_marks_json or {}),
        skills=list(profile.skills_json or []),
        profile_summary=_build_profile_summary(
            profile.education_stage,
            interest,
            efficacy,
            values,
            constraints,
        ),
        updated_at=profile.updated_at,
    )
