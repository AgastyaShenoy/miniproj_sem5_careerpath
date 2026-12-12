from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.models.models import StudentProfile, User
from app.schemas.schemas import TokenResponse, UserCreate, UserLogin, UserOut

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        name=payload.name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        education_stage=payload.education_stage,
    )
    db.add(user)
    db.flush()

    # Initialize an empty SCCT profile for the student
    profile = StudentProfile(
        user_id=user.id,
        education_stage=payload.education_stage,
        interest_scores_json={"analytical": 0.6, "creative": 0.5, "social": 0.5, "practical": 0.6},
        efficacy_scores_json={"analytical": 0.6, "creative": 0.5, "social": 0.5, "practical": 0.6},
        values_scores_json={"stability": 0.7, "income": 0.7, "autonomy": 0.6, "impact": 0.6},
        constraints_json={"weekly_hours": 8, "budget_tier": "free_only", "preferred_pace": "steady"},
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.email)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(user.id, user.email)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)
