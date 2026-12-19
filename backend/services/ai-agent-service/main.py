import hmac
import os
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile

from recruitment_agent import internhub_agent
from tools import db, extract_text_from_pdf_bytes

MAX_CV_BYTES = 5 * 1024 * 1024
SERVICE_KEY = os.environ.get("AI_SERVICE_KEY")

if not SERVICE_KEY:
    raise RuntimeError("AI_SERVICE_KEY is required.")

app = FastAPI(
    title="InternHub AI Agent Service",
    version="3.0.0",
    docs_url=None,
    redoc_url=None,
)


def require_service_key(
    x_service_key: str = Header(default=""),
) -> None:
    if not hmac.compare_digest(x_service_key, SERVICE_KEY):
        raise HTTPException(status_code=401, detail="Unauthorized service.")


def initial_state(student_id: str, raw_text: str) -> dict:
    return {
        "mode": "student_to_jobs",
        "student_id": student_id,
        "resume_id": "",
        "job_id": "",
        "raw_text": raw_text,
        "structured_data": {},
        "grammar_valid": False,
        "grammar_errors": [],
        "memory_candidates": [],
        "verified_matches": [],
        "skill_gap_advice": [],
        "emails_sent": 0,
        "reasoning_trace": [],
    }


def job_state(job: dict) -> dict:
    return {
        "mode": "job_to_students",
        "student_id": "",
        "resume_id": "",
        "job_id": str(job["_id"]),
        "raw_text": f"{job.get('title', '')}\n{job.get('description', '')}",
        "structured_data": job,
        "grammar_valid": False,
        "grammar_errors": [],
        "memory_candidates": [],
        "verified_matches": [],
        "skill_gap_advice": [],
        "emails_sent": 0,
        "reasoning_trace": [],
    }


@app.get("/health")
def health() -> dict:
    db.command("ping")
    return {
        "service": "ai-agent-service",
        "status": "UP",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post(
    "/api/v1/student/match-pdf",
    dependencies=[Depends(require_service_key)],
)
async def match_student_pdf(
    file: UploadFile = File(...),
    student_id: str = Form(...),
    consent: bool = Form(...),
) -> dict:
    if not consent:
        raise HTTPException(
            status_code=400,
            detail="Student consent is required.",
        )

    if not ObjectId.is_valid(student_id):
        raise HTTPException(status_code=400, detail="Invalid student identity.")

    if file.content_type != "application/pdf" or not (
        file.filename or ""
    ).lower().endswith(".pdf"):
        raise HTTPException(status_code=415, detail="Only PDF CVs are supported.")

    content = await file.read(MAX_CV_BYTES + 1)
    if len(content) > MAX_CV_BYTES:
        raise HTTPException(status_code=413, detail="Maximum CV size is 5 MB.")

    try:
        raw_text = extract_text_from_pdf_bytes(content)
    except Exception as error:
        raise HTTPException(status_code=400, detail="Invalid PDF CV.") from error

    if not raw_text:
        raise HTTPException(status_code=400, detail="No CV text was found.")

    result = internhub_agent.invoke(initial_state(student_id, raw_text))

    if not result["grammar_valid"]:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "CV_VALIDATION_FAILED",
                "errors": result["grammar_errors"],
            },
        )

    return {
        "status": "MATCHED",
        "resume_id": result["resume_id"],
        "extracted_profile": result["structured_data"],
        "verified_matches": result["verified_matches"],
        "skill_gap_advice": result["skill_gap_advice"],
    }


@app.post(
    "/api/v1/company/match-internship/{job_id}",
    dependencies=[Depends(require_service_key)],
)
def match_internship(job_id: str, company_id: str = Form(...)) -> dict:
    if not ObjectId.is_valid(job_id) or not ObjectId.is_valid(company_id):
        raise HTTPException(status_code=400, detail="Invalid identity.")

    job = db["internship"].find_one(
        {
            "_id": ObjectId(job_id),
            "company_id": ObjectId(company_id),
            "status": "OPEN",
        }
    )

    if not job:
        raise HTTPException(status_code=404, detail="Open internship not found.")

    result = internhub_agent.invoke(job_state(job))
    if not result["grammar_valid"]:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "INTERNSHIP_POLICY_INVALID",
                "errors": result["grammar_errors"],
            },
        )

    return {
        "status": "MATCHED",
        "job_id": job_id,
        "verified_matches": result["verified_matches"],
    }
