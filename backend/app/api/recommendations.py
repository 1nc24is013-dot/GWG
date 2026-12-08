import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from ..core.database import get_db
from ..models import User, RecommendationRun, RecommendationItem
from ..schemas.schemas import (
    PredictRequest, PredictResponse, RecommendationItemResponse,
    AIRecommendRequest, AIRecommendResponse,
)
from ..services.recommendation_engine import RecommendationEngine
from .deps import get_current_user_optional, get_current_user

router = APIRouter(prefix="/recommendations", tags=["College Recommendations"])

@router.post("/ai-recommend", response_model=AIRecommendResponse)
def ai_recommend_colleges(
    req: AIRecommendRequest,
    db: Session = Depends(get_db)
):
    try:
        return RecommendationEngine.ai_recommend(db=db, req=req)
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while generating AI college recommendations: {str(e)}"
        )

@router.post("/predict", response_model=PredictResponse)
def predict_colleges(
    req: PredictRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    user_id = current_user.id if current_user else None
    try:
        response = RecommendationEngine.predict(db=db, req=req, user_id=user_id)
        return response
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while calculating college recommendations: {str(e)}"
        )

@router.get("/history")
def get_prediction_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    runs = db.query(RecommendationRun).filter_by(user_id=current_user.id).order_by(
        desc(RecommendationRun.created_at)
    ).limit(15).all()

    results = []
    for r in runs:
        items = db.query(RecommendationItem).filter_by(recommendation_run_id=r.id).all()
        results.append({
            "id": r.id,
            "kcet_rank": r.kcet_rank,
            "category_code": r.category_code,
            "exam_year": r.exam_year,
            "annual_budget": r.annual_budget,
            "budget_scope": r.budget_scope,
            "preferred_branches": json.loads(r.preferred_branches_raw or "[]"),
            "preferred_districts": json.loads(r.preferred_districts_raw or "[]"),
            "dataset_version": r.dataset_version,
            "created_at": r.created_at,
            "items_count": len(items),
            "recommendations": [
                {
                    "college_name": it.college.official_name,
                    "college_code": it.college.college_code,
                    "branch_name": it.branch.normalized_branch_name,
                    "district": it.college.district,
                    "historical_cutoff_rank": it.historical_cutoff_rank,
                    "estimated_annual_cost": it.estimated_annual_cost,
                    "confidence_label": it.confidence_label,
                    "ranking_score": it.ranking_score,
                    "explanation": it.explanation
                }
                for it in items
            ]
        })

    return results

@router.get("/{run_id}")
def get_prediction_run(
    run_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    run = db.query(RecommendationRun).filter_by(id=run_id, user_id=current_user.id).first()
    if not run:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recommendation record not found.")

    items = db.query(RecommendationItem).filter_by(recommendation_run_id=run.id).all()
    return {
        "id": run.id,
        "kcet_rank": run.kcet_rank,
        "category_code": run.category_code,
        "exam_year": run.exam_year,
        "annual_budget": run.annual_budget,
        "budget_scope": run.budget_scope,
        "preferred_branches": json.loads(run.preferred_branches_raw or "[]"),
        "preferred_districts": json.loads(run.preferred_districts_raw or "[]"),
        "dataset_version": run.dataset_version,
        "created_at": run.created_at,
        "items": [
            {
                "college_id": it.college_id,
                "college_name": it.college.official_name,
                "college_code": it.college.college_code,
                "branch_id": it.branch_id,
                "branch_name": it.branch.normalized_branch_name,
                "district": it.college.district,
                "historical_cutoff_rank": it.historical_cutoff_rank,
                "estimated_annual_cost": it.estimated_annual_cost,
                "confidence_label": it.confidence_label,
                "ranking_score": it.ranking_score,
                "explanation": it.explanation,
                "data_source": it.source_name
            }
            for it in items
        ]
    }
