"""
appointments.py — Appointment Scheduling & Tracking Router
GET/POST/PUT/DELETE /api/appointments
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from core.security import get_current_user, write_audit_log
from db.database import get_db
from models.orm_models import Appointment, User
from schemas.schemas import AppointmentCreate, AppointmentOut, MessageResponse

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])


@router.get("", response_model=list[AppointmentOut])
def list_appointments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all appointments for the current user, ordered chronologically."""
    return (
        db.query(Appointment)
        .filter(Appointment.user_id == current_user.id)
        .order_by(Appointment.appointment_datetime.asc())
        .all()
    )


@router.post("", response_model=AppointmentOut, status_code=status.HTTP_201_CREATED)
def create_appointment(
    body: AppointmentCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new appointment entry."""
    appt = Appointment(user_id=current_user.id, **body.model_dump())
    db.add(appt)
    db.commit()
    db.refresh(appt)
    write_audit_log(
        db,
        current_user.id,
        "CREATE",
        "Appointment",
        appt.id,
        ip_address=request.client.host if request.client else None,
    )
    return appt


@router.get("/{appt_id}", response_model=AppointmentOut)
def get_appointment(
    appt_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get details of a specific appointment."""
    appt = (
        db.query(Appointment)
        .filter(Appointment.id == appt_id, Appointment.user_id == current_user.id)
        .first()
    )
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found.")
    return appt


@router.put("/{appt_id}", response_model=AppointmentOut)
def update_appointment(
    appt_id: str,
    body: AppointmentCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update an existing appointment."""
    appt = (
        db.query(Appointment)
        .filter(Appointment.id == appt_id, Appointment.user_id == current_user.id)
        .first()
    )
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found.")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(appt, k, v)
    db.commit()
    db.refresh(appt)
    write_audit_log(
        db,
        current_user.id,
        "UPDATE",
        "Appointment",
        appt_id,
        ip_address=request.client.host if request.client else None,
    )
    return appt


@router.delete("/{appt_id}", response_model=MessageResponse)
def delete_appointment(
    appt_id: str,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete an appointment entry."""
    appt = (
        db.query(Appointment)
        .filter(Appointment.id == appt_id, Appointment.user_id == current_user.id)
        .first()
    )
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found.")
    db.delete(appt)
    db.commit()
    write_audit_log(
        db,
        current_user.id,
        "DELETE",
        "Appointment",
        appt_id,
        ip_address=request.client.host if request.client else None,
    )
    return MessageResponse(message="Appointment deleted successfully.")
