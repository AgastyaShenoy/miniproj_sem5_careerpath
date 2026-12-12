"""
Teammate 2 Ownership: World-of-Work Explorer & CASVE Decision Matrix (feat/explore-compare)
Base contract stubs are wired so the app runs end-to-end on Day 1.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import CareerOption, SavedOption, User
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


@router.get("", response_model=list[CareerOptionOut])
def list_options(
    stage: Optional[EducationStage] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """List World-of-Work career/study options filtered by stage or category."""
    query = db.query(CareerOption)
    if stage:
        query = query.filter(CareerOption.stage == stage)
    if category:
        query = query.filter(CareerOption.category == category)
    return [option_to_schema(opt) for opt in query.all()]


@router.get("/saved", response_model=list[SavedOptionOut])
def get_saved_options(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    saved = (
        db.query(SavedOption)
        .filter(SavedOption.user_id == current_user.id)
        .order_by(SavedOption.priority_rank.asc())
        .all()
    )
    return [
        SavedOptionOut(
            id=item.id,
            option=option_to_schema(item.option),
            notes=item.notes,
            priority_rank=item.priority_rank,
        )
        for item in saved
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
        notes=item.notes,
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
    """Return CASVE side-by-side decision matrix for the student's saved options."""
    saved = db.query(SavedOption).filter(SavedOption.user_id == current_user.id).all()
    items = [
        CASVECompareItem(
            option=option_to_schema(s.option),
            fit_score=82.0,
            difficulty_level="Moderate-High",
            cost_barrier=s.option.target_profile_json.get("cost_tier", "free_only"),
            backup_flexibility=f"{len(s.option.backup_paths_json or [])} pivot paths",
            notes=s.notes,
        )
        for s in saved
    ]
    return CASVECompareResponse(items=items)
