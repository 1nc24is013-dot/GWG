from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import get_password_hash, verify_password, create_access_token
from ..models import User, StudentProfile
from ..schemas.schemas import (
    UserRegisterRequest, UserLoginRequest, TokenResponse, UserResponse
)
from .deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse)
def register(req: UserRegisterRequest, db: Session = Depends(get_db)):
    # Check duplicate email
    existing = db.query(User).filter_by(email=req.email.lower().strip()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A student with this email address is already registered."
        )

    # Hash password securely
    hashed_pwd = get_password_hash(req.password)
    user = User(
        full_name=req.full_name.strip(),
        email=req.email.lower().strip(),
        password_hash=hashed_pwd,
        phone=req.phone.strip() if req.phone else None,
        role="student",
        preferred_language=req.preferred_language
    )
    db.add(user)
    db.flush()

    # Create default student profile
    profile = StudentProfile(
        user_id=user.id,
        puc_completion_year=2026,
        kcet_exam_year=2026,
        category_code="GM",
        annual_budget=100000.0,
        budget_scope="tuition_only",
        willing_to_relocate=True
    )
    profile.preferred_branches = ["Computer Science & Engineering", "Electronics & Communication Engineering"]
    profile.preferred_districts = []
    db.add(profile)
    db.commit()

    token = create_access_token(subject=user.id, role=user.role)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        role=user.role,
        preferred_language=user.preferred_language
    )

@router.post("/login", response_model=TokenResponse)
def login(req: UserLoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter_by(email=req.email.lower().strip()).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email address or password. Please verify your credentials."
        )

    token = create_access_token(subject=user.id, role=user.role)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        role=user.role,
        preferred_language=user.preferred_language
    )

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.post("/forgot-password")
def forgot_password(payload: dict):
    # Development-friendly placeholder flow without falsely claiming email was sent
    email = payload.get("email", "").strip()
    return {
        "status": "info",
        "message": f"Password reset interface ready for {email}. In this local development mode, you can log in directly using your registered credentials or contact your administrator."
    }
