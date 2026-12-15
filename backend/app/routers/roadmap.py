"""
Teammate 3 Ownership: Adaptive Skill-Gap & Scaffolded DAG Roadmap (feat/roadmap-dag)

Endpoints (paths assume the app mounts this router under /api/v1):
    GET  /api/v1/roadmap/roles         Roles for the frontend dropdown
    GET  /api/v1/roadmap/{role_slug}   Skill gap plus scaffolded DAG
    POST /api/v1/roadmap/check-in      Save a milestone check-in, return the refreshed DAG

Design notes:
    * `required_skills_json` is a flat list, so it is treated as ordered from most basic to
      most advanced, and the prerequisite DAG is derived from that order.
    * `matched_skills` and `readiness_score` reflect the student's profile skills only.
      Completing a milestone unlocks downstream nodes but does not change readiness.
    * Locking is advisory (soft DAG): check-ins on locked milestones are accepted.
    * State is persisted in `RoadmapProgress.node_states_json`; no migration is needed.
"""
from threading import Lock
from typing import Optional
from urllib.parse import quote_plus

from fastapi import APIRouter, Depends, HTTPException
from pydantic import AliasChoices, BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, get_optional_user
from app.models.models import CareerOption, RoadmapProgress, StudentProfile, User
from app.schemas.schemas import (
    RemediationResource,
    RoadmapEdge,
    RoadmapNode,
    RoadmapResponse,
)

router = APIRouter(prefix="/roadmap", tags=["Skill-Gap & DAG Roadmap (Teammate 3)"])

# Used only for unauthenticated visitors.
DEFAULT_GUEST_SKILLS = ["Communication", "Problem Solving", "Basic Computer Skills"]
DEFAULT_ROLE_SKILLS = ["Foundations", "Core Practice", "Capstone Project"]
TIER_HOURS = {"foundational": 8, "core": 14, "advanced": 20}
LOW_CONFIDENCE_THRESHOLD = 2

# Serializes read-modify-write of the JSON state column within one process.
_write_lock = Lock()


# ---------------------------------------------------------------------------
# Router-local schemas (supersets of the shared contracts)
# ---------------------------------------------------------------------------
class RoleSummary(BaseModel):
    slug: str
    title: str
    stage: str
    category: str


class LearningResource(BaseModel):
    title: str
    type: str
    url: str


class AdaptiveRemediation(RemediationResource):
    type: str
    estimated_minutes: int
    practice_prompt: str
    target_skill: str


class DagNode(RoadmapNode):
    difficulty_tier: str
    dependencies: list[str] = Field(default_factory=list)
    parent_ids: list[str] = Field(default_factory=list)
    primary_resource: LearningResource
    unlocked: bool = False
    confidence: Optional[int] = Field(default=None, ge=1, le=5)
    remediation: Optional[AdaptiveRemediation] = None


class DagRoadmapResponse(RoadmapResponse):
    role_slug: str
    readiness_score: int = Field(ge=0, le=100)
    nodes: list[DagNode]
    available_roles: list[RoleSummary]


class CheckInRequest(BaseModel):
    """Accepts the new field names and the original MilestoneCheckInRequest names."""

    model_config = ConfigDict(populate_by_name=True)

    role_slug: str = Field(
        min_length=1,
        max_length=100,
        validation_alias=AliasChoices("role_slug", "target_role_slug"),
    )
    milestone_id: str = Field(
        min_length=1,
        max_length=100,
        validation_alias=AliasChoices("milestone_id", "node_id"),
    )
    completed: bool
    confidence: int = Field(
        ge=1,
        le=5,
        validation_alias=AliasChoices("confidence", "confidence_rating"),
    )


class CheckInResponse(BaseModel):
    saved: bool
    needs_remediation: bool
    remediation: Optional[AdaptiveRemediation] = None
    milestone: DagNode
    roadmap: DagRoadmapResponse


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _normalize(skill: str) -> str:
    return " ".join(skill.split()).casefold()


def _required_skills(option: CareerOption) -> list[str]:
    """Clean and de-duplicate the role's skills while preserving their order."""
    unique: dict[str, str] = {}
    for raw in option.required_skills_json or []:
        label = str(raw).strip()
        if label:
            unique.setdefault(_normalize(label), label)
    return list(unique.values()) or list(DEFAULT_ROLE_SKILLS)


def _get_option(db: Session, role_slug: str) -> CareerOption:
    option = db.query(CareerOption).filter(CareerOption.slug == role_slug).first()
    if not option:
        raise HTTPException(status_code=404, detail="Target role/option not found")
    return option


def _available_roles(db: Session) -> list[RoleSummary]:
    options = db.query(CareerOption).order_by(CareerOption.title).all()
    return [
        RoleSummary(slug=o.slug, title=o.title, stage=o.stage, category=o.category)
        for o in options
    ]


def _load_user_skills(db: Session, user: Optional[User]) -> set[str]:
    if user is None:
        return {_normalize(s) for s in DEFAULT_GUEST_SKILLS}
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
    if not profile:
        return set()
    return {_normalize(str(s)) for s in (profile.skills_json or [])}


def _progress_query(db: Session, user_id: int, role_slug: str):
    return (
        db.query(RoadmapProgress)
        .filter(
            RoadmapProgress.user_id == user_id,
            RoadmapProgress.target_role_slug == role_slug,
        )
        .order_by(RoadmapProgress.id)
    )


def _dag_layout(count: int) -> list[tuple[str, list[int]]]:
    """Return (tier, parent indexes) per skill. Parents always precede their children."""
    foundation_count = 1 if count <= 4 else 2
    advanced_count = 0 if count == 1 else (1 if count <= 6 else 2)
    foundations = list(range(min(foundation_count, count)))
    cores = list(range(len(foundations), count - advanced_count))

    layout: list[tuple[str, list[int]]] = [("foundational", []) for _ in foundations]
    for position, _ in enumerate(cores):
        layout.append(("core", [foundations[position % len(foundations)]]))
    for position in range(advanced_count):
        parents = cores[position::advanced_count] or foundations
        layout.append(("advanced", list(parents)))
    return layout


def _search_url(query: str) -> str:
    return f"https://www.google.com/search?q={quote_plus(query)}"


def _build_remediation(
    node_title: str,
    role_title: str,
    confidence: int,
    completed: bool,
    parents: list[DagNode],
    matched_keys: set[str],
) -> AdaptiveRemediation:
    """Pick a bridge resource aimed at the weakest prerequisite of a milestone."""
    unmet = [
        p for p in parents
        if not p.completed and _normalize(p.title) not in matched_keys
    ]
    if unmet:
        target = unmet[0].title
        gap = f"the prerequisite '{target}' is not yet covered"
    elif parents:
        # Unrated parents rank in the middle so a clearly weak rating wins.
        target = min(parents, key=lambda p: p.confidence or 3).title
        gap = f"a refresher on the prerequisite '{target}' should steady the base"
    else:
        target = node_title
        gap = f"the basics of '{target}' need another, smaller pass"

    if confidence == 1:
        kind, resource_type, minutes = "Concept Primer", "article", 20
        query = f"{target} beginner explanation with examples"
        prompt = (
            f"1) Read one beginner explanation of {target}. "
            f"2) Write its three key ideas in your own words. "
            f"3) Note one question you still have, then look up the answer. "
            f"4) Explain how {target} supports {node_title}."
        )
    elif completed:
        kind, resource_type, minutes = "Micro-Lab", "mini_project", 45
        query = f"{target} small hands-on project for beginners"
        prompt = (
            f"1) Build or solve one very small task that uses {target}. "
            f"2) Change one requirement and redo it without copying. "
            f"3) Write down where you got stuck and how you fixed it. "
            f"4) Apply the same step to {node_title}."
        )
    else:
        kind, resource_type, minutes = "Guided Exercise", "mini_project", 30
        query = f"{target} guided practice exercise"
        prompt = (
            f"1) Follow one worked example of {target}. "
            f"2) Repeat it from memory. "
            f"3) Try one variation on your own. "
            f"4) Return to {node_title} and attempt its first task."
        )

    return AdaptiveRemediation(
        title=f"{kind}: {target}",
        type=kind,
        resource_type=resource_type,  # type: ignore[arg-type]
        url=_search_url(query),
        reason=(
            f"You rated '{node_title}' {confidence}/5 on the {role_title} path, "
            f"and {gap}."
        ),
        estimated_minutes=minutes,
        practice_prompt=prompt,
        target_skill=target,
    )


def _build_roadmap(
    option: CareerOption,
    user_skills: set[str],
    node_states: dict,
    roles: list[RoleSummary],
) -> DagRoadmapResponse:
    required = _required_skills(option)
    matched = [s for s in required if _normalize(s) in user_skills]
    missing = [s for s in required if _normalize(s) not in user_skills]
    matched_keys = {_normalize(s) for s in matched}
    readiness = round(len(matched) * 100 / len(required))

    nodes: list[DagNode] = []
    edges: list[RoadmapEdge] = []

    for index, (skill, (tier, parent_indexes)) in enumerate(
        zip(required, _dag_layout(len(required)))
    ):
        node_id = f"node-{index + 1}"
        parents = [nodes[i] for i in parent_indexes]
        parent_ids = [p.id for p in parents]

        state = node_states.get(node_id)
        if not isinstance(state, dict):
            state = {}
        # Discard state saved for a different skill if the role's skill list changed.
        if state.get("skill") and _normalize(state["skill"]) != _normalize(skill):
            state = {}

        completed = bool(state.get("completed", False))
        confidence = state.get("confidence_rating")
        if not isinstance(confidence, int) or not 1 <= confidence <= 5:
            confidence = None

        remediation = None
        if confidence is not None and confidence <= LOW_CONFIDENCE_THRESHOLD:
            remediation = _build_remediation(
                skill, option.title, confidence, completed, parents, matched_keys
            )

        nodes.append(
            DagNode(
                id=node_id,
                title=skill,
                tier=tier,  # type: ignore[arg-type]
                difficulty_tier=tier,
                estimated_hours=TIER_HOURS[tier],
                description=f"Build practical mastery in {skill} for {option.title}.",
                resources=[f"Free Starter Guide: {skill}", f"Mini-Task: Apply {skill}"],
                primary_resource=LearningResource(
                    title=f"Free Starter Guide: {skill}",
                    type="article",
                    url=_search_url(f"{skill} free beginner guide"),
                ),
                dependencies=parent_ids,
                parent_ids=parent_ids,
                completed=completed,
                confidence=confidence,
                confidence_rating=confidence,
                unlocked=all(
                    p.completed or _normalize(p.title) in matched_keys for p in parents
                ),
                needs_remediation=remediation is not None,
                remediation=remediation,
            )
        )
        edges.extend(
            RoadmapEdge(id=f"edge-{parent_id}-{node_id}", source=parent_id, target=node_id)
            for parent_id in parent_ids
        )

    return DagRoadmapResponse(
        role_slug=option.slug,
        target_role_slug=option.slug,
        target_role_title=option.title,
        readiness_score=readiness,
        skill_gap_index=float(readiness),
        matched_skills=matched,
        missing_skills=missing,
        nodes=nodes,
        edges=edges,
        available_roles=roles,
    )


# ---------------------------------------------------------------------------
# Routes ("/roles" must stay above "/{role_slug}")
# ---------------------------------------------------------------------------
@router.get("/roles", response_model=list[RoleSummary])
def list_roles(db: Session = Depends(get_db)):
    """List the target roles available in the roadmap dropdown."""
    return _available_roles(db)


@router.get("/{role_slug}", response_model=DagRoadmapResponse)
def get_roadmap(
    role_slug: str,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Return the skill-gap summary and scaffolded DAG roadmap for a target role."""
    option = _get_option(db, role_slug)

    node_states: dict = {}
    if current_user:
        progress = _progress_query(db, current_user.id, role_slug).first()
        if progress:
            node_states = progress.node_states_json or {}

    return _build_roadmap(
        option,
        _load_user_skills(db, current_user),
        node_states,
        _available_roles(db),
    )


@router.post("/check-in", response_model=CheckInResponse)
def milestone_check_in(
    payload: CheckInRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Record completion and confidence (1-5), then return the refreshed DAG."""
    option = _get_option(db, payload.role_slug)
    skill_by_id = {
        f"node-{index + 1}": skill
        for index, skill in enumerate(_required_skills(option))
    }
    if payload.milestone_id not in skill_by_id:
        raise HTTPException(status_code=404, detail="Milestone not found for this role")

    user_id = current_user.id
    user_skills = _load_user_skills(db, current_user)
    roles = _available_roles(db)

    with _write_lock:
        progress = (
            _progress_query(db, user_id, payload.role_slug)
            .with_for_update()
            .populate_existing()
            .first()
        )
        if not progress:
            progress = RoadmapProgress(
                user_id=user_id,
                target_role_slug=payload.role_slug,
                node_states_json={},
            )
            db.add(progress)

        # Assign a new dict so SQLAlchemy detects the JSON change.
        states = dict(progress.node_states_json or {})
        states[payload.milestone_id] = {
            "skill": skill_by_id[payload.milestone_id],
            "completed": payload.completed,
            "confidence_rating": payload.confidence,
        }

        roadmap = _build_roadmap(option, user_skills, states, roles)

        progress.node_states_json = states
        progress.nodes_json = [node.model_dump(mode="json") for node in roadmap.nodes]
        progress.edges_json = [edge.model_dump(mode="json") for edge in roadmap.edges]
        db.commit()

    milestone = next(node for node in roadmap.nodes if node.id == payload.milestone_id)
    return CheckInResponse(
        saved=True,
        needs_remediation=milestone.needs_remediation,
        remediation=milestone.remediation,
        milestone=milestone,
        roadmap=roadmap,
    )