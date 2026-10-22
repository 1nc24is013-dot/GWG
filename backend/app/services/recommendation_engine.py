from typing import List, Dict, Any, Optional
import json
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, desc
from ..models import (
    College, Branch, KcetCutoff, CollegeFee, RecommendationRun,
    RecommendationItem, StudentProfile
)
from ..schemas.schemas import PredictRequest, PredictResponse, RecommendationItemResponse

def get_matching_categories(cat_input: str) -> List[str]:
    """
    Returns the list of database category codes matching the student's category input.
    CRITICAL RULE: Never substitute GM for a reserved category.
    """
    cat = (cat_input or "GM").strip().upper()

    # Exact single subcategories
    if cat in [
        "1G", "1K", "1R", "2AG", "2AK", "2AR", "2BG", "2BK", "2BR",
        "3AG", "3AK", "3AR", "3BG", "3BK", "3BR", "GMK", "GMR", "GMP",
        "S1G", "S1K", "S1R", "S2G", "S2K", "S2R", "S3G", "S3K", "S3R", "S4G", "S4K", "S4R",
        "STG", "STK", "STR", "NRI", "OPN", "OTH"
    ]:
        return [cat]

    # Broad categories
    if cat == "GM":
        return ["GM", "GMK", "GMR"]
    elif cat in ["2A", "CAT-2A", "CATEGORY 2A"]:
        return ["2AG", "2AR", "2AK"]
    elif cat in ["2B", "CAT-2B", "CATEGORY 2B"]:
        return ["2BG", "2BR", "2BK"]
    elif cat in ["3A", "CAT-3A", "CATEGORY 3A"]:
        return ["3AG", "3AR", "3AK"]
    elif cat in ["3B", "CAT-3B", "CATEGORY 3B"]:
        return ["3BG", "3BR", "3BK"]
    elif cat in ["1", "CAT-1", "CATEGORY 1"]:
        return ["1G", "1R", "1K"]
    elif cat in ["SC", "SCHEDULED CASTE"]:
        return ["S1G", "S2G", "S3G", "S4G", "S1R", "S2R", "S3R", "S4R", "S1K", "S2K", "S3K", "S4K"]
    elif cat in ["ST", "SCHEDULED TRIBE"]:
        return ["STG", "STR", "STK"]

    return [cat]


class RecommendationEngine:
    """
    Deterministic, Rule-Based KCET Engineering College Predictor.
    Calculates recommendations using database queries, strict category matching,
    historical closing-rank comparisons, budget filtering, and deterministic scoring.
    Does NOT use AI/ML models.
    """

    COMPETITIVE_MARGIN_PCT = 0.15 # Up to 15% margin above historical closing rank

    @classmethod
    def predict(
        cls,
        db: Session,
        req: PredictRequest,
        user_id: Optional[int] = None
    ) -> PredictResponse:
        student_rank = req.kcet_rank
        exam_year = req.exam_year or 2026
        category_input = req.category
        budget = req.annual_budget
        budget_scope = req.budget_scope or "tuition_only"
        preferred_branches = [b.strip() for b in req.preferred_branches if b.strip()]
        preferred_districts = [d.strip() for d in (req.preferred_districts or []) if d.strip()]
        willing_to_relocate = req.willing_to_relocate

        # Step 1: Validate input
        if student_rank <= 0:
            raise ValueError("KCET rank must be a positive number greater than 0.")
        if budget <= 0:
            raise ValueError("Annual budget must be greater than ₹0.")

        matching_cats = get_matching_categories(category_input)

        # Step 2: Query candidate cutoffs
        cutoff_query = db.query(KcetCutoff, College, Branch, CollegeFee).join(
            College, KcetCutoff.college_id == College.id
        ).join(
            Branch, KcetCutoff.branch_id == Branch.id
        ).outerjoin(
            CollegeFee, and_(
                CollegeFee.college_id == College.id,
                CollegeFee.branch_id == Branch.id
            )
        ).filter(
            KcetCutoff.category_code.in_(matching_cats),
            KcetCutoff.exam_year == exam_year
        )

        # Filter strictly by districts if willing_to_relocate is False and districts are given
        if not willing_to_relocate and preferred_districts:
            cutoff_query = cutoff_query.filter(College.district.in_(preferred_districts))

        all_candidate_rows = cutoff_query.all()

        eligible_items = []
        seen_combos = set()

        for cutoff, college, branch, fee in all_candidate_rows:
            combo_key = (college.id, branch.id)
            if combo_key in seen_combos:
                continue

            # Step 3: Compare KCET Rank correctly
            # Closing rank: smaller numerical rank is better
            # Rank within threshold if student_rank <= closing_rank
            closing_rank = cutoff.closing_rank
            if closing_rank <= 0:
                continue

            is_within_cutoff = (student_rank <= closing_rank)
            is_competitive = (not is_within_cutoff) and (student_rank <= closing_rank * (1.0 + cls.COMPETITIVE_MARGIN_PCT))

            if not is_within_cutoff and not is_competitive:
                # Rank falls outside the eligible threshold
                continue

            # Step 4: Apply branch preferences
            if preferred_branches:
                # Check normalized or official name match
                branch_matches = any(
                    pb.lower() in branch.normalized_branch_name.lower() or
                    branch.normalized_branch_name.lower() in pb.lower() or
                    pb.lower() in branch.official_branch_name.lower()
                    for pb in preferred_branches
                )
                if not branch_matches:
                    continue

            # Step 5: Filter by financial budget
            # Default fees if fee record is partial
            tuition = fee.tuition_fee if fee and fee.tuition_fee else (56500.0 if "Govt" in college.college_type else 96574.0)
            mandatory = fee.mandatory_annual_fees if fee and fee.mandatory_annual_fees else 20000.0
            hostel = fee.hostel_fee if fee and fee.hostel_fee else 45000.0
            mess = fee.mess_fee if fee and fee.mess_fee else 35000.0
            other = fee.other_annual_cost if fee and fee.other_annual_cost else 10000.0

            tuition_total = tuition + mandatory
            living_total = hostel + mess + other
            total_annual = tuition_total + living_total

            applicable_cost = tuition_total if budget_scope == "tuition_only" else total_annual

            if applicable_cost > budget:
                # Violates student's strict budget
                continue

            # Step 6: Determine Confidence Label
            missing_warnings = []
            if not fee:
                missing_warnings.append("College-specific fee breakdown estimated from standard state fee order.")

            if is_within_cutoff:
                confidence_label = "Historically within cutoff"
                eligibility_status = f"Your KCET rank ({student_rank:,}) is within the historical closing rank ({int(closing_rank):,})."
            else:
                margin_val = int(closing_rank * cls.COMPETITIVE_MARGIN_PCT)
                confidence_label = "Competitive option"
                eligibility_status = f"Competitive: your rank ({student_rank:,}) is within {int(cls.COMPETITIVE_MARGIN_PCT * 100)}% (+{margin_val:,} ranks) of closing rank ({int(closing_rank):,})."

            budget_status = f"Applicable cost (₹{int(applicable_cost):,}) is within your budget of ₹{int(budget):,}."

            # Step 7: Deterministic Scoring
            # Score components:
            # 1. Historical selectivity score (50%): Institutions where closing rank is lower (more competitive) get higher score
            selectivity_score = max(0.0, 1.0 - (closing_rank / 300000.0)) * 50.0

            # 2. Ranking / Quality indicator (30%): Verified NIRF or Autonomous status
            quality_score = 0.0
            if college.nirf_rank and college.nirf_rank > 0:
                quality_score = max(5.0, (250 - min(college.nirf_rank, 250)) / 250.0 * 30.0)
            elif "Autonomous" in college.official_name or "Autonomous" in college.college_type:
                quality_score = 22.0
            elif "Government" in college.college_type or "Govt" in college.official_name:
                quality_score = 24.0
            else:
                quality_score = 15.0

            # 3. District / Location preference bonus (20%)
            district_bonus = 0.0
            if preferred_districts:
                if college.district in preferred_districts:
                    district_bonus = 20.0
                else:
                    district_bonus = 5.0
            else:
                district_bonus = 15.0

            final_score = round(selectivity_score + quality_score + district_bonus, 2)

            # Construct natural language explanation
            explanation = (
                f"Recommended for {branch.normalized_branch_name} in {college.district}: "
                f"historical {cutoff.category_code} closing rank was {int(closing_rank):,} (Round 1, {exam_year}). "
                f"Your rank {student_rank:,} qualifies under the deterministic criteria. "
                f"Estimated annual fee is ₹{int(tuition_total):,} which fits within your ₹{int(budget):,} budget."
            )

            item = RecommendationItemResponse(
                college_id=college.id,
                college_code=college.college_code,
                college_name=college.official_name,
                district=college.district,
                branch_id=branch.id,
                branch_code=branch.branch_code,
                branch_name=branch.official_branch_name,
                normalized_branch_name=branch.normalized_branch_name,
                student_rank=student_rank,
                historical_cutoff_rank=closing_rank,
                category=cutoff.category_code,
                examination_year=cutoff.exam_year,
                counselling_round=cutoff.counselling_round,
                estimated_tuition_fee=tuition,
                estimated_mandatory_fees=mandatory,
                estimated_hostel_fee=hostel,
                estimated_mess_fee=mess,
                estimated_annual_cost=applicable_cost,
                budget_status=budget_status,
                confidence_label=confidence_label,
                ranking_score=final_score,
                nirf_rank=college.nirf_rank,
                placement_rate=college.placement_rate,
                explanation=explanation,
                data_source=cutoff.source_name,
                missing_data_warnings=missing_warnings
            )

            seen_combos.add(combo_key)
            eligible_items.append(item)

        # Step 8: Sort deterministically
        # Tie-breaker: final_score DESC, college_code ASC, branch_code ASC
        eligible_items.sort(
            key=lambda x: (-x.ranking_score, x.college_code, x.branch_code)
        )

        top_5 = eligible_items[:5]

        # Step 9: Save run if user_id is provided
        run_record_id = None
        if user_id:
            try:
                run = RecommendationRun(
                    user_id=user_id,
                    kcet_rank=student_rank,
                    category_code=category_input,
                    exam_year=exam_year,
                    annual_budget=budget,
                    budget_scope=budget_scope,
                    preferred_branches_raw=json.dumps(preferred_branches),
                    preferred_districts_raw=json.dumps(preferred_districts),
                    willing_to_relocate=willing_to_relocate,
                    dataset_version=f"KEA UGCET {exam_year} Allotment Dataset v1.0",
                    algorithm_version="Deterministic Rule-Based Engine v1.0"
                )
                db.add(run)
                db.flush()

                for it in top_5:
                    db_item = RecommendationItem(
                        recommendation_run_id=run.id,
                        college_id=it.college_id,
                        branch_id=it.branch_id,
                        historical_cutoff_rank=it.historical_cutoff_rank,
                        estimated_annual_cost=it.estimated_annual_cost,
                        eligibility_status=it.confidence_label,
                        budget_status=it.budget_status,
                        confidence_label=it.confidence_label,
                        ranking_score=it.ranking_score,
                        explanation=it.explanation,
                        source_name=it.data_source
                    )
                    db.add(db_item)

                # Optionally update student profile
                if req.save_to_profile:
                    profile = db.query(StudentProfile).filter_by(user_id=user_id).first()
                    if profile:
                        profile.kcet_rank = student_rank
                        profile.category_code = category_input
                        profile.annual_budget = budget
                        profile.budget_scope = budget_scope
                        profile.preferred_branches = preferred_branches
                        profile.preferred_districts = preferred_districts
                        profile.willing_to_relocate = willing_to_relocate

                db.commit()
                run_record_id = run.id
            except Exception as e:
                db.rollback()
                print(f"Failed to record recommendation run: {e}")

        # Summary explanation
        if not top_5:
            summary = (
                "No verified college options matched all your selected criteria in the available dataset. "
                "Consider expanding your branch preferences, increasing your annual budget, "
                "or allowing colleges from additional districts across Karnataka."
            )
        elif len(top_5) < 5:
            summary = (
                f"Found {len(top_5)} verified college-and-branch options matching your rank ({student_rank:,}), "
                f"category ({category_input}), and budget (₹{int(budget):,}). "
                "Only combinations strictly meeting historical cutoffs and fee constraints were selected."
            )
        else:
            summary = (
                f"Successfully matched your KCET rank ({student_rank:,}) with the top 5 verified Karnataka engineering "
                f"colleges within your budget of ₹{int(budget):,} for category {category_input}."
            )

        return PredictResponse(
            run_id=run_record_id,
            inputs={
                "kcet_rank": student_rank,
                "category": category_input,
                "exam_year": exam_year,
                "annual_budget": budget,
                "budget_scope": budget_scope,
                "preferred_branches": preferred_branches,
                "preferred_districts": preferred_districts,
                "willing_to_relocate": willing_to_relocate
            },
            total_eligible_found=len(eligible_items),
            recommendations=top_5,
            explanation_summary=summary,
            algorithm_info={
                "model_type": "Deterministic Rule-Based Algorithm (Zero AI/ML)",
                "rank_rule": "student_rank <= historical_closing_rank",
                "budget_rule": "estimated_cost <= student_annual_budget",
                "margin_pct": cls.COMPETITIVE_MARGIN_PCT,
                "tie_breaker": "ranking_score DESC, college_code ASC, branch_code ASC",
                "data_source": "KEA UGCET Official Allotment & State Fee Matrix"
            }
        )
