"""
Teammate 3 Ownership: Adaptive Skill-Gap & Scaffolded DAG Roadmap (feat/roadmap-dag)
Base contract stubs are wired so the app runs end-to-end on Day 1.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, get_optional_user
from app.models.models import CareerOption, RoadmapProgress, StudentProfile, User
from app.schemas.schemas import (
    MilestoneCheckInRequest,
    RemediationResource,
    RoadmapEdge,
    RoadmapNode,
    RoadmapResponse,
)

router = APIRouter(prefix="/roadmap", tags=["Skill-Gap & DAG Roadmap (Teammate 3)"])


def _build_default_nodes(option: CareerOption) -> tuple[list[RoadmapNode], list[RoadmapEdge]]:
    skills = option.required_skills_json or ["Foundations", "Core Practice", "Capstone Project"]
    nodes: list[RoadmapNode] = []
    edges: list[RoadmapEdge] = []
    for idx, skill in enumerate(skills):
        tier = "foundational" if idx == 0 else ("core" if idx < len(skills) - 1 else "advanced")
        node_id = f"node-{idx + 1}"
        nodes.append(
            RoadmapNode(
                id=node_id,
                title=skill,
                tier=tier,  # type: ignore[arg-type]
                estimated_hours=8 + idx * 4,
                description=f"Build practical mastery in {skill} for {option.title}.",
                resources=[f"Free Starter Guide: {skill}", f"Mini-Task: Apply {skill}"],
            )
        )
        if idx > 0:
            edges.append(RoadmapEdge(id=f"edge-{idx}", source=f"node-{idx}", target=node_id))
    return nodes, edges


@router.get("/{role_slug}", response_model=RoadmapResponse)
def get_roadmap(
    role_slug: str,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Return skill-gap summary and scaffolded DAG roadmap for a target option/role."""
    option = db.query(CareerOption).filter(CareerOption.slug == role_slug).first()
    if not option:
        raise HTTPException(status_code=404, detail="Target role/option not found")

    user_skills: set[str] = set()
    node_states: dict = {}
    if current_user:
        profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
        if profile and profile.skills_json:
            user_skills = {s.lower() for s in profile.skills_json}
        progress = (
            db.query(RoadmapProgress)
            .filter(RoadmapProgress.user_id == current_user.id, RoadmapProgress.target_role_slug == role_slug)
            .first()
        )
        if progress:
            node_states = progress.node_states_json or {}

    required = option.required_skills_json or []
    matched = [s for s in required if s.lower() in user_skills]
    missing = [s for s in required if s.lower() not in user_skills]
    readiness = round((len(matched) / max(1, len(required))) * 100, 1)

    nodes, edges = _build_default_nodes(option)
    for node in nodes:
        state = node_states.get(node.id, {})
        node.completed = bool(state.get("completed", False))
        node.confidence_rating = state.get("confidence_rating")
        if node.confidence_rating is not None and node.confidence_rating <= 2:
            node.needs_remediation = True
            node.remediation = RemediationResource(
                title=f"Foundational Bridge: {node.title} Basics",
                resource_type="mini_project",
                url="https://www.khanacademy.org",
                reason="Confidence check-in was low (<=2/5); review this gentler bridge step first.",
            )

    return RoadmapResponse(
        target_role_slug=option.slug,
        target_role_title=option.title,
        skill_gap_index=readiness,
        matched_skills=matched,
        missing_skills=missing,
        nodes=nodes,
        edges=edges,
    )


@router.post("/check-in")
def milestone_check_in(
    payload: MilestoneCheckInRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Record milestone completion and SCCT confidence (1-5); triggers soft-DAG remediation if <=2."""
    progress = (
        db.query(RoadmapProgress)
        .filter(
            RoadmapProgress.user_id == current_user.id,
            RoadmapProgress.target_role_slug == payload.target_role_slug,
        )
        .first()
    )
    if not progress:
        progress = RoadmapProgress(
            user_id=current_user.id,
            target_role_slug=payload.target_role_slug,
            node_states_json={},
        )
        db.add(progress)

    states = dict(progress.node_states_json or {})
    states[payload.node_id] = {
        "completed": payload.completed,
        "confidence_rating": payload.confidence_rating,
    }
    progress.node_states_json = states
    db.commit()

    return {
        "saved": True,
        "needs_remediation": payload.confidence_rating <= 2,
    }
