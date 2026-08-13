"""
auth.py — Authentication router
Routes: POST /api/auth/signup, /login, /refresh, /logout
"""
from __future__ import annotations

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from core.encryption import generate_user_salt
from core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    revoke_refresh_token,
    store_refresh_token,
    validate_and_rotate_refresh_token,
    verify_password,
    write_audit_log,
)
from core.config import settings
from db.database import get_db
from models.orm_models import ConsentRecord, User
from schemas.schemas import LoginRequest, MessageResponse, SignupRequest, TokenResponse, UserOut

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _set_refresh_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key="refresh_token",
        value=token,
        httponly=settings.COOKIE_HTTPONLY,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
        path="/api/auth/refresh",
    )


@router.post("/signup", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def signup(body: SignupRequest, request: Request, db: Session = Depends(get_db)):
    """Register a new user. Hashes password with bcrypt. Creates per-user encryption salt."""
    existing = db.query(User).filter(User.email == body.email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = User(
        email=body.email,
        hashed_password=hash_password(body.password),
        full_name=body.full_name,
        role=body.role,
        encryption_salt=generate_user_salt(),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Auto-record data_processing consent (v1.0) at signup
    consent = ConsentRecord(
        user_id=user.id,
        consent_type="data_processing",
        consent_version="v1.0",
        consented=True,
        ip_address=request.client.host if request.client else None,
    )
    db.add(consent)
    db.commit()

    write_audit_log(
        db, user.id, "CREATE", "User", user.id,
        details="Account created",
        ip_address=request.client.host if request.client else None,
    )
    return user


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    """Authenticate user. Returns short-lived JWT access token + sets httpOnly refresh cookie."""
    user = db.query(User).filter(User.email == body.email, User.is_active == True).first()  # noqa: E712
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )

    access_token = create_access_token(user.id, user.role)
    raw_refresh = create_refresh_token()
    store_refresh_token(db, user.id, raw_refresh)
    _set_refresh_cookie(response, raw_refresh)

    write_audit_log(
        db, user.id, "LOGIN", "User", user.id,
        ip_address=request.client.host if request.client else None,
    )
    return TokenResponse(access_token=access_token)


@router.post("/refresh", response_model=TokenResponse)
def refresh(
    request: Request,
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    db: Session = Depends(get_db),
):
    """Rotate refresh token and return new access token."""
    if not refresh_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="No refresh token")

    user, new_raw_refresh = validate_and_rotate_refresh_token(db, refresh_token)
    access_token = create_access_token(user.id, user.role)
    _set_refresh_cookie(response, new_raw_refresh)

    write_audit_log(db, user.id, "TOKEN_REFRESH", "RefreshToken", None,
                    ip_address=request.client.host if request.client else None)
    return TokenResponse(access_token=access_token)


@router.post("/logout", response_model=MessageResponse)
def logout(
    request: Request,
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    db: Session = Depends(get_db),
):
    """Revoke refresh token and clear cookie."""
    if refresh_token:
        revoke_refresh_token(db, refresh_token)
    response.delete_cookie("refresh_token", path="/api/auth/refresh")
    return MessageResponse(message="Logged out successfully")
