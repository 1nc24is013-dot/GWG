from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field

# User & Auth
class UserRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=200)
    email: str = Field(..., min_length=5, max_length=200)
    password: str = Field(..., min_length=6, max_length=100)
    phone: Optional[str] = None
    preferred_language: str = "en" # "en" or "kn"
    accept_terms: bool = True

class UserLoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    full_name: str
    email: str
    role: str
    preferred_language: str

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    phone: Optional[str] = None
    role: str
    preferred_language: str
    created_at: datetime

    class Config:
        from_attributes = True

# Student Profile
class StudentProfileUpdateRequest(BaseModel):
    puc_completion_year: Optional[int] = 2026
    kcet_rank: Optional[int] = Field(None, ge=1, le=500000)
    kcet_exam_year: Optional[int] = 2026
    category_code: str = "GM"
    annual_budget: float = Field(..., ge=1000)
    budget_scope: str = "tuition_only" # "tuition_only" or "total_annual"
    preferred_branches: List[str] = []
    preferred_districts: List[str] = []
    willing_to_relocate: bool = True

class StudentProfileResponse(BaseModel):
    id: int
    user_id: int
    puc_completion_year: Optional[int]
    kcet_rank: Optional[int]
    kcet_exam_year: int
    category_code: str
    annual_budget: float
    budget_scope: str
    preferred_branches: List[str]
    preferred_districts: List[str]
    willing_to_relocate: bool
    updated_at: datetime

    class Config:
        from_attributes = True

# Prediction Request & Response
class PredictRequest(BaseModel):
    kcet_rank: int = Field(..., ge=1, le=500000)
    exam_year: int = 2026
    category: str = "GM"
    annual_budget: float = Field(..., ge=1000)
    budget_scope: str = "tuition_only" # "tuition_only" or "total_annual"
    preferred_branches: List[str] = []
    preferred_districts: Optional[List[str]] = []
    willing_to_relocate: bool = True
    save_to_profile: bool = False

class RecommendationItemResponse(BaseModel):
    id: Optional[int] = None
    college_id: int
    college_code: str
    college_name: str
    district: str
    branch_id: int
    branch_code: str
    branch_name: str
    normalized_branch_name: str
    student_rank: int
    historical_cutoff_rank: float
    category: str
    examination_year: int
    counselling_round: str
    estimated_tuition_fee: float
    estimated_mandatory_fees: float
    estimated_hostel_fee: float
    estimated_mess_fee: float
    estimated_annual_cost: float
    budget_status: str
    confidence_label: str # Historically within cutoff, Competitive option, Needs further verification
    ranking_score: float
    nirf_rank: Optional[int] = None
    placement_rate: Optional[float] = None
    explanation: str
    data_source: str
    missing_data_warnings: List[str] = []

class PredictResponse(BaseModel):
    run_id: Optional[int] = None
    inputs: dict
    total_eligible_found: int
    recommendations: List[RecommendationItemResponse]
    explanation_summary: str
    algorithm_info: dict

# College Directory & Explorer
class CollegeListItem(BaseModel):
    id: int
    college_code: str
    official_name: str
    district: str
    college_type: str
    affiliation: str
    nirf_rank: Optional[int] = None
    branches_count: int = 0
    min_govt_fee: Optional[float] = None
    min_closing_rank: Optional[float] = None

class CollegeDetailResponse(BaseModel):
    id: int
    college_code: str
    official_name: str
    district: str
    address: Optional[str] = None
    college_type: str
    affiliation: str
    official_website: Optional[str] = None
    nirf_rank: Optional[int] = None
    placement_rate: Optional[float] = None
    median_salary: Optional[float] = None
    accreditation: Optional[str] = None
    verification_status: str
    branches: List[dict] = []
    fees: List[dict] = []
    sample_cutoffs: List[dict] = []

# Compare
class CompareRequest(BaseModel):
    items: List[dict] # list of {college_id: int, branch_id: int} (max 5)

# Saved Colleges
class SavedCollegeCreate(BaseModel):
    college_id: int
    branch_id: int
    notes: Optional[str] = None

class SavedCollegeItem(BaseModel):
    id: int
    college_id: int
    college_code: str
    college_name: str
    district: str
    branch_id: int
    branch_code: str
    branch_name: str
    govt_fee: Optional[float] = None
    notes: Optional[str] = None
    created_at: datetime

# Chatbot
class ChatRequest(BaseModel):
    message: str
    conversation_id: str = "default"

class ChatResponse(BaseModel):
    reply: str
    intent: str
    grounded_data: Optional[dict] = None
    suggested_questions: List[str] = []
