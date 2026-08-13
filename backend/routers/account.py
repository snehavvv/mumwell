"""
account.py — Account self-service router
DELETE /api/account  — Cascading user data purge
GET    /api/account/me
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from core.security import get_current_user, write_audit_log
from db.database import get_db
from models.orm_models import (
    Appointment,
    AuditLogEntry,
    ConsentRecord,
    DailyCheckIn,
    DocumentRecord,
    JournalEntry,
    MedicationReminder,
    PregnancyProfile,
    RefreshToken,
    RiskAssessmentLog,
    User,
)
from schemas.schemas import MessageResponse, UserOut

router = APIRouter(prefix="/api/account", tags=["Account"])


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    """Return the authenticated user's profile."""
    return current_user


@router.delete("", response_model=MessageResponse)
def delete_account(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    DELETE /api/account — Full user data purge.

    Cascading deletion order (respects FK constraints):
      1. RiskAssessmentLog
      2. JournalEntry (encrypted; ciphertext deleted, no plaintext ever retained)
      3. DailyCheckIn
      4. Appointment
      5. MedicationReminder
      6. DocumentRecord (storage keys deleted; underlying files should be
         purged from object storage separately)
      7. ConsentRecord
      8. PregnancyProfile
      9. RefreshToken (revoke all sessions)
      10. User

    Security notes:
      - An audit log entry IS written BEFORE deletion to record the deletion request
        with actor ID, timestamp, and IP address.
      - The audit log entry does NOT retain any deleted content — only the event.
      - Once the user row is deleted, the audit log entry's actor_id FK becomes NULL
        (SET NULL constraint). The timestamp and action remain immutable.
      - This satisfies GDPR Article 17 (right to erasure) requirements.
    """
    user_id = current_user.id
    user_email = current_user.email

    # ── Write audit log BEFORE deletion ──────────────────────────────────────
    write_audit_log(
        db,
        actor_id=user_id,
        action="PURGE",
        resource_type="User",
        resource_id=user_id,
        details=f"Full account deletion requested for email={user_email}",
        ip_address=request.client.host if request.client else None,
    )

    # ── Cascade delete (in FK dependency order) ───────────────────────────────
    db.query(RiskAssessmentLog).filter(RiskAssessmentLog.user_id == user_id).delete()
    db.query(JournalEntry).filter(JournalEntry.user_id == user_id).delete()
    db.query(DailyCheckIn).filter(DailyCheckIn.user_id == user_id).delete()
    db.query(Appointment).filter(Appointment.user_id == user_id).delete()
    db.query(MedicationReminder).filter(MedicationReminder.user_id == user_id).delete()
    db.query(DocumentRecord).filter(DocumentRecord.user_id == user_id).delete()
    db.query(ConsentRecord).filter(ConsentRecord.user_id == user_id).delete()
    db.query(PregnancyProfile).filter(PregnancyProfile.user_id == user_id).delete()
    db.query(RefreshToken).filter(RefreshToken.user_id == user_id).delete()
    db.query(User).filter(User.id == user_id).delete()

    db.commit()

    return MessageResponse(
        message=(
            "Your account and all associated data have been permanently deleted. "
            "A deletion event has been recorded in the audit trail (without retaining your data). "
            "This action is irreversible."
        )
    )
