"""
schemas.py
==========
Pydantic v2 schemas for request validation and response serialisation.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


# ─── Auth ─────────────────────────────────────────────────────────────────────
class SignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: Optional[str] = Field(default=None, max_length=255)
    role: str = Field(default="mother", pattern="^(mother|partner_family|clinician|admin)$")


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    model_config = {"from_attributes": True}
    id: str
    email: str
    full_name: Optional[str]
    role: str
    is_active: bool
    created_at: datetime


# ─── Consent ──────────────────────────────────────────────────────────────────
class ConsentCreate(BaseModel):
    consent_type: str = Field(
        pattern="^(data_processing|ml_risk_prediction|research_use)$"
    )
    consent_version: str = Field(default="v1.0")
    consented: bool


class ConsentOut(BaseModel):
    model_config = {"from_attributes": True}
    id: str
    consent_type: str
    consent_version: str
    consented: bool
    consented_at: datetime


# ─── Risk Prediction ──────────────────────────────────────────────────────────
class RiskPredictRequest(BaseModel):
    age: float = Field(ge=10, le=70, description="Maternal age in years")
    systolic_bp: float = Field(ge=50, le=220, description="Systolic blood pressure (mmHg)")
    diastolic_bp: float = Field(ge=30, le=150, description="Diastolic blood pressure (mmHg)")
    blood_sugar: float = Field(ge=2.0, le=35.0, description="Blood sugar (mmol/L)")
    body_temp: float = Field(ge=34.0, le=110.0, description="Body temperature (°F or °C)")

    heart_rate: float = Field(ge=30, le=200, description="Resting heart rate (bpm)")

    @field_validator("diastolic_bp")
    @classmethod
    def diastolic_must_be_less_than_systolic(cls, v: float, info) -> float:
        if hasattr(info, "data") and "systolic_bp" in info.data:
            if v >= info.data["systolic_bp"]:
                raise ValueError("Diastolic BP must be less than Systolic BP")
        return v


class TopFeature(BaseModel):
    feature: str
    shap_value: float
    direction: str  # "increases_risk" | "decreases_risk"


class RiskPredictResponse(BaseModel):
    risk_label: str          # "high-risk" | "low-risk"
    risk_probability: float  # probability of high-risk class
    message: str             # safe messaging text
    top_features: list[TopFeature]
    assessment_id: str       # RiskAssessmentLog ID for audit trail


# ─── Pregnancy Profile ────────────────────────────────────────────────────────
class ProfileCreate(BaseModel):
    due_date: Optional[datetime] = None
    weeks_pregnant: Optional[int] = Field(default=None, ge=0, le=45)
    gravida: Optional[int] = Field(default=None, ge=0)
    para: Optional[int] = Field(default=None, ge=0)
    blood_type: Optional[str] = Field(default=None, max_length=10)
    pre_existing_conditions: Optional[str] = None
    allergies: Optional[str] = None
    emergency_contact_name: Optional[str] = Field(default=None, max_length=255)
    emergency_contact_phone: Optional[str] = Field(default=None, max_length=50)
    clinician_name: Optional[str] = Field(default=None, max_length=255)


class ProfileOut(ProfileCreate):
    model_config = {"from_attributes": True}
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime


# ─── Daily Check-In ───────────────────────────────────────────────────────────
class CheckInCreate(BaseModel):
    checkin_date: datetime
    mood_score: Optional[int] = Field(default=None, ge=1, le=5)
    sleep_hours: Optional[float] = Field(default=None, ge=0, le=24)
    water_intake_glasses: Optional[int] = Field(default=None, ge=0)
    nutrition_notes: Optional[str] = None
    symptoms: Optional[str] = None
    activity_minutes: Optional[int] = Field(default=None, ge=0)
    notes: Optional[str] = None


class CheckInOut(CheckInCreate):
    model_config = {"from_attributes": True}
    id: str
    user_id: str
    created_at: datetime


# ─── Journal Entry ────────────────────────────────────────────────────────────
class JournalCreate(BaseModel):
    title: Optional[str] = Field(default=None, max_length=255)
    body: str = Field(min_length=1, max_length=50_000)   # plaintext; encrypted server-side
    mood_tag: Optional[str] = Field(default=None, max_length=50)
    entry_date: datetime


class JournalOut(BaseModel):
    model_config = {"from_attributes": True}
    id: str
    user_id: str
    title: Optional[str]
    body: str                # decrypted on read
    mood_tag: Optional[str]
    entry_date: datetime
    created_at: datetime
    updated_at: datetime


# ─── Appointment ─────────────────────────────────────────────────────────────
class AppointmentCreate(BaseModel):
    title: str = Field(max_length=255)
    appointment_datetime: datetime
    location: Optional[str] = Field(default=None, max_length=500)
    clinician_name: Optional[str] = Field(default=None, max_length=255)
    appointment_type: Optional[str] = Field(default=None, max_length=100)
    notes: Optional[str] = None


class AppointmentOut(AppointmentCreate):
    model_config = {"from_attributes": True}
    id: str
    user_id: str
    reminder_sent: bool
    created_at: datetime


# ─── Medication Reminder ──────────────────────────────────────────────────────
class MedicationCreate(BaseModel):
    medication_name: str = Field(max_length=255)
    dosage: Optional[str] = Field(default=None, max_length=100)
    frequency: Optional[str] = Field(default=None, max_length=100)
    reminder_times: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    instructions: Optional[str] = None


class MedicationOut(MedicationCreate):
    model_config = {"from_attributes": True}
    id: str
    user_id: str
    is_active: bool
    created_at: datetime


# ─── Document ─────────────────────────────────────────────────────────────────
class DocumentOut(BaseModel):
    model_config = {"from_attributes": True}
    id: str
    user_id: str
    filename_original: str
    document_type: Optional[str]
    description: Optional[str]
    file_size_bytes: Optional[int]
    mime_type: Optional[str]
    uploaded_at: datetime


class DocumentDownloadURL(BaseModel):
    download_url: str
    expires_in_seconds: int


# ─── Risk History ─────────────────────────────────────────────────────────────
class RiskHistoryOut(BaseModel):
    model_config = {"from_attributes": True}
    id: str
    risk_label: str
    risk_probability: float
    age: float
    systolic_bp: float
    diastolic_bp: float
    blood_sugar: float
    body_temp: float
    heart_rate: float
    assessed_at: datetime
    clinician_reviewed: bool


# ─── Audit Log ────────────────────────────────────────────────────────────────
class AuditLogOut(BaseModel):
    model_config = {"from_attributes": True}
    id: str
    actor_id: Optional[str]
    action: str
    resource_type: str
    resource_id: Optional[str]
    details: Optional[str]
    ip_address: Optional[str]
    timestamp: datetime


# ─── Generic ──────────────────────────────────────────────────────────────────
class MessageResponse(BaseModel):
    message: str

class PaginatedResponse(BaseModel):
    items: list[Any]
    total: int
    page: int
    page_size: int
