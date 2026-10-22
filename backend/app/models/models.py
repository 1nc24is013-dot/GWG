from datetime import datetime, timezone
import json
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey, Index
)
from sqlalchemy.orm import relationship
from ..core.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(200), nullable=False)
    email = Column(String(200), unique=True, index=True, nullable=False)
    password_hash = Column(String(300), nullable=False)
    phone = Column(String(30), nullable=True)
    role = Column(String(30), default="student") # student, admin
    preferred_language = Column(String(10), default="en") # en, kn
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    recommendation_runs = relationship("RecommendationRun", back_populates="user", cascade="all, delete-orphan")
    saved_colleges = relationship("SavedCollege", back_populates="user", cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="user", cascade="all, delete-orphan")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    puc_completion_year = Column(Integer, nullable=True)
    kcet_rank = Column(Integer, nullable=True)
    kcet_exam_year = Column(Integer, default=2026)
    category_code = Column(String(20), default="GM")
    annual_budget = Column(Float, default=100000.0) # in INR
    budget_scope = Column(String(50), default="tuition_only") # tuition_only, total_annual
    preferred_districts_raw = Column(Text, default="[]")
    willing_to_relocate = Column(Boolean, default=True)
    preferred_branches_raw = Column(Text, default="[]")
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="profile")

    @property
    def preferred_districts(self) -> list:
        try:
            return json.loads(self.preferred_districts_raw or "[]")
        except Exception:
            return []

    @preferred_districts.setter
    def preferred_districts(self, val: list):
        self.preferred_districts_raw = json.dumps(val or [])

    @property
    def preferred_branches(self) -> list:
        try:
            return json.loads(self.preferred_branches_raw or "[]")
        except Exception:
            return []

    @preferred_branches.setter
    def preferred_branches(self, val: list):
        self.preferred_branches_raw = json.dumps(val or [])


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    category_code = Column(String(20), unique=True, index=True, nullable=False)
    category_name = Column(String(100), nullable=False)
    description = Column(String(300), nullable=True)
    applicable_exam_year = Column(Integer, default=2026)
    source_reference = Column(String(200), default="KEA UGCET Allotment Rules")
    is_active = Column(Boolean, default=True)


class College(Base):
    __tablename__ = "colleges"

    id = Column(Integer, primary_key=True, index=True)
    college_code = Column(String(20), unique=True, index=True, nullable=False)
    official_name = Column(String(300), nullable=False, index=True)
    comedk_code = Column(String(50), nullable=True)
    district = Column(String(100), nullable=False, index=True, default="Karnataka")
    address = Column(String(500), nullable=True)
    college_type = Column(String(100), default="Engineering College") # Govt, Autonomous, Affiliated, etc.
    affiliation = Column(String(100), default="VTU")
    official_website = Column(String(300), nullable=True)
    nirf_rank = Column(Integer, nullable=True) # Official NIRF ranking position if available
    placement_rate = Column(Float, nullable=True) # Verified placement percentage if published
    median_salary = Column(Float, nullable=True) # In Lakhs per annum (e.g. 6.5)
    accreditation = Column(String(50), nullable=True) # NAAC A++, NBA, etc.
    verification_status = Column(String(30), default="VERIFIED") # VERIFIED, DEMO, UNVERIFIED
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    branches = relationship("CollegeBranch", back_populates="college", cascade="all, delete-orphan")
    cutoffs = relationship("KcetCutoff", back_populates="college", cascade="all, delete-orphan")
    fees = relationship("CollegeFee", back_populates="college", cascade="all, delete-orphan")


class Branch(Base):
    __tablename__ = "branches"

    id = Column(Integer, primary_key=True, index=True)
    branch_code = Column(String(20), unique=True, index=True, nullable=False)
    official_branch_name = Column(String(200), nullable=False, index=True)
    normalized_branch_name = Column(String(200), nullable=False)

    colleges = relationship("CollegeBranch", back_populates="branch", cascade="all, delete-orphan")
    cutoffs = relationship("KcetCutoff", back_populates="branch", cascade="all, delete-orphan")


class CollegeBranch(Base):
    __tablename__ = "college_branches"

    id = Column(Integer, primary_key=True, index=True)
    college_id = Column(Integer, ForeignKey("colleges.id", ondelete="CASCADE"), nullable=False, index=True)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False, index=True)
    applicable_year = Column(Integer, default=2026)
    total_intake = Column(Integer, default=60)
    govt_seats = Column(Integer, default=0)
    comedk_seats = Column(Integer, default=0)
    mgmt_seats = Column(Integer, default=0)
    snq_seats = Column(Integer, default=0)
    verification_status = Column(String(30), default="VERIFIED")

    college = relationship("College", back_populates="branches")
    branch = relationship("Branch", back_populates="colleges")


class KcetCutoff(Base):
    __tablename__ = "kcet_cutoffs"

    id = Column(Integer, primary_key=True, index=True)
    college_id = Column(Integer, ForeignKey("colleges.id", ondelete="CASCADE"), nullable=False, index=True)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False, index=True)
    category_code = Column(String(20), nullable=False, index=True)
    exam_year = Column(Integer, default=2026, index=True)
    counselling_round = Column(String(20), default="Round 1")
    seat_type = Column(String(50), default="Rest of Karnataka")
    closing_rank = Column(Float, nullable=False, index=True)
    cutoff_definition = Column(String(100), default="Closing Allotment Rank")
    source_name = Column(String(200), default="KEA UGCET 2026 Official Allotment")
    source_url = Column(String(300), default="https://cetonline.karnataka.gov.in/kea/")
    verification_status = Column(String(30), default="VERIFIED")
    imported_at = Column(DateTime, default=utc_now)

    college = relationship("College", back_populates="cutoffs")
    branch = relationship("Branch", back_populates="cutoffs")

    __table_args__ = (
        Index("idx_cutoff_lookup", "category_code", "exam_year", "closing_rank"),
    )


class CollegeFee(Base):
    __tablename__ = "college_fees"

    id = Column(Integer, primary_key=True, index=True)
    college_id = Column(Integer, ForeignKey("colleges.id", ondelete="CASCADE"), nullable=False, index=True)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=True, index=True)
    exam_year = Column(Integer, default=2026)
    seat_type = Column(String(50), default="Government Quota") # Government Quota, Private/COMEDK, SNQ
    tuition_fee = Column(Float, nullable=False) # e.g. 56500, 96574, 121610
    mandatory_annual_fees = Column(Float, default=20000.0) # College misc, university, lab, library
    hostel_fee = Column(Float, default=45000.0) # Hostel room rent
    mess_fee = Column(Float, default=35000.0) # Food / mess charges
    other_annual_cost = Column(Float, default=10000.0) # Books, local transport
    fee_scope = Column(String(50), default="Annual Applicable Fee")
    private_fee = Column(Float, nullable=True) # for COMEDK/Private quota reference
    snq_fee = Column(Float, nullable=True) # for SNQ quota reference
    source_name = Column(String(200), default="Official KEA/College Fee Matrix")
    verification_status = Column(String(30), default="VERIFIED")
    updated_at = Column(DateTime, default=utc_now)

    college = relationship("College", back_populates="fees")


class RecommendationRun(Base):
    __tablename__ = "recommendation_runs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    kcet_rank = Column(Integer, nullable=False)
    category_code = Column(String(20), nullable=False)
    exam_year = Column(Integer, default=2026)
    annual_budget = Column(Float, nullable=False)
    budget_scope = Column(String(50), default="tuition_only")
    preferred_branches_raw = Column(Text, default="[]")
    preferred_districts_raw = Column(Text, default="[]")
    willing_to_relocate = Column(Boolean, default=True)
    dataset_version = Column(String(50), default="KEA UGCET 2026-v1.0")
    algorithm_version = Column(String(50), default="Deterministic Rule-Based v1.0")
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="recommendation_runs")
    items = relationship("RecommendationItem", back_populates="run", cascade="all, delete-orphan")


class RecommendationItem(Base):
    __tablename__ = "recommendation_items"

    id = Column(Integer, primary_key=True, index=True)
    recommendation_run_id = Column(Integer, ForeignKey("recommendation_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    college_id = Column(Integer, ForeignKey("colleges.id", ondelete="CASCADE"), nullable=False)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False)
    historical_cutoff_rank = Column(Float, nullable=False)
    estimated_annual_cost = Column(Float, nullable=False)
    eligibility_status = Column(String(100), default="Within recorded historical cutoff")
    budget_status = Column(String(100), default="Within student annual budget")
    confidence_label = Column(String(100), default="Historically within cutoff")
    ranking_score = Column(Float, default=0.0)
    explanation = Column(Text, nullable=False)
    source_name = Column(String(200), default="KEA UGCET 2026 Allotment")

    run = relationship("RecommendationRun", back_populates="items")
    college = relationship("College")
    branch = relationship("Branch")


class SavedCollege(Base):
    __tablename__ = "saved_colleges"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    college_id = Column(Integer, ForeignKey("colleges.id", ondelete="CASCADE"), nullable=False)
    branch_id = Column(Integer, ForeignKey("branches.id", ondelete="CASCADE"), nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="saved_colleges")
    college = relationship("College")
    branch = relationship("Branch")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    conversation_id = Column(String(100), index=True, default="default")
    role = Column(String(20), nullable=False) # user, assistant
    message = Column(Text, nullable=False)
    intent = Column(String(100), nullable=True)
    context_data_raw = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="chat_messages")


class DataImportLog(Base):
    __tablename__ = "data_import_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    filename = Column(String(200), nullable=False)
    dataset_type = Column(String(100), nullable=False) # colleges, cutoffs, fees
    total_rows = Column(Integer, default=0)
    valid_rows = Column(Integer, default=0)
    invalid_rows = Column(Integer, default=0)
    duplicate_rows = Column(Integer, default=0)
    status = Column(String(50), default="SUCCESS")
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)
