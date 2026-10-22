from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import distinct
from ..core.database import get_db
from ..models import Branch, Category, College

router = APIRouter(tags=["Metadata"])

@router.get("/branches")
def get_branches(db: Session = Depends(get_db)):
    branches = db.query(Branch).order_by(Branch.normalized_branch_name.asc()).all()
    # Unique normalized branch names
    seen = set()
    result = []
    for b in branches:
        if b.normalized_branch_name not in seen:
            seen.add(b.normalized_branch_name)
            result.append({
                "id": b.id,
                "branch_code": b.branch_code,
                "normalized_name": b.normalized_branch_name,
                "official_name": b.official_branch_name
            })
    return result

@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    cats = db.query(Category).order_by(Category.id.asc()).all()
    return [
        {
            "id": c.id,
            "category_code": c.category_code,
            "category_name": c.category_name,
            "description": c.description,
            "applicable_exam_year": c.applicable_exam_year
        }
        for c in cats
    ]

@router.get("/districts")
def get_districts(db: Session = Depends(get_db)):
    raw = db.query(distinct(College.district)).order_by(College.district.asc()).all()
    return [d[0] for d in raw if d[0] and d[0] != "Karnataka"]
