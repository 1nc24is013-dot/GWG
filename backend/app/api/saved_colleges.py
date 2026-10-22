from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from ..core.database import get_db
from ..models import User, SavedCollege, College, Branch, CollegeFee
from ..schemas.schemas import SavedCollegeCreate, SavedCollegeItem
from .deps import get_current_user

router = APIRouter(prefix="/saved-colleges", tags=["Saved Colleges"])

@router.get("", response_model=List[SavedCollegeItem])
def list_saved_colleges(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved = db.query(SavedCollege).filter_by(user_id=current_user.id).order_by(
        desc(SavedCollege.created_at)
    ).all()

    results = []
    for s in saved:
        fee = db.query(CollegeFee).filter_by(college_id=s.college_id, branch_id=s.branch_id).first()
        if not fee:
            fee = db.query(CollegeFee).filter_by(college_id=s.college_id).first()

        govt_fee = fee.tuition_fee if fee else (56500.0 if "Govt" in s.college.official_name else 96574.0)

        results.append(
            SavedCollegeItem(
                id=s.id,
                college_id=s.college.id,
                college_code=s.college.college_code,
                college_name=s.college.official_name,
                district=s.college.district,
                branch_id=s.branch.id,
                branch_code=s.branch.branch_code,
                branch_name=s.branch.normalized_branch_name,
                govt_fee=govt_fee,
                notes=s.notes,
                created_at=s.created_at
            )
        )
    return results

@router.post("", response_model=SavedCollegeItem)
def save_college(
    req: SavedCollegeCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if already saved
    existing = db.query(SavedCollege).filter_by(
        user_id=current_user.id,
        college_id=req.college_id,
        branch_id=req.branch_id
    ).first()

    if existing:
        existing.notes = req.notes
        db.commit()
        db.refresh(existing)
        target = existing
    else:
        new_save = SavedCollege(
            user_id=current_user.id,
            college_id=req.college_id,
            branch_id=req.branch_id,
            notes=req.notes
        )
        db.add(new_save)
        db.commit()
        db.refresh(new_save)
        target = new_save

    fee = db.query(CollegeFee).filter_by(college_id=target.college_id, branch_id=target.branch_id).first()
    govt_fee = fee.tuition_fee if fee else 96574.0

    return SavedCollegeItem(
        id=target.id,
        college_id=target.college.id,
        college_code=target.college.college_code,
        college_name=target.college.official_name,
        district=target.college.district,
        branch_id=target.branch.id,
        branch_code=target.branch.branch_code,
        branch_name=target.branch.normalized_branch_name,
        govt_fee=govt_fee,
        notes=target.notes,
        created_at=target.created_at
    )

@router.delete("/{saved_id}")
def delete_saved_college(
    saved_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(SavedCollege).filter_by(id=saved_id, user_id=current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Saved college entry not found.")
    db.delete(item)
    db.commit()
    return {"success": True, "message": "College removed from saved list."}
