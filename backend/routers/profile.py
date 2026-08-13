"""
profile.py — Pregnancy Profile router
GET/POST/PUT /api/profile
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from core.security import get_current_user, write_audit_log
from db.database import get_db
from models.orm_models import PregnancyProfile, User
from schemas.schemas import ProfileCreate, ProfileOut

router = APIRouter(prefix="/api/profile", tags=["Pregnancy Profile"])


@router.get("", response_model=ProfileOut)
def get_profile(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    profile = db.query(PregnancyProfile).filter(
        PregnancyProfile.user_id == current_user.id
    ).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found. Please set up your profile.")
    write_audit_log(db, current_user.id, "READ", "PregnancyProfile", profile.id,
                    ip_address=request.client.host if request.client else None)
    return profile


@router.post("", response_model=ProfileOut, status_code=status.HTTP_201_CREATED)
def create_profile(
    body: ProfileCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = db.query(PregnancyProfile).filter(
        PregnancyProfile.user_id == current_user.id
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="Profile already exists. Use PUT to update.")

    profile = PregnancyProfile(user_id=current_user.id, **body.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)
    write_audit_log(db, current_user.id, "CREATE", "PregnancyProfile", profile.id,
                    ip_address=request.client.host if request.client else None)
    return profile


@router.put("", response_model=ProfileOut)
def update_profile(
    body: ProfileCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    profile = db.query(PregnancyProfile).filter(
        PregnancyProfile.user_id == current_user.id
    ).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found.")

    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    write_audit_log(db, current_user.id, "UPDATE", "PregnancyProfile", profile.id,
                    ip_address=request.client.host if request.client else None)
    return profile
