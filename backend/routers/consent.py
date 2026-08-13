"""
consent.py — Consent Management router
POST /api/consent
GET  /api/consent
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from core.security import get_current_user, write_audit_log
from db.database import get_db
from models.orm_models import ConsentRecord, User
from schemas.schemas import ConsentCreate, ConsentOut

router = APIRouter(prefix="/api/consent", tags=["Consent"])


@router.get("", response_model=list[ConsentOut])
def get_consents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return all consent records for the authenticated user."""
    return db.query(ConsentRecord).filter(
        ConsentRecord.user_id == current_user.id
    ).order_by(ConsentRecord.consented_at.desc()).all()


@router.post("", response_model=ConsentOut, status_code=status.HTTP_201_CREATED)
def record_consent(
    body: ConsentCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Record explicit user consent for a specific feature and version.
    If a record already exists for (user, type, version), raises 409.

    Required before calling POST /api/risk/predict (ml_risk_prediction consent).
    """
    existing = db.query(ConsentRecord).filter(
        ConsentRecord.user_id == current_user.id,
        ConsentRecord.consent_type == body.consent_type,
        ConsentRecord.consent_version == body.consent_version,
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Consent for {body.consent_type} v{body.consent_version} already recorded.",
        )

    consent = ConsentRecord(
        user_id=current_user.id,
        consent_type=body.consent_type,
        consent_version=body.consent_version,
        consented=body.consented,
        ip_address=request.client.host if request.client else None,
    )
    db.add(consent)
    db.commit()
    db.refresh(consent)

    write_audit_log(
        db, current_user.id, "CREATE", "ConsentRecord", consent.id,
        details=f"consent_type={body.consent_type}, consented={body.consented}",
        ip_address=request.client.host if request.client else None,
    )
    return consent
