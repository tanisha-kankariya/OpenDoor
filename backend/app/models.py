from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class StudentProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=120)
    education_level: Optional[str] = None
    college_university: Optional[str] = None
    course_branch: Optional[str] = None
    academic_percentage: Optional[float] = Field(None, ge=0, le=100)
    state: Optional[str] = None
    city: Optional[str] = None
    skills: Optional[List[str]] = None
    career_interests: Optional[List[str]] = None
    financial_background: Optional[str] = None
    preferred_language: Optional[str] = None


class ApplicationUpdate(BaseModel):
    opportunity_id: str
    status: str = Field(
        ...,
        pattern="^(Interested|Saved|In Progress|Applied|Selected|Not Selected)$",
    )
    notes: Optional[str] = ""


class DocumentToggle(BaseModel):
    document_name: str = Field(..., min_length=1, max_length=150)
    category: Optional[str] = "General"
    is_prepared: bool
    notes: Optional[str] = ""


class ReminderCreate(BaseModel):
    opportunity_id: str
    remind_on: str  # YYYY-MM-DD


class BuddyChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    opportunity_id: Optional[str] = None
    language: Optional[str] = "English"
    history: Optional[List[Dict[str, str]]] = None


class TranslateRequest(BaseModel):
    opportunity_id: str
    language: str = Field(..., min_length=2, max_length=40)


class EligibilityResponse(BaseModel):
    opportunity_id: str
    status: str  # "Eligible" | "Not eligible" | "More information required"
    match_score: int
    match_breakdown: List[Dict[str, Any]]
    satisfied_requirements: List[str]
    missing_requirements: List[str]
    missing_profile_fields: List[str]
    next_steps: List[str]
    verified_rules_note: str
    ai_explanation: str
    ai_mode: str
