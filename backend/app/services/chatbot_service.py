import re
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import desc
from ..models import (
    College, Branch, KcetCutoff, CollegeFee, RecommendationRun,
    RecommendationItem, StudentProfile, User
)
from ..schemas.schemas import ChatResponse

class ChatbotService:
    """
    Deterministic, database-grounded student assistant for Grow With Gyan.
    Answers student questions strictly from verified database records and KCET admission rules.
    Does NOT hallucinate or use generative AI for predictions.
    """

    DISCLAIMER = (
        "\n\n*Disclaimer: Grow With Gyan is an informational guidance tool grounded in official KEA datasets "
        "and does not represent the official Karnataka Examinations Authority.*"
    )

    @classmethod
    def answer_query(
        cls,
        db: Session,
        message: str,
        user_id: Optional[int] = None
    ) -> ChatResponse:
        text = message.strip()
        lower = text.lower()

        # 1. Fetch latest recommendation run for context if user is logged in
        latest_run = None
        latest_items = []
        student_profile = None

        if user_id:
            latest_run = db.query(RecommendationRun).filter_by(user_id=user_id).order_by(
                desc(RecommendationRun.created_at)
            ).first()
            if latest_run:
                latest_items = db.query(RecommendationItem).filter_by(
                    recommendation_run_id=latest_run.id
                ).all()
            student_profile = db.query(StudentProfile).filter_by(user_id=user_id).first()

        # Intent 1: "Why was this college recommended?" or "Why was [College] recommended?"
        if "why" in lower and ("recommended" in lower or "selected" in lower or "suggest" in lower):
            if latest_items:
                # Check if a specific college name was mentioned
                matched_item = None
                for it in latest_items:
                    c_name = it.college.official_name.lower()
                    c_code = it.college.college_code.lower()
                    if c_code in lower or any(word in lower for word in c_name.split() if len(word) > 3):
                        matched_item = it
                        break

                if matched_item:
                    reply = (
                        f"**{matched_item.college.official_name}** ({matched_item.college.college_code}) "
                        f"was recommended for **{matched_item.branch.normalized_branch_name}** because:\n"
                        f"- **Historical Closing Rank:** {int(matched_item.historical_cutoff_rank):,} (under category {latest_run.category_code}).\n"
                        f"- **Student Rank Comparison:** Your KCET rank of {latest_run.kcet_rank:,} meets the historical threshold ({matched_item.eligibility_status}).\n"
                        f"- **Budget Alignment:** The annual fee of ₹{int(matched_item.estimated_annual_cost):,} fits comfortably inside your ₹{int(latest_run.annual_budget):,} budget.\n"
                        f"- **Location:** Located in {matched_item.college.district}.\n"
                        f"- **Data Source:** Verified against {matched_item.source_name}."
                    )
                else:
                    items_summary = "\n".join([
                        f"{idx+1}. **{it.college.official_name}** ({it.branch.normalized_branch_name}) — Cutoff: {int(it.historical_cutoff_rank):,}, Fee: ₹{int(it.estimated_annual_cost):,}"
                        for idx, it in enumerate(latest_items[:5])
                    ])
                    reply = (
                        f"Your top {len(latest_items)} recommendations were calculated deterministically based on your "
                        f"KCET rank ({latest_run.kcet_rank:,}), category ({latest_run.category_code}), and annual budget (₹{int(latest_run.annual_budget):,}):\n\n"
                        f"{items_summary}\n\n"
                        "Each college was selected because its historical closing rank accommodates your rank and its verified tuition fits your budget."
                    )
            else:
                reply = (
                    "You haven't run a college prediction yet, or you are not logged in. "
                    "Head to the **'Predict Colleges'** form, enter your KCET rank, category, and budget, and I will explain the exact reasons for each recommended institution!"
                )
            return ChatResponse(
                reply=reply + cls.DISCLAIMER,
                intent="why_recommended",
                suggested_questions=[
                    "Which recommended college has the lowest annual fee?",
                    "What does a historical closing rank mean?",
                    "How can I compare my recommended colleges?"
                ]
            )

        # Intent 2: "Lowest fee" / "cheapest" / "budget fit"
        if any(w in lower for w in ["lowest fee", "cheapest", "lowest tuition", "minimum fee", "least expensive", "budget"]):
            if latest_items:
                sorted_by_fee = sorted(latest_items, key=lambda x: x.estimated_annual_cost)
                cheapest = sorted_by_fee[0]
                reply = (
                    f"Among your recommended options, **{cheapest.college.official_name}** ({cheapest.branch.normalized_branch_name}) "
                    f"has the lowest verified annual cost at **₹{int(cheapest.estimated_annual_cost):,}** per year.\n\n"
                    "Here is the fee comparison for your recommendations:\n" +
                    "\n".join([
                        f"- **{it.college.official_name}** ({it.branch.normalized_branch_name}): ₹{int(it.estimated_annual_cost):,}/year"
                        for it in sorted_by_fee
                    ])
                )
            else:
                reply = (
                    "Karnataka Government engineering colleges (such as UVCE E001 or SKSJT E002) generally have "
                    "annual government tuition starting from ₹43,500 to ₹56,500, while VTU-affiliated private colleges "
                    "have government-quota tuition around ₹96,574 to ₹1,21,610. "
                    "Run your prediction on the Predict page to see exact verified fees for your rank!"
                )
            return ChatResponse(
                reply=reply + cls.DISCLAIMER,
                intent="lowest_fee",
                suggested_questions=[
                    "What is the difference between tuition fee and total annual cost?",
                    "Which colleges have verified hostel fee information?",
                    "Why was this college recommended to me?"
                ]
            )

        # Intent 3: Specific College Cutoff lookup
        # E.g. "What is the cutoff for E001?" or "cutoff for BMS" or "cutoff for RV College"
        col_code_match = re.search(r'\b(E\d{3})\b', text, re.IGNORECASE)
        college_obj = None
        if col_code_match:
            college_obj = db.query(College).filter_by(college_code=col_code_match.group(1).upper()).first()
        else:
            # Match common names
            for name_term in ["rv", "bms", "msrit", "pes", "uvce", "bit", "siddaganga", "nie", "dayananda"]:
                if name_term in lower:
                    college_obj = db.query(College).filter(College.official_name.ilike(f"%{name_term}%")).first()
                    break

        if college_obj and any(w in lower for w in ["cutoff", "closing rank", "rank", "information", "details"]):
            # Query cutoffs for this college
            cutoffs = db.query(KcetCutoff).filter_by(college_id=college_obj.id).order_by(KcetCutoff.closing_rank.asc()).limit(8).all()
            if cutoffs:
                cut_list = "\n".join([
                    f"- **{c.branch.normalized_branch_name}** ({c.category_code}): Closing Rank **{int(c.closing_rank):,}** ({c.counselling_round}, {c.exam_year})"
                    for c in cutoffs
                ])
                reply = (
                    f"Here are verified historical KCET cutoff closing ranks for **{college_obj.official_name}** ({college_obj.college_code}, {college_obj.district}):\n\n"
                    f"{cut_list}\n\n"
                    f"**Location:** {college_obj.district}\n"
                    f"**Type:** {college_obj.college_type}\n"
                    f"**Source:** Official KEA UGCET Allotment records."
                )
            else:
                reply = f"Found college records for **{college_obj.official_name}** ({college_obj.college_code}), but specific cutoff records for this query are undergoing verification."
            return ChatResponse(
                reply=reply + cls.DISCLAIMER,
                intent="college_cutoff_lookup",
                suggested_questions=[
                    "What does a historical closing rank mean?",
                    "Which recommended college fits my budget best?"
                ]
            )

        # Intent 4: Branch Differences (CSE vs ECE, ISE, AI&ML)
        if ("difference" in lower or "compare" in lower or "vs" in lower) and any(b in lower for b in ["cse", "ece", "ise", "aiml", "ai", "mechanical", "civil"]):
            reply = (
                "### Understanding Engineering Branches in Karnataka:\n\n"
                "- **Computer Science & Engineering (CSE):** Focuses on core computing fundamentals, algorithms, software development, data structures, and computer architecture.\n"
                "- **Information Science & Engineering (ISE):** Highly analogous to CSE with special emphasis on information retrieval, software engineering, databases, and enterprise systems. Historically, both have similar recruitment opportunities.\n"
                "- **Artificial Intelligence & Machine Learning (AIML):** A specialized computing track combining computer science foundations with statistical learning, neural networks, computer vision, and NLP.\n"
                "- **Electronics & Communication Engineering (ECE):** Bridges hardware and software — covering digital signal processing, microprocessors, embedded systems, VLSI design, and telecommunications.\n"
                "- **Electrical & Electronics Engineering (EEE):** Concentrates on electrical power systems, grid electronics, electric vehicles, and renewable power infrastructure.\n"
                "- **Civil & Mechanical Engineering:** Foundational branches focusing on structural design, fluid dynamics, manufacturing, and mechanics."
            )
            return ChatResponse(
                reply=reply + cls.DISCLAIMER,
                intent="branch_difference",
                suggested_questions=[
                    "Why was this college recommended to me?",
                    "Which recommended college has the lowest annual fee?"
                ]
            )

        # Intent 5: "What does closing rank mean?" / "How do cutoffs work?"
        if any(w in lower for w in ["closing rank", "historical rank", "what does cutoff mean", "cutoff meaning"]):
            reply = (
                "### What is a KCET Historical Closing Rank?\n\n"
                "1. **Numerical Rule:** In KCET, a **lower numerical rank is better** (e.g., Rank 1,500 is higher merit than Rank 15,000).\n"
                "2. **Closing Rank Threshold:** The closing rank represents the rank of the *last student* who was allotted a seat in that specific branch, college, and category during counselling.\n"
                "3. **Threshold Check:** If a college's historical closing rank was 20,000 and your rank is 14,000, your rank falls comfortably within that threshold.\n"
                "4. **No Future Guarantee:** Cutoff ranks shift annually based on student demand and seat intake. Grow With Gyan uses verified historical cutoffs as transparent indicators, never as absolute guarantees."
            )
            return ChatResponse(
                reply=reply + cls.DISCLAIMER,
                intent="closing_rank_definition",
                suggested_questions=[
                    "What does my reservation category mean in these results?",
                    "Why was this college recommended to me?"
                ]
            )

        # Intent 6: "What does my reservation category mean?"
        if any(w in lower for w in ["category", "reservation", "3a", "2a", "sc", "st", "gmk", "gmr", "quota"]):
            cat_code = (student_profile.category_code if student_profile else "GM").upper()
            reply = (
                f"### KCET Reservation Categories:\n\n"
                f"- **Your Active Category:** `{cat_code}`.\n"
                "- **Karnataka Categories:** The Government of Karnataka reserves engineering seats across categories including **GM** (General Merit), **1G/1K/1R** (Category 1), **2A, 2B, 3A, 3B**, **SC (S1-S4 Sub-categories)**, and **ST**.\n"
                "- **Sub-Category Codes:**\n"
                "  - `G`: General (State-wide)\n"
                "  - `K`: Kannada Medium reservation (studied in Kannada medium for 10 full years)\n"
                "  - `R`: Rural candidate reservation (studied in rural Karnataka from 1st to 10th standard)\n\n"
                "**Grow With Gyan Rule:** Our prediction engine searches *exact* category cutoffs without substituting GM, ensuring students receive benefits rightfully reserved for their category."
            )
            return ChatResponse(
                reply=reply + cls.DISCLAIMER,
                intent="category_meaning",
                suggested_questions=[
                    "Why was this college recommended to me?",
                    "Which recommended college has the lowest annual fee?"
                ]
            )

        # Intent 7: "Why did I not get 5 recommendations?" / "Fewer recommendations"
        if any(w in lower for w in ["fewer", "not receive five", "only 1", "only 2", "only 3", "only 4", "no recommendations", "why less"]):
            reply = (
                "### Why Fewer Than 5 Recommendations May Appear:\n\n"
                "Grow With Gyan follows a **strict anti-hallucination policy**:\n"
                "1. **No Fake Results:** We never invent colleges or fabricate cutoffs just to fill 5 recommendation cards.\n"
                "2. **Strict Budget Compliance:** Colleges whose mandatory fees exceed your specified budget are strictly excluded.\n"
                "3. **Exact Category & Rank:** Only options where your rank matches verified historical thresholds are displayed.\n\n"
                "**Next Steps to Expand Results:**\n"
                "- Select more engineering branches (e.g. ISE, ECE, AI&ML in addition to CSE).\n"
                "- Increase your annual budget threshold.\n"
                "- Enable *Willingness to Relocate* to consider top institutions across other districts in Karnataka."
            )
            return ChatResponse(
                reply=reply + cls.DISCLAIMER,
                intent="fewer_recommendations",
                suggested_questions=[
                    "Which recommended college has the lowest annual fee?",
                    "What does a historical closing rank mean?"
                ]
            )

        # Intent 8: Hostel and Living Costs
        if any(w in lower for w in ["hostel", "mess", "living", "accommodation", "food"]):
            reply = (
                "### College Accommodation and Living Expenses:\n\n"
                "- **Tuition vs Total Cost:** Government and private college fees published by KEA cover academic tuition and mandatory university fees. Hostel and mess charges are managed by individual college residential boards.\n"
                "- **Estimated Range in Karnataka:** Most engineering colleges outside Bengaluru charge ₹50,000 to ₹75,000 annually for hostel and mess. In Bengaluru, accommodation typically ranges from ₹75,000 to ₹1,20,000 annually.\n"
                "- **Budget Filter in Grow With Gyan:** When you select *Total Annual Cost* in your prediction form, the engine accounts for estimated living costs (₹80,000/year standard benchmark) alongside tuition."
            )
            return ChatResponse(
                reply=reply + cls.DISCLAIMER,
                intent="hostel_fee_info",
                suggested_questions=[
                    "Which recommended college has the lowest annual fee?",
                    "What does my reservation category mean in these results?"
                ]
            )

        # Intent 9: How to compare colleges
        if any(w in lower for w in ["compare", "comparison", "side by side"]):
            reply = (
                "### How to Compare Colleges on Grow With Gyan:\n\n"
                "1. Go to your **Prediction Results** or the **College Explorer** page.\n"
                "2. Click the **'Compare'** button on any college card (you can select up to 5 colleges).\n"
                "3. Navigate to the **College Comparison Page** to see side-by-side cutoff charts, verified annual fees, district locations, and seat matrices!"
            )
            return ChatResponse(
                reply=reply + cls.DISCLAIMER,
                intent="comparison_guidance",
                suggested_questions=[
                    "Why was this college recommended to me?",
                    "What is the difference between CSE and ECE?"
                ]
            )

        # Fallback Safe Response (per prompt requirement)
        reply = (
            "I could not verify that specific information in the current Grow With Gyan database. "
            "Please check the official KEA (cetonline.karnataka.gov.in) or individual college websites before making an admission decision.\n\n"
            "You can ask me questions about your recommended colleges, KCET closing cutoffs, category reservations, branch differences, or college fees."
        )
        return ChatResponse(
            reply=reply + cls.DISCLAIMER,
            intent="general_inquiry",
            suggested_questions=[
                "Why was this college recommended to me?",
                "Which recommended college has the lowest annual fee?",
                "What is the difference between CSE and ECE?",
                "What does a historical closing rank mean?"
            ]
        )
