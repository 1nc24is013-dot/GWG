import json
import os
from typing import Any, Dict, List, Optional
import httpx
from pydantic import BaseModel, Field, ValidationError


class GroqCollegeRationale(BaseModel):
    """Pydantic-validated rationale for a single rule-filtered college recommendation."""

    college_code: str = Field(..., min_length=2, max_length=20)
    branch_code: str = Field(..., min_length=1, max_length=30)
    rationale: str = Field(..., min_length=10, max_length=600)


class GroqRecommendationOutput(BaseModel):
    """Pydantic-validated structured output returned by Groq for college recommendations."""

    summary: str = Field(..., min_length=10, max_length=800)
    items: List[GroqCollegeRationale] = Field(default_factory=list)


class GroqRankedCandidate(BaseModel):
    """Pydantic-validated LLM ranking item keyed strictly by composite program_id (KCET_Code_Branch)."""

    program_id: str = Field(..., min_length=3, max_length=40)
    fit_score: float = Field(..., ge=0.0, le=100.0)
    admission_chance: str = Field(default="Verified", min_length=2, max_length=80)
    reasoning: str = Field(..., min_length=10, max_length=700)


class GroqRankingResponse(BaseModel):
    """Pydantic-validated 4-stage LLM ranking response for the Recommender."""

    summary: str = Field(..., min_length=10, max_length=800)
    recommendations: List[GroqRankedCandidate] = Field(default_factory=list)


class GroqChatStructuredOutput(BaseModel):
    """Pydantic-validated structured output returned by Groq for Gyan Assistant."""

    intent: str = Field(default="general_ai", min_length=2, max_length=80)
    reply: str = Field(..., min_length=2, max_length=4000)
    suggested_questions: List[str] = Field(default_factory=list, max_length=4)


class GroqStructuredService:
    """
    Connects to the Groq Chat Completions API and validates every AI response
    against strict Pydantic schemas before returning it to the application.
    """

    GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

    @staticmethod
    def get_api_key() -> str:
        return (os.getenv("GROQ_API_KEY") or "").strip()

    @staticmethod
    def get_model() -> str:
        return (os.getenv("GROQ_MODEL") or "llama-3.3-70b-versatile").strip()

    @classmethod
    def _post_json(cls, messages: List[Dict[str, str]], temperature: float = 0.2, timeout: float = 8.0) -> Optional[str]:
        api_key = cls.get_api_key()
        if not api_key:
            return None
        try:
            resp = httpx.post(
                cls.GROQ_API_URL,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": cls.get_model(),
                    "messages": messages,
                    "temperature": temperature,
                    "response_format": {"type": "json_object"},
                },
                timeout=timeout,
            )
            if resp.status_code != 200:
                return None
            data = resp.json()
            return data["choices"][0]["message"]["content"].strip()
        except Exception:
            return None

    @classmethod
    def generate_recommendation_insights(
        cls,
        student_inputs: Dict[str, Any],
        candidates: List[Dict[str, Any]],
        language: str = "en",
    ) -> Optional[GroqRecommendationOutput]:
        """
        Generates structured, student-friendly explanations for already-filtered,
        verified college candidates using Groq API + Pydantic validation.
        """
        if not cls.get_api_key() or not candidates:
            return None

        lang_instruction = (
            "Write 'summary' and each 'rationale' in natural, grammatically correct Kannada (ಕನ್ನಡ)."
            if language == "kn"
            else "Write 'summary' and each 'rationale' in clear, natural English."
        )
        system_prompt = (
            "You are an academic admissions advisor for Karnataka KCET engineering students. "
            "You are given the student's parameters and a list of ALREADY-VERIFIED, rule-filtered college candidates. "
            f"{lang_instruction} "
            "Return ONLY a valid JSON object matching this exact schema:\n"
            '{\n'
            '  "summary": "2-sentence overview referencing exact rank, category, and budget",\n'
            '  "items": [\n'
            '    {"college_code": "E001", "branch_code": "CS", "rationale": "2-sentence student-friendly explanation using ONLY the provided cutoff rank, fee, seats, SNQ fee, and fit score"}\n'
            '  ]\n'
            '}\n'
            "CRITICAL: Never invent new colleges, ranks, cutoffs, seat counts, or fees. Only reference facts present in the input JSON."
        )
        user_payload = json.dumps({"student": student_inputs, "verified_candidates": candidates}, ensure_ascii=False)
        raw = cls._post_json(
            [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_payload},
            ],
            temperature=0.2,
            timeout=8.0,
        )
        if not raw:
            return None
        try:
            return GroqRecommendationOutput.model_validate_json(raw)
        except ValidationError:
            return None

    @classmethod
    def rank_colleges_with_groq(
        cls,
        student_query: str,
        applied_filters: Dict[str, Any],
        candidates: List[Dict[str, Any]],
        top_k: int = 5,
        language: str = "en",
    ) -> Optional[GroqRankingResponse]:
        """
        Stage 3 LLM semantic ranking over deterministically pre-filtered candidates.
        Returns strict Pydantic-validated JSON keyed by composite program_id (KCET_Code_Branch)
        so Stage 4 can deterministically overwrite all fees and seat counts from the database.
        """
        if not cls.get_api_key() or not candidates:
            return None

        lang_instruction = (
            "Write 'summary' and each 'reasoning' in natural, grammatically correct Kannada (ಕನ್ನಡ)."
            if language == "kn"
            else "Write 'summary' and each 'reasoning' in clear, natural English."
        )
        system_prompt = (
            "You are an expert Karnataka engineering admissions counselor (KCET, COMEDK, JEE, SNQ, Management). "
            "You receive deterministically pre-filtered candidate rows identified by `program_id` (`KCET_Code_Branch`). "
            f"Select and rank up to {top_k} best-matching `program_id`s for the student's preferences. "
            f"{lang_instruction} "
            "Return ONLY a JSON object matching this exact schema:\n"
            '{\n'
            '  "summary": "2-sentence overview grounded in applied filters and top picks",\n'
            '  "recommendations": [\n'
            '    {"program_id": "E001_CS", "fit_score": 0.96, "admission_chance": "Historically within cutoff", "reasoning": "2-sentence rationale using ONLY provided fees, seats, SNQ fee, and closing rank"}\n'
            '  ]\n'
            '}\n'
            "CRITICAL RULES:\n"
            "1) Only select `program_id` values present in `candidates`.\n"
            "2) NEVER invent fees, seat counts, or closing cutoffs. If `closing_rank` is null, set `admission_chance` to \"Cutoff Not Available\" and do NOT guess cutoff numbers."
        )
        compact_candidates = [
            {
                "program_id": c["program_id"],
                "college_name": c["college_name"],
                "branch_code": c["branch_code"],
                "branch_name": c["normalized_branch_name"],
                "district": c["district"],
                "applicable_fee_inr": int(c["tuition_fee"]),
                "snq_fee_inr": int(c["snq_fee"]) if c["snq_fee"] else None,
                "available_seats": c["quota_seats"],
                "snq_seats": c["snq_seats"],
                "closing_rank": int(c["closing_rank"]) if c["closing_rank"] else None,
                "confidence_label": c["confidence_label"],
            }
            for c in candidates[:25]
        ]
        user_payload = json.dumps(
            {
                "query": student_query or "Best overall engineering options matching applied filters",
                "applied_filters": applied_filters,
                "top_k": top_k,
                "candidates": compact_candidates,
            },
            ensure_ascii=False,
        )
        raw = cls._post_json(
            [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_payload},
            ],
            temperature=0.2,
            timeout=10.0,
        )
        if not raw:
            return None
        try:
            return GroqRankingResponse.model_validate_json(raw)
        except ValidationError:
            return None

    @classmethod
    def generate_chat_response(
        cls,
        message: str,
        db_context: str = "",
        history: Optional[List[Dict[str, str]]] = None,
        language: str = "en",
    ) -> Optional[GroqChatStructuredOutput]:
        """
        Generates a Pydantic-validated structured chat response via Groq API.
        """
        if not cls.get_api_key():
            return None

        lang_rule = (
            "Write 'reply' and 'suggested_questions' in natural, grammatically correct Kannada (ಕನ್ನಡ)."
            if language == "kn"
            else "Write 'reply' and 'suggested_questions' in clear, helpful English."
        )
        system_prompt = (
            "You are Gyan Assistant, a Smart Hybrid AI guide for Karnataka engineering students on Grow With Gyan. "
            f"{lang_rule} "
            "Platform & Dataset Ground Truth: Grow With Gyan indexes 242 verified Karnataka engineering colleges, "
            "20,664 KEA UGCET 2026 Round 1 closing cutoffs (across 239 colleges and 37 official reservation categories), "
            "and branch-wise seat/fee matrices (Government Quota, COMEDK/Private, Management Quota, and SNQ Tuition Waiver seats). "
            "Return ONLY a JSON object matching this exact schema:\n"
            '{"intent": "short_snake_case_label", "reply": "markdown formatted answer", "suggested_questions": ["q1", "q2", "q3"]}\n'
            "Rules:\n"
            "1) When Verified Database Context is provided, use ONLY those exact college names, codes, cutoffs, fees, seats, and addresses—never invent college-specific numbers.\n"
            "2) Never fabricate Round 2 cutoffs, COMEDK/JEE closing ranks, or placement salary packages if not present in Verified Database Context.\n"
            "3) For general questions (greetings, programming, career advice, study tips, general knowledge), answer naturally and helpfully.\n"
            "4) Keep suggested_questions concise (at most 3 items)."
        )
        if db_context:
            system_prompt += f"\n\nVerified Database Context:\n{db_context}"

        messages: List[Dict[str, str]] = [{"role": "system", "content": system_prompt}]
        for turn in (history or [])[-6:]:
            role = "user" if turn.get("role") == "user" else "assistant"
            messages.append({"role": role, "content": str(turn.get("content", ""))})
        messages.append({"role": "user", "content": message})

        raw = cls._post_json(messages, temperature=0.3, timeout=8.0)
        if not raw:
            return None
        try:
            return GroqChatStructuredOutput.model_validate_json(raw)
        except ValidationError:
            return None
 