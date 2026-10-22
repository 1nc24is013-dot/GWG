from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..models import User, StudentProfile
from ..schemas.schemas import StudentProfileUpdateRequest, StudentProfileResponse
from .deps import get_current_user

router = APIRouter(prefix="/profile", tags=["Student Profile"])

@router.get("", response_model=StudentProfileResponse)
def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter_by(user_id=current_user.id).first()
    if not profile:
        profile = StudentProfile(
            user_id=current_user.id,
            puc_completion_year=2026,
            kcet_exam_year=2026,
            category_code="GM",
            annual_budget=100000.0,
            budget_scope="tuition_only",
            willing_to_relocate=True
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return StudentProfileResponse(
        id=profile.id,
        user_id=profile.user_id,
        puc_completion_year=profile.puc_completion_year,
        kcet_rank=profile.kcet_rank,
        kcet_exam_year=profile.kcet_exam_year,
        category_code=profile.category_code,
        annual_budget=profile.annual_budget,
        budget_scope=profile.budget_scope,
        preferred_branches=profile.preferred_branches,
        preferred_districts=profile.preferred_districts,
        willing_to_relocate=profile.willing_to_relocate,
        updated_at=profile.updated_at
    )

@router.put("", response_model=StudentProfileResponse)
def update_profile(
    req: StudentProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter_by(user_id=current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    profile.puc_completion_year = req.puc_completion_year
    profile.kcet_rank = req.kcet_rank
    profile.kcet_exam_year = req.kcet_exam_year or 2026
    profile.category_code = req.category_code
    profile.annual_budget = req.annual_budget
    profile.budget_scope = req.budget_scope
    profile.preferred_branches = req.preferred_branches
    profile.preferred_districts = req.preferred_districts
    profile.willing_to_relocate = req.willing_to_relocate

    db.commit()
    db.refresh(profile)

    return StudentProfileResponse(
        id=profile.id,
        user_id=profile.user_id,
        puc_completion_year=profile.puc_completion_year,
        kcet_rank=profile.kcet_rank,
        kcet_exam_year=profile.kcet_exam_year,
        category_code=profile.category_code,
        annual_budget=profile.annual_budget,
        budget_scope=profile.budget_scope,
        preferred_branches=profile.preferred_branches,
        preferred_districts=profile.preferred_districts,
        willing_to_relocate=profile.willing_to_relocate,
        updated_at=profile.updated_at
    )
