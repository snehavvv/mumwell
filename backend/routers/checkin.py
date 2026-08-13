"""
checkin.py — Daily Check-In router
POST/GET /api/checkin
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session

from core.security import get_current_user, write_audit_log
from db.database import get_db
from models.orm_models import DailyCheckIn, User
from schemas.schemas import CheckInCreate, CheckInOut

router = APIRouter(prefix="/api/checkin", tags=["Daily Check-In"])


@router.post("", response_model=CheckInOut, status_code=status.HTTP_201_CREATED)
def create_checkin(
    body: CheckInCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    checkin = DailyCheckIn(user_id=current_user.id, **body.model_dump())
    db.add(checkin)
    db.commit()
    db.refresh(checkin)
    write_audit_log(db, current_user.id, "CREATE", "DailyCheckIn", checkin.id,
                    ip_address=request.client.host if request.client else None)
    return checkin


@router.get("", response_model=list[CheckInOut])
def list_checkins(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 30,
    offset: int = 0,
):
    return (
        db.query(DailyCheckIn)
        .filter(DailyCheckIn.user_id == current_user.id)
        .order_by(DailyCheckIn.checkin_date.desc())
        .offset(offset).limit(limit).all()
    )
