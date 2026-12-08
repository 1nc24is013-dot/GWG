from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..models import Branch, Category, College
from ..services.recommendation_engine import RecommendationEngine

router = APIRouter(tags=["Metadata"])

_CANONICAL_DISPLAY_DISTRICT = {
    "bangalore": "Bengaluru Urban",
    "bangalore urban": "Bengaluru Urban",
    "bengaluru": "Bengaluru Urban",
    "bengaluru urban": "Bengaluru Urban",
    "belgaum": "Belagavi",
    "belagavi": "Belagavi",
    "mysore": "Mysuru",
    "mysuru": "Mysuru",
    "tumkur": "Tumakuru",
    "tumakuru": "Tumakuru",
    "bijapur": "Vijayapura",
    "vijayapura": "Vijayapura",
    "kalaburagi (gulbarga)": "Kalaburagi",
    "kalaburagi": "Kalaburagi",
    "gulbarga": "Kalaburagi",
    "mangalore (bantwal)": "Dakshina Kannada",
    "mangalore": "Dakshina Kannada",
    "dakshina kannada": "Dakshina Kannada",
    "bhatkal": "Uttara Kannada",
    "uttara kannada": "Uttara Kannada",
    "chickballapur": "Chikkaballapura",
    "chikkaballapur": "Chikkaballapura",
    "chikkaballapura": "Chikkaballapura",
}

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
    colleges = db.query(College.district, College.address, College.official_name).all()
    unique_districts = set()
    for d, addr, name in colleges:
        eff = RecommendationEngine._resolve_effective_district(d, addr, name)
        if not eff or eff == "Karnataka":
            continue
        canonical = _CANONICAL_DISPLAY_DISTRICT.get(eff.strip().lower(), eff.strip())
        unique_districts.add(canonical)
    return sorted(unique_districts)
