import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional
from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.ai_service import (
    chat_with_buddy,
    generate_eligibility_explanation,
    translate_opportunity,
)
from app.auth import (
    get_current_student,
    get_optional_student,
    login_student,
    register_student,
)
from app.config import settings
from app.database import db
from app.eligibility import compute_profile_completion, evaluate_eligibility
from app.models import (
    ApplicationUpdate,
    BuddyChatRequest,
    DocumentToggle,
    EligibilityResponse,
    LoginRequest,
    RegisterRequest,
    ReminderCreate,
    StudentProfileUpdate,
    TranslateRequest,
)

app = FastAPI(
    title="OpenDoor API",
    description="REST API for OpenDoor – Opportunity Access for Every Student",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "service": "OpenDoor API",
        "database_mode": "supabase" if db.use_supabase else "local_sqlite_demo",
        "ai_mode": settings.ai_mode,
    }


# --- Authentication ---
@app.post("/api/auth/register")
def register(req: RegisterRequest) -> Dict[str, Any]:
    return register_student(req.full_name, req.email, req.password)


@app.post("/api/auth/login")
def login(req: LoginRequest) -> Dict[str, Any]:
    return login_student(req.email, req.password)


# --- Student Profile ---
@app.get("/api/profile")
def get_profile(student: Dict[str, Any] = Depends(get_current_student)) -> Dict[str, Any]:
    completion = compute_profile_completion(student)
    return {"student": student, "completion": completion}


@app.put("/api/profile")
def update_profile(
    req: StudentProfileUpdate,
    student: Dict[str, Any] = Depends(get_current_student),
) -> Dict[str, Any]:
    updated = db.update_student(student["id"], req.model_dump(exclude_unset=True))
    completion = compute_profile_completion(updated)
    return {"student": updated, "completion": completion}


# --- Personalized Dashboard ---
@app.get("/api/dashboard")
def get_dashboard(student: Dict[str, Any] = Depends(get_current_student)) -> Dict[str, Any]:
    completion = compute_profile_completion(student)
    all_opps = db.list_opportunities()
    saved_ids = set(db.list_saved_ids(student["id"]))
    applications = db.list_applications(student["id"])
    reminders = db.list_reminders(student["id"])
    documents = db.list_documents(student["id"])

    enriched = []
    for opp in all_opps:
        eval_res = evaluate_eligibility(student, opp)
        enriched.append({
            **opp,
            "match_score": eval_res["match_score"],
            "eligibility_status": eval_res["status"],
            "is_saved": opp["id"] in saved_ids,
        })

    recommended = sorted(enriched, key=lambda x: x["match_score"], reverse=True)[:4]
    upcoming_deadlines = sorted(enriched, key=lambda x: x["deadline"])[:4]

    app_map = {a["opportunity_id"]: a for a in applications}
    opp_map = {o["id"]: o for o in all_opps}
    tracked_items = []
    for a in applications:
        opp = opp_map.get(a["opportunity_id"])
        if opp:
            tracked_items.append({**a, "opportunity": opp})

    prepared_docs = sum(1 for d in documents if d.get("is_prepared"))

    return {
        "student": student,
        "profile_completion": completion,
        "recommended_opportunities": recommended,
        "upcoming_deadlines": upcoming_deadlines,
        "saved_count": len(saved_ids),
        "applications": tracked_items,
        "reminders_count": len([r for r in reminders if not r.get("is_dismissed")]),
        "documents_summary": {
            "prepared": prepared_docs,
            "total": len(documents),
        },
        "app_status_counts": {
            status: sum(1 for a in applications if a["status"] == status)
            for status in ["Interested", "Saved", "In Progress", "Applied", "Selected", "Not Selected"]
        },
        "has_applications": len(app_map) > 0,
    }


# --- Opportunity Discovery ---
@app.get("/api/opportunities")
def list_opportunities(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort: str = Query("match_score"),
    radar_only: bool = Query(False),
    student: Optional[Dict[str, Any]] = Depends(get_optional_student),
) -> Dict[str, Any]:
    opps = db.list_opportunities()
    saved_ids = set(db.list_saved_ids(student["id"])) if student else set()

    results: List[Dict[str, Any]] = []
    search_lower = (search or "").strip().lower()

    for opp in opps:
        if category and category != "All" and opp["category"] != category:
            continue
        if radar_only and not opp.get("is_hidden_gem"):
            continue
        if search_lower:
            haystack = " ".join([
                opp.get("title", ""),
                opp.get("organization", ""),
                opp.get("description", ""),
                opp.get("category", ""),
                opp.get("eligibility_summary", ""),
            ]).lower()
            if search_lower not in haystack:
                continue

        eval_res = evaluate_eligibility(student, opp)
        results.append({
            **opp,
            "match_score": eval_res["match_score"],
            "eligibility_status": eval_res["status"],
            "is_saved": opp["id"] in saved_ids,
        })

    if sort == "deadline":
        results.sort(key=lambda x: x["deadline"])
    elif sort == "newest":
        results.sort(key=lambda x: x.get("last_verified_date", ""), reverse=True)
    else:
        results.sort(key=lambda x: x["match_score"], reverse=True)

    return {
        "opportunities": results,
        "total": len(results),
        "sample_data_notice": "All opportunities shown are verified sample demo entries for OpenDoor.",
    }


@app.get("/api/opportunities/{opp_id}")
def get_opportunity(
    opp_id: str,
    student: Optional[Dict[str, Any]] = Depends(get_optional_student),
) -> Dict[str, Any]:
    opp = db.get_opportunity(opp_id)
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found.")
    eval_res = evaluate_eligibility(student, opp)
    saved_ids = set(db.list_saved_ids(student["id"])) if student else set()
    return {
        **opp,
        "match_score": eval_res["match_score"],
        "eligibility_status": eval_res["status"],
        "is_saved": opp["id"] in saved_ids,
    }


@app.post("/api/opportunities/{opp_id}/eligibility", response_model=EligibilityResponse)
async def check_eligibility(
    opp_id: str,
    student: Optional[Dict[str, Any]] = Depends(get_optional_student),
) -> Dict[str, Any]:
    opp = db.get_opportunity(opp_id)
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found.")
    rule_res = evaluate_eligibility(student, opp)
    ai_res = await generate_eligibility_explanation(student, opp, rule_res)
    return {**rule_res, **ai_res}


@app.post("/api/opportunities/translate")
async def translate_opp(req: TranslateRequest) -> Dict[str, Any]:
    opp = db.get_opportunity(req.opportunity_id)
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found.")
    return await translate_opportunity(opp, req.language)


# --- PathBridge Buddy (AI Assistant) ---
@app.post("/api/buddy/chat")
async def buddy_chat(
    req: BuddyChatRequest,
    student: Optional[Dict[str, Any]] = Depends(get_optional_student),
) -> Dict[str, Any]:
    opp = db.get_opportunity(req.opportunity_id) if req.opportunity_id else None
    return await chat_with_buddy(
        message=req.message,
        student=student,
        opportunity=opp,
        language=req.language or "English",
        history=req.history,
    )


# --- Saved Opportunities ---
@app.get("/api/saved")
def get_saved(student: Dict[str, Any] = Depends(get_current_student)) -> Dict[str, Any]:
    saved_ids = db.list_saved_ids(student["id"])
    all_opps = {o["id"]: o for o in db.list_opportunities()}
    items = []
    for oid in saved_ids:
        if oid in all_opps:
            opp = all_opps[oid]
            eval_res = evaluate_eligibility(student, opp)
            items.append({**opp, "match_score": eval_res["match_score"], "eligibility_status": eval_res["status"], "is_saved": True})
    return {"saved_opportunities": items}


@app.post("/api/saved/{opp_id}")
def save_opp(opp_id: str, student: Dict[str, Any] = Depends(get_current_student)) -> Dict[str, Any]:
    if not db.get_opportunity(opp_id):
        raise HTTPException(status_code=404, detail="Opportunity not found.")
    db.save_opportunity(student["id"], opp_id)
    # Also ensure it's tracked in applications if not already present
    existing_apps = {a["opportunity_id"] for a in db.list_applications(student["id"])}
    if opp_id not in existing_apps:
        db.upsert_application(student["id"], opp_id, "Saved", "")
    return {"saved": True, "opportunity_id": opp_id}


@app.delete("/api/saved/{opp_id}")
def unsave_opp(opp_id: str, student: Dict[str, Any] = Depends(get_current_student)) -> Dict[str, Any]:
    db.unsave_opportunity(student["id"], opp_id)
    return {"saved": False, "opportunity_id": opp_id}


# --- Applications & Deadline Tracker ---
@app.get("/api/applications")
def list_applications(student: Dict[str, Any] = Depends(get_current_student)) -> Dict[str, Any]:
    apps = db.list_applications(student["id"])
    opp_map = {o["id"]: o for o in db.list_opportunities()}
    reminders_map = {r["opportunity_id"]: r for r in db.list_reminders(student["id"])}
    enriched = []
    for a in apps:
        opp = opp_map.get(a["opportunity_id"])
        if opp:
            enriched.append({
                **a,
                "opportunity": opp,
                "reminder": reminders_map.get(a["opportunity_id"]),
            })
    return {"applications": enriched}


@app.post("/api/applications")
def update_application(
    req: ApplicationUpdate,
    student: Dict[str, Any] = Depends(get_current_student),
) -> Dict[str, Any]:
    if not db.get_opportunity(req.opportunity_id):
        raise HTTPException(status_code=404, detail="Opportunity not found.")
    app_row = db.upsert_application(student["id"], req.opportunity_id, req.status, req.notes or "")
    return {"application": app_row}


# --- Document Checklist ---
@app.get("/api/documents")
def list_documents(student: Dict[str, Any] = Depends(get_current_student)) -> Dict[str, Any]:
    docs = db.list_documents(student["id"])
    if not docs:
        db.init_default_documents(student["id"])
        docs = db.list_documents(student["id"])
    return {"documents": docs}


@app.post("/api/documents")
def toggle_document(
    req: DocumentToggle,
    student: Dict[str, Any] = Depends(get_current_student),
) -> Dict[str, Any]:
    doc = db.upsert_document(
        student["id"],
        req.document_name.strip(),
        req.category or "General",
        req.is_prepared,
        req.notes or "",
    )
    return {"document": doc}


UPLOAD_ROOT = Path(__file__).resolve().parent.parent / "uploads"
ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".doc", ".docx"}
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB

DOC_KEYWORDS = {
    "academic marksheets": ["marksheet", "marks", "grade", "transcript", "result", "semester", "cgpa", "10th", "12th"],
    "income certificate": ["income", "salary", "tehsil", "revenue", "ews", "family"],
    "identity proof": ["aadhaar", "aadhar", "pan", "passport", "voter", "id", "identity", "license"],
    "bank details": ["bank", "passbook", "account", "ifsc", "cheque", "statement"],
    "bonafide certificate": ["bonafide", "college", "student", "enrollment", "institution"],
    "updated resume / cv": ["resume", "cv", "curriculum"],
}


def verify_uploaded_document(document_name: str, orig_name: str, ext: str, content: bytes) -> Dict[str, str]:
    """Verify file magic-bytes integrity and check basic document relevance."""
    valid_sig = True
    if ext == ".pdf":
        valid_sig = content.lstrip().startswith(b"%PDF-")
    elif ext == ".png":
        valid_sig = content.startswith(b"\x89PNG\r\n\x1a\n")
    elif ext in {".jpg", ".jpeg"}:
        valid_sig = content.startswith(b"\xff\xd8\xff")
    elif ext == ".docx":
        valid_sig = content.startswith(b"PK\x03\x04")
    elif ext == ".doc":
        valid_sig = content.startswith(b"\xd0\xcf\x11\xe0")

    if not valid_sig:
        raise HTTPException(
            status_code=400,
            detail=f"Document verification failed: '{orig_name}' is not a valid {ext.upper()} file (corrupted or renamed).",
        )

    size_kb = max(1, round(len(content) / 1024))
    doc_key = document_name.strip().lower()
    fname_lower = orig_name.lower()
    expected_words = DOC_KEYWORDS.get(doc_key, [])

    if len(content) < 512:
        raise HTTPException(
            status_code=400,
            detail=f"Document verification failed: '{orig_name}' is too small ({len(content)} bytes) or unreadable. Please upload a clear scan.",
        )

    if expected_words and not any(w in fname_lower for w in expected_words):
        raise HTTPException(
            status_code=400,
            detail=f"Document verification failed: '{orig_name}' does not match '{document_name}'. Please upload the correct document (e.g. filename containing {', '.join(expected_words[:3])}).",
        )

    return {
        "verification_status": "Verified",
        "verification_note": f"Valid {ext.upper()} file verified ({size_kb} KB).",
    }


@app.post("/api/documents/upload")
async def upload_document(
    document_name: str = Form(...),
    category: str = Form("General"),
    file: UploadFile = File(...),
    student: Dict[str, Any] = Depends(get_current_student),
) -> Dict[str, Any]:
    orig_name = Path(file.filename or "document").name
    ext = Path(orig_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Please upload PDF, PNG, JPG, or DOC/DOCX.",
        )

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=400, detail="File too large. Maximum size is 5 MB."
        )

    verification = verify_uploaded_document(document_name, orig_name, ext, content)

    safe_base = re.sub(r"[^a-zA-Z0-9_.-]", "_", Path(orig_name).stem)[:60]
    safe_doc = re.sub(r"[^a-zA-Z0-9_-]", "_", document_name.strip())[:40]
    stored_filename = f"{safe_doc}_{safe_base}{ext}"

    student_dir = UPLOAD_ROOT / str(student["id"])
    student_dir.mkdir(parents=True, exist_ok=True)
    dest_path = student_dir / stored_filename
    dest_path.write_bytes(content)

    meta_note = json.dumps({
        "file_name": orig_name,
        "stored_name": stored_filename,
        "size_kb": max(1, round(len(content) / 1024)),
        "verification_status": verification["verification_status"],
        "verification_note": verification["verification_note"],
    })

    doc = db.upsert_document(
        student["id"],
        document_name.strip(),
        category.strip() or "General",
        True,
        meta_note,
    )
    return {
        "document": doc,
        "uploaded_file": orig_name,
        "verification": verification,
    }


@app.delete("/api/documents/upload")
def delete_uploaded_document(
    document_name: str = Query(..., min_length=1),
    category: str = Query("General"),
    student: Dict[str, Any] = Depends(get_current_student),
) -> Dict[str, Any]:
    docs = db.list_documents(student["id"])
    existing = next((d for d in docs if d["document_name"] == document_name.strip()), None)
    if existing and existing.get("notes"):
        try:
            meta = json.loads(existing["notes"])
            stored_name = meta.get("stored_name")
            if stored_name:
                file_path = UPLOAD_ROOT / str(student["id"]) / Path(stored_name).name
                if file_path.exists():
                    file_path.unlink()
        except Exception:
            pass

    updated = db.upsert_document(
        student["id"],
        document_name.strip(),
        existing["category"] if existing else category,
        False,
        "",
    )
    return {"document": updated, "deleted": True}


@app.delete("/api/documents")
def remove_document(
    document_name: str = Query(..., min_length=1),
    student: Dict[str, Any] = Depends(get_current_student),
) -> Dict[str, Any]:
    docs = db.list_documents(student["id"])
    existing = next((d for d in docs if d["document_name"] == document_name.strip()), None)
    if existing and existing.get("notes"):
        try:
            meta = json.loads(existing["notes"])
            stored_name = meta.get("stored_name")
            if stored_name:
                file_path = UPLOAD_ROOT / str(student["id"]) / Path(stored_name).name
                if file_path.exists():
                    file_path.unlink()
        except Exception:
            pass
    db.delete_document(student["id"], document_name.strip())
    return {"deleted": True, "document_name": document_name.strip()}


@app.get("/api/documents/file/{stored_name}")
def download_document(
    stored_name: str,
    student: Dict[str, Any] = Depends(get_current_student),
):
    safe_name = Path(stored_name).name
    file_path = UPLOAD_ROOT / str(student["id"]) / safe_name
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="Uploaded file not found.")
    return FileResponse(path=file_path, filename=safe_name)


# --- Deadline Reminders ---
@app.get("/api/reminders")
def list_reminders(student: Dict[str, Any] = Depends(get_current_student)) -> Dict[str, Any]:
    reminders = db.list_reminders(student["id"])
    opp_map = {o["id"]: o for o in db.list_opportunities()}
    enriched = []
    for r in reminders:
        opp = opp_map.get(r["opportunity_id"])
        if opp:
            enriched.append({**r, "opportunity": opp})
    return {"reminders": enriched}


@app.post("/api/reminders")
def create_reminder(
    req: ReminderCreate,
    student: Dict[str, Any] = Depends(get_current_student),
) -> Dict[str, Any]:
    if not db.get_opportunity(req.opportunity_id):
        raise HTTPException(status_code=404, detail="Opportunity not found.")
    reminder = db.upsert_reminder(student["id"], req.opportunity_id, req.remind_on)
    return {"reminder": reminder}


@app.delete("/api/reminders/{opp_id}")
def delete_reminder(
    opp_id: str,
    student: Dict[str, Any] = Depends(get_current_student),
) -> Dict[str, Any]:
    db.delete_reminder(student["id"], opp_id)
    return {"deleted": True, "opportunity_id": opp_id}
