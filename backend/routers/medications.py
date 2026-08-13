"""
medications.py — Medication Reminder router
GET/POST/PUT/DELETE /api/medications
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from core.security import get_current_user, write_audit_log
from db.database import get_db
from models.orm_models import MedicationReminder, User
from schemas.schemas import MedicationCreate, MedicationOut, MessageResponse

router = APIRouter(prefix="/api/medications", tags=["Medications"])


@router.get("", response_model=list[MedicationOut])
def list_medications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    active_only: bool = True,
):
    q = db.query(MedicationReminder).filter(MedicationReminder.user_id == current_user.id)
    if active_only:
        q = q.filter(MedicationReminder.is_active == True)  # noqa: E712
    return q.order_by(MedicationReminder.medication_name).all()


@router.post("", response_model=MedicationOut, status_code=status.HTTP_201_CREATED)
def create_medication(
    body: MedicationCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    med = MedicationReminder(user_id=current_user.id, **body.model_dump())
    db.add(med)
    db.commit()
    db.refresh(med)
    write_audit_log(db, current_user.id, "CREATE", "MedicationReminder", med.id,
                    ip_address=request.client.host if request.client else None)
    return med


@router.put("/{med_id}", response_model=MedicationOut)
def update_medication(
    med_id: str,
    body: MedicationCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    med = db.query(MedicationReminder).filter(
        MedicationReminder.id == med_id, MedicationReminder.user_id == current_user.id
    ).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medication not found.")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(med, k, v)
    db.commit()
    db.refresh(med)
    write_audit_log(db, current_user.id, "UPDATE", "MedicationReminder", med_id,
                    ip_address=request.client.host if request.client else None)
    return med


@router.delete("/{med_id}", response_model=MessageResponse)
def delete_medication(
    med_id: str,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    med = db.query(MedicationReminder).filter(
        MedicationReminder.id == med_id, MedicationReminder.user_id == current_user.id
    ).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medication not found.")
    db.delete(med)
    db.commit()
    write_audit_log(db, current_user.id, "DELETE", "MedicationReminder", med_id,
                    ip_address=request.client.host if request.client else None)
    return MessageResponse(message="Medication reminder deleted.")
