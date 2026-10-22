from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from sqlalchemy import func, distinct, desc
from ..core.database import get_db
from ..models import (
    User, College, Branch, CollegeBranch, KcetCutoff, CollegeFee,
    DataImportLog, Category
)
from ..services.data_import_service import DataImportService
from .deps import get_current_admin

router = APIRouter(prefix="/admin", tags=["Administration"])

@router.get("/data-quality")
def get_data_quality_stats(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    total_colleges = db.query(College).count()
    verified_colleges = db.query(College).filter_by(verification_status="VERIFIED").count()
    total_branches = db.query(Branch).count()
    total_offerings = db.query(CollegeBranch).count()
    total_cutoffs = db.query(KcetCutoff).count()
    total_fees = db.query(CollegeFee).count()
    total_categories = db.query(Category).count()
    total_students = db.query(User).filter_by(role="student").count()

    # Cutoffs count by key categories
    categories_breakdown = {}
    for cat in ["GM", "1G", "2AG", "2BG", "3AG", "3BG", "S1G", "S2G", "S3G", "S4G", "STG"]:
        cnt = db.query(KcetCutoff).filter_by(category_code=cat).count()
        categories_breakdown[cat] = cnt

    # District distribution
    dist_counts = db.query(College.district, func.count(College.id)).group_by(College.district).all()
    districts_breakdown = [{"district": d[0], "colleges": d[1]} for d in dist_counts if d[0]]

    # Last successful import
    last_import = db.query(DataImportLog).order_by(desc(DataImportLog.created_at)).first()

    return {
        "total_colleges": total_colleges,
        "verified_colleges": verified_colleges,
        "unverified_colleges": total_colleges - verified_colleges,
        "total_branches": total_branches,
        "total_offerings": total_offerings,
        "total_cutoffs": total_cutoffs,
        "total_fees": total_fees,
        "total_categories": total_categories,
        "total_students": total_students,
        "categories_breakdown": categories_breakdown,
        "districts_breakdown": districts_breakdown,
        "last_import": {
            "id": last_import.id if last_import else None,
            "filename": last_import.filename if last_import else "N/A",
            "dataset_type": last_import.dataset_type if last_import else "N/A",
            "total_rows": last_import.total_rows if last_import else 0,
            "status": last_import.status if last_import else "N/A",
            "imported_at": last_import.created_at if last_import else None
        } if last_import else None
    }

@router.get("/data-sources")
def get_data_sources():
    return [
        {
            "source_name": "Karnataka Examinations Authority (KEA)",
            "description": "Official UGCET-2026 Engineering Allotment Cut-Off Ranks (Round 1 & Historical Archives)",
            "portal_url": "https://cetonline.karnataka.gov.in/kea/",
            "dataset_year": 2026,
            "verification_status": "VERIFIED OFFICIAL",
            "data_type": "Historical Closing Ranks, Category Thresholds, Rounds"
        },
        {
            "source_name": "Visvesvaraya Technological University (VTU)",
            "description": "Affiliated Institution Directory, Autonomous College Sanctioning, and Curricular Standards",
            "portal_url": "https://vtu.ac.in/",
            "dataset_year": 2026,
            "verification_status": "VERIFIED OFFICIAL",
            "data_type": "Institutional Affiliations, College Codes, Program Accreditation"
        },
        {
            "source_name": "AICTE (All India Council for Technical Education)",
            "description": "Approved Engineering Institutions, Total Intake Capacities, and Branch Codes",
            "portal_url": "https://www.aicte-india.org/",
            "dataset_year": 2026,
            "verification_status": "VERIFIED OFFICIAL",
            "data_type": "Approved Intake, Sanctioned Branches, College Types"
        },
        {
            "source_name": "Karnataka Higher Education Department / College Fee Matrix",
            "description": "Government Order on Engineering Tuition Fees for Govt, Private Aided, and Unaided Seats",
            "portal_url": "https://dhte.karnataka.gov.in/",
            "dataset_year": 2026,
            "verification_status": "VERIFIED OFFICIAL",
            "data_type": "Govt Quota Fee (₹56,500 / ₹96,574), COMEDK/Private Quota Fee, SNQ Fee"
        },
        {
            "source_name": "National Institutional Ranking Framework (NIRF)",
            "description": "Ministry of Education Official Engineering College Rankings",
            "portal_url": "https://www.nirfindia.org/",
            "dataset_year": 2026,
            "verification_status": "VERIFIED OFFICIAL",
            "data_type": "National Academic & Quality Rank Indicators"
        }
    ]

@router.get("/imports")
def list_import_logs(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    logs = db.query(DataImportLog).order_by(desc(DataImportLog.created_at)).limit(30).all()
    return [
        {
            "id": l.id,
            "filename": l.filename,
            "dataset_type": l.dataset_type,
            "total_rows": l.total_rows,
            "valid_rows": l.valid_rows,
            "invalid_rows": l.invalid_rows,
            "duplicate_rows": l.duplicate_rows,
            "status": l.status,
            "notes": l.notes,
            "created_at": l.created_at
        }
        for l in logs
    ]

@router.post("/import")
async def import_file(
    file: UploadFile = File(...),
    dataset_type: str = Form(...), # colleges, cutoffs, fees
    source_name: str = Form("KEA Official Import"),
    preview_only: bool = Form(False),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    file_bytes = await file.read()

    if preview_only:
        preview = DataImportService.preview(file.filename, file_bytes, dataset_type)
        return preview

    result = DataImportService.import_dataset(
        db=db,
        filename=file.filename,
        file_bytes=file_bytes,
        dataset_type=dataset_type,
        source_name=source_name,
        user_id=current_admin.id
    )
    return result
