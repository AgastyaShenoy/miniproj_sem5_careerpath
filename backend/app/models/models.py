from datetime import datetime, timezone
from sqlalchemy import JSON, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    education_stage: Mapped[str] = mapped_column(String(40), default="class_10", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    profile: Mapped["StudentProfile"] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    saved_options: Mapped[list["SavedOption"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    roadmaps: Mapped[list["RoadmapProgress"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )


class StudentProfile(Base):
    """Stores SCCT 3-signal profile: Interest, Self-Efficacy, Values, Reflections, and Barriers."""

    __tablename__ = "student_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, nullable=False)
    education_stage: Mapped[str] = mapped_column(String(40), default="class_10", nullable=False)

    # SCCT signals (normalized 0.0 - 1.0 per dimension)
    interest_scores_json: Mapped[dict] = mapped_column(JSON, default=dict)
    efficacy_scores_json: Mapped[dict] = mapped_column(JSON, default=dict)
    values_scores_json: Mapped[dict] = mapped_column(JSON, default=dict)

    # Structured reflection answers & practical constraints (budget, hours/week, location)
    reflections_json: Mapped[list] = mapped_column(JSON, default=list)
    constraints_json: Mapped[dict] = mapped_column(JSON, default=dict)
    academic_marks_json: Mapped[dict] = mapped_column(JSON, default=dict)
    skills_json: Mapped[list] = mapped_column(JSON, default=list)

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )

    user: Mapped["User"] = relationship(back_populates="profile")


class CareerOption(Base):
    """Stage-aware study paths and career roles with World-of-Work & Micro-Experiment data."""

    __tablename__ = "career_options"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    stage: Mapped[str] = mapped_column(String(40), index=True, nullable=False)
    category: Mapped[str] = mapped_column(String(80), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)

    world_of_work_json: Mapped[dict] = mapped_column(JSON, default=dict)
    micro_experiment_json: Mapped[dict] = mapped_column(JSON, default=dict)
    eligibility_json: Mapped[dict] = mapped_column(JSON, default=dict)
    target_profile_json: Mapped[dict] = mapped_column(JSON, default=dict)
    backup_paths_json: Mapped[list] = mapped_column(JSON, default=list)
    required_skills_json: Mapped[list] = mapped_column(JSON, default=list)


class SavedOption(Base):
    """Student's shortlisted options for CASVE side-by-side comparison."""

    __tablename__ = "saved_options"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True, nullable=False)
    option_id: Mapped[int] = mapped_column(ForeignKey("career_options.id"), nullable=False)
    notes: Mapped[str] = mapped_column(Text, default="")
    priority_rank: Mapped[int] = mapped_column(Integer, default=1)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    user: Mapped["User"] = relationship(back_populates="saved_options")
    option: Mapped["CareerOption"] = relationship()


class RoadmapProgress(Base):
    """Scaffolded DAG roadmap state including per-node completion and confidence check-ins."""

    __tablename__ = "roadmap_progress"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True, nullable=False)
    target_role_slug: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    nodes_json: Mapped[list] = mapped_column(JSON, default=list)
    edges_json: Mapped[list] = mapped_column(JSON, default=list)
    node_states_json: Mapped[dict] = mapped_column(JSON, default=dict)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )

    user: Mapped["User"] = relationship(back_populates="roadmaps")
