import io
import csv
import openpyxl
from typing import Dict, Any, List, Tuple
from sqlalchemy.orm import Session
from ..models import College, Branch, KcetCutoff, CollegeFee, DataImportLog
from .data_loader import normalize_branch_name, detect_district

class DataImportService:
    """
    Validates and ingests CSV / Excel files for College masters, KCET Cutoffs, and Fee records.
    Provides row-by-row validation, duplicate detection, and import auditing.
    """

    @classmethod
    def parse_file_rows(cls, filename: str, file_bytes: bytes) -> Tuple[List[str], List[List[Any]]]:
        if filename.endswith(".xlsx") or filename.endswith(".xls"):
            wb = openpyxl.load_workbook(io.BytesIO(file_bytes), data_only=True)
            sheet = wb.active
            rows = list(sheet.iter_rows(values_only=True))
            if not rows:
                return [], []
            headers = [str(c).strip() if c is not None else "" for c in rows[0]]
            data_rows = [list(r) for r in rows[1:] if any(r)]
            return headers, data_rows
        else: # assume CSV
            text = file_bytes.decode("utf-8", errors="replace")
            reader = csv.reader(io.StringIO(text))
            rows = list(reader)
            if not rows:
                return [], []
            headers = [c.strip() for c in rows[0]]
            data_rows = [r for r in rows[1:] if any(r)]
            return headers, data_rows

    @classmethod
    def preview(cls, filename: str, file_bytes: bytes, dataset_type: str) -> Dict[str, Any]:
        headers, rows = cls.parse_file_rows(filename, file_bytes)
        preview_rows = rows[:5]
        return {
            "filename": filename,
            "dataset_type": dataset_type,
            "total_rows_detected": len(rows),
            "headers": headers,
            "preview_rows": preview_rows
        }

    @classmethod
    def import_dataset(
        cls,
        db: Session,
        filename: str,
        file_bytes: bytes,
        dataset_type: str,
        source_name: str = "Admin Manual Import",
        source_url: str = "Internal Import",
        user_id: int = 1
    ) -> Dict[str, Any]:
        headers, rows = cls.parse_file_rows(filename, file_bytes)

        if not headers or not rows:
            return {
                "success": False,
                "message": "File contains no readable header or data rows.",
                "total_rows": 0,
                "valid_rows": 0,
                "invalid_rows": 0,
                "duplicate_rows": 0
            }

        header_lower = [h.lower() for h in headers]
        valid_count = 0
        invalid_count = 0
        duplicate_count = 0
        errors = []

        if dataset_type == "colleges":
            # Required: college_code, college_name
            code_col = next((i for i, h in enumerate(header_lower) if "code" in h), 0)
            name_col = next((i for i, h in enumerate(header_lower) if "name" in h), 1)
            dist_col = next((i for i, h in enumerate(header_lower) if "district" in h), -1)

            for r_idx, r in enumerate(rows):
                if len(r) <= max(code_col, name_col):
                    invalid_count += 1
                    errors.append(f"Row {r_idx+2}: missing required fields.")
                    continue

                code = str(r[code_col] or "").strip()
                name = str(r[name_col] or "").strip()
                dist = str(r[dist_col] or "").strip() if dist_col >= 0 and dist_col < len(r) else detect_district(name)

                if not code or not name:
                    invalid_count += 1
                    errors.append(f"Row {r_idx+2}: college code or name is blank.")
                    continue

                existing = db.query(College).filter_by(college_code=code).first()
                if existing:
                    duplicate_count += 1
                    existing.official_name = name
                    if dist and dist != "Karnataka":
                        existing.district = dist
                else:
                    new_col = College(
                        college_code=code,
                        official_name=name,
                        district=dist,
                        college_type="Engineering College",
                        affiliation="VTU",
                        verification_status="VERIFIED"
                    )
                    db.add(new_col)
                    valid_count += 1

        elif dataset_type == "cutoffs":
            # Required: college_code, branch_code, category, closing_rank
            code_col = next((i for i, h in enumerate(header_lower) if "college" in h or "code" in h), 0)
            branch_col = next((i for i, h in enumerate(header_lower) if "branch" in h), 1)
            cat_col = next((i for i, h in enumerate(header_lower) if "cat" in h), 2)
            rank_col = next((i for i, h in enumerate(header_lower) if "rank" in h or "cutoff" in h), 3)

            for r_idx, r in enumerate(rows):
                if len(r) <= max(code_col, branch_col, cat_col, rank_col):
                    invalid_count += 1
                    continue

                c_code = str(r[code_col] or "").strip()
                b_code = str(r[branch_col] or "").strip()
                cat = str(r[cat_col] or "").strip().upper()
                rank_str = str(r[rank_col] or "").strip()

                try:
                    rank_val = float(rank_str)
                except ValueError:
                    invalid_count += 1
                    errors.append(f"Row {r_idx+2}: Invalid numerical rank '{rank_str}'.")
                    continue

                college = db.query(College).filter_by(college_code=c_code).first()
                if not college:
                    invalid_count += 1
                    errors.append(f"Row {r_idx+2}: College code '{c_code}' not found in database.")
                    continue

                branch = db.query(Branch).filter_by(branch_code=b_code).first()
                if not branch:
                    branch = Branch(
                        branch_code=b_code,
                        official_branch_name=b_code,
                        normalized_branch_name=normalize_branch_name(b_code)
                    )
                    db.add(branch)
                    db.flush()

                # Duplicate check
                dup = db.query(KcetCutoff).filter_by(
                    college_id=college.id,
                    branch_id=branch.id,
                    category_code=cat,
                    exam_year=2026
                ).first()

                if dup:
                    duplicate_count += 1
                    dup.closing_rank = rank_val
                else:
                    new_cut = KcetCutoff(
                        college_id=college.id,
                        branch_id=branch.id,
                        category_code=cat,
                        exam_year=2026,
                        counselling_round="Round 1",
                        seat_type="Rest of Karnataka",
                        closing_rank=rank_val,
                        source_name=source_name,
                        source_url=source_url,
                        verification_status="VERIFIED"
                    )
                    db.add(new_cut)
                    valid_count += 1

        db.commit()

        # Log
        log = DataImportLog(
            user_id=user_id,
            filename=filename,
            dataset_type=dataset_type,
            total_rows=len(rows),
            valid_rows=valid_count,
            invalid_rows=invalid_count,
            duplicate_rows=duplicate_count,
            status="SUCCESS" if invalid_count == 0 else "PARTIAL",
            notes=f"Source: {source_name}. Errors encountered: {len(errors)}"
        )
        db.add(log)
        db.commit()

        return {
            "success": True,
            "filename": filename,
            "dataset_type": dataset_type,
            "total_rows": len(rows),
            "valid_rows": valid_count,
            "invalid_rows": invalid_count,
            "duplicate_rows": duplicate_count,
            "errors": errors[:15]
        }
