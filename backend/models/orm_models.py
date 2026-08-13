"""
orm_models.py
=============
SQLAlchemy ORM models for the MumHealth platform.

Tables:
  User, PregnancyProfile, DailyCheckIn, JournalEntry, Appointment,
  MedicationReminder, DocumentRecord, RiskAssessmentLog, ConsentRecord,
  AuditLogEntry, RefreshToken
"""
from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from db.database import Base


def new_uuid() -> str:
    return str(uuid.uuid4())


# ─── User ─────────────────────────────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=True)
    role: Mapped[str] = mapped_column(String(50), nullable=False, default="mother")
    # Roles: mother | partner_family | clinician | admin
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # ── per-user encryption key salt (for journal field-level encryption) ────
    encryption_salt: Mapped[str] = mapped_column(String(64), nullable=True)

    # Relationships
    profile: Mapped["PregnancyProfile"] = relationship(back_populates="user", uselist=False)
    checkins: Mapped[list["DailyCheckIn"]] = relationship(back_populates="user")
    journal_entries: Mapped[list["JournalEntry"]] = relationship(back_populates="user")
    appointments: Mapped[list["Appointment"]] = relationship(back_populates="user")
    medications: Mapped[list["MedicationReminder"]] = relationship(back_populates="user")
    documents: Mapped[list["DocumentRecord"]] = relationship(back_populates="user")
    risk_logs: Mapped[list["RiskAssessmentLog"]] = relationship(back_populates="user")
    consents: Mapped[list["ConsentRecord"]] = relationship(back_populates="user")
    refresh_tokens: Mapped[list["RefreshToken"]] = relationship(back_populates="user")
    audit_logs: Mapped[list["AuditLogEntry"]] = relationship(
        back_populates="actor", foreign_keys="AuditLogEntry.actor_id"
    )


# ─── Refresh Token ────────────────────────────────────────────────────────────
class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"))
    token_hash: Mapped[str] = mapped_column(String(256), unique=True, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="refresh_tokens")


# ─── Pregnancy Profile ────────────────────────────────────────────────────────
class PregnancyProfile(Base):
    __tablename__ = "pregnancy_profiles"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String, ForeignKey("users.id", ondelete="CASCADE"), unique=True
    )
    due_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    weeks_pregnant: Mapped[int | None] = mapped_column(Integer, nullable=True)
    gravida: Mapped[int | None] = mapped_column(Integer, nullable=True)  # number of pregnancies
    para: Mapped[int | None] = mapped_column(Integer, nullable=True)    # number of births
    blood_type: Mapped[str | None] = mapped_column(String(10), nullable=True)
    pre_existing_conditions: Mapped[str | None] = mapped_column(Text, nullable=True)
    allergies: Mapped[str | None] = mapped_column(Text, nullable=True)
    emergency_contact_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    emergency_contact_phone: Mapped[str | None] = mapped_column(String(50), nullable=True)
    clinician_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="profile")


# ─── Daily Check-In ───────────────────────────────────────────────────────────
class DailyCheckIn(Base):
    __tablename__ = "daily_checkins"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"))
    checkin_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    # Mood: 1–5 scale
    mood_score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    # Sleep: hours
    sleep_hours: Mapped[float | None] = mapped_column(Float, nullable=True)
    # Hydration: glasses of water
    water_intake_glasses: Mapped[int | None] = mapped_column(Integer, nullable=True)
    # Nutrition: free text summary
    nutrition_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    # Symptoms (comma-separated or JSON string)
    symptoms: Mapped[str | None] = mapped_column(Text, nullable=True)
    # Physical activity: minutes
    activity_minutes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    # General notes
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="checkins")


# ─── Journal Entry (encrypted) ───────────────────────────────────────────────
class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"))
    # Title stored in plaintext (low sensitivity)
    title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    # Body stored as ENCRYPTED ciphertext (Fernet-encrypted UTF-8 bytes, base64-encoded)
    encrypted_body: Mapped[str] = mapped_column(Text, nullable=False)
    mood_tag: Mapped[str | None] = mapped_column(String(50), nullable=True)
    entry_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="journal_entries")


# ─── Appointment ─────────────────────────────────────────────────────────────
class Appointment(Base):
    __tablename__ = "appointments"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    appointment_datetime: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    location: Mapped[str | None] = mapped_column(String(500), nullable=True)
    clinician_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    appointment_type: Mapped[str | None] = mapped_column(String(100), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    reminder_sent: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="appointments")


# ─── Medication Reminder ──────────────────────────────────────────────────────
class MedicationReminder(Base):
    __tablename__ = "medication_reminders"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"))
    medication_name: Mapped[str] = mapped_column(String(255), nullable=False)
    dosage: Mapped[str | None] = mapped_column(String(100), nullable=True)
    frequency: Mapped[str | None] = mapped_column(String(100), nullable=True)  # e.g. "Once daily"
    reminder_times: Mapped[str | None] = mapped_column(Text, nullable=True)   # JSON array of times
    start_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    end_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    instructions: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="medications")


# ─── Document Record ──────────────────────────────────────────────────────────
class DocumentRecord(Base):
    __tablename__ = "document_records"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"))
    filename_original: Mapped[str] = mapped_column(String(500), nullable=False)
    # Stored path is encrypted/internal; never expose directly
    storage_key: Mapped[str] = mapped_column(String(500), nullable=False)
    document_type: Mapped[str | None] = mapped_column(String(100), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    file_size_bytes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    mime_type: Mapped[str | None] = mapped_column(String(100), nullable=True)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="documents")


# ─── Risk Assessment Log ──────────────────────────────────────────────────────
class RiskAssessmentLog(Base):
    __tablename__ = "risk_assessment_logs"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"))

    # Input vitals
    age: Mapped[float] = mapped_column(Float, nullable=False)
    systolic_bp: Mapped[float] = mapped_column(Float, nullable=False)
    diastolic_bp: Mapped[float] = mapped_column(Float, nullable=False)
    blood_sugar: Mapped[float] = mapped_column(Float, nullable=False)
    body_temp: Mapped[float] = mapped_column(Float, nullable=False)
    heart_rate: Mapped[float] = mapped_column(Float, nullable=False)

    # Model output
    risk_label: Mapped[str] = mapped_column(String(50), nullable=False)   # "high-risk" | "low-risk"
    risk_probability: Mapped[float] = mapped_column(Float, nullable=False)
    top_features_json: Mapped[str | None] = mapped_column(Text, nullable=True)  # JSON

    assessed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    clinician_reviewed: Mapped[bool] = mapped_column(Boolean, default=False)

    user: Mapped["User"] = relationship(back_populates="risk_logs")


# ─── Consent Record ───────────────────────────────────────────────────────────
class ConsentRecord(Base):
    __tablename__ = "consent_records"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"))
    consent_type: Mapped[str] = mapped_column(String(100), nullable=False)
    # Types: "data_processing" | "ml_risk_prediction" | "research_use"
    consent_version: Mapped[str] = mapped_column(String(20), nullable=False)  # e.g. "v1.0"
    consented: Mapped[bool] = mapped_column(Boolean, nullable=False)
    ip_address: Mapped[str | None] = mapped_column(String(45), nullable=True)
    consented_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="consents")

    __table_args__ = (
        UniqueConstraint("user_id", "consent_type", "consent_version", name="uq_user_consent_version"),
    )


# ─── Audit Log Entry ─────────────────────────────────────────────────────────
class AuditLogEntry(Base):
    __tablename__ = "audit_log_entries"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    actor_id: Mapped[str | None] = mapped_column(
        String, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    action: Mapped[str] = mapped_column(String(100), nullable=False)
    # Actions: READ | CREATE | UPDATE | DELETE | LOGIN | LOGOUT | PREDICT | PURGE
    resource_type: Mapped[str] = mapped_column(String(100), nullable=False)
    resource_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    details: Mapped[str | None] = mapped_column(Text, nullable=True)  # JSON or free text
    ip_address: Mapped[str | None] = mapped_column(String(45), nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    actor: Mapped["User"] = relationship(
        back_populates="audit_logs", foreign_keys=[actor_id]
    )


# ─── Pregnancy Week Content ──────────────────────────────────────────────────
class PregnancyWeekContent(Base):
    __tablename__ = "pregnancy_week_contents"

    week: Mapped[int] = mapped_column(Integer, primary_key=True)
    trimester: Mapped[int] = mapped_column(Integer, nullable=False)
    baby_size: Mapped[str] = mapped_column(String(255), nullable=False)
    length_cm: Mapped[str] = mapped_column(String(50), nullable=False)
    weight_g: Mapped[str] = mapped_column(String(50), nullable=False)
    baby_development: Mapped[str] = mapped_column(Text, nullable=False)
    mother_changes: Mapped[str] = mapped_column(Text, nullable=False)
    nutrition_tips: Mapped[str] = mapped_column(Text, nullable=False)
    checklist_json: Mapped[str] = mapped_column(Text, nullable=False)  # JSON array string
    milestone_tag: Mapped[str | None] = mapped_column(String(100), nullable=True)


# ─── Knowledge Article ───────────────────────────────────────────────────────
class KnowledgeArticle(Base):
    __tablename__ = "knowledge_articles"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    read_time: Mapped[str] = mapped_column(String(50), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    content_markdown: Mapped[str] = mapped_column(Text, nullable=False)
    image_query: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

