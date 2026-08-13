b"""
security.py
===========
Authentication, JWT, password hashing, RBAC, and audit helper utilities.

Security features implemented:
  1. JWT access tokens (short-lived, 30 min)
  2. Refresh token rotation (7-day, httpOnly cookie)
  3. bcrypt password hashing via passlib
  4. Refresh token revocation via DB (token_hash stored, revoked flag)
  5. RBAC dependency guards for each role level
  6. Audit log helper
"""
from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Cookie, Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from core.config import settings
from db.database import get_db
from models.orm_models import AuditLogEntry, RefreshToken, User

import bcrypt

bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(plain: str) -> str:
    pwd_bytes = plain.encode("utf-8")[:72]
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        pwd_bytes = plain.encode("utf-8")[:72]
        return bcrypt.checkpw(pwd_bytes, hashed.encode("utf-8"))
    except Exception:
        return False



# ─── JWT ─────────────────────────────────────────────────────────────────────
def create_access_token(user_id: str, role: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(
        {"sub": user_id, "role": role, "exp": expire, "type": "access"},
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )


def create_refresh_token() -> str:
    """Generate a cryptographically secure opaque refresh token."""
    return secrets.token_urlsafe(48)


def hash_token(token: str) -> str:
    """Hash a refresh token for safe storage (SHA-256)."""
    return hashlib.sha256(token.encode()).hexdigest()


def decode_access_token(token: str) -> dict:
    """Decode and validate a JWT access token. Raises HTTPException on failure."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "access":
            raise JWTError("Invalid token type")
        return payload
    except JWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


# ─── Refresh Token DB operations ──────────────────────────────────────────────
def store_refresh_token(db: Session, user_id: str, raw_token: str) -> RefreshToken:
    expires = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    rt = RefreshToken(
        user_id=user_id,
        token_hash=hash_token(raw_token),
        expires_at=expires,
    )
    db.add(rt)
    db.commit()
    db.refresh(rt)
    return rt


def validate_and_rotate_refresh_token(
    db: Session, raw_token: str
) -> tuple[User, str]:
    """
    Validate a refresh token, revoke it, and issue a new one (rotation).
    Returns (user, new_raw_refresh_token).
    Raises HTTPException if invalid or expired.
    """
    token_hash = hash_token(raw_token)
    rt = db.query(RefreshToken).filter(
        RefreshToken.token_hash == token_hash,
        RefreshToken.revoked == False,  # noqa: E712
    ).first()

    if not rt or rt.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )

    # Revoke old token (rotation)
    rt.revoked = True
    db.commit()

    user = db.query(User).filter(User.id == rt.user_id, User.is_active == True).first()  # noqa: E712
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    # Issue new refresh token
    new_raw = create_refresh_token()
    store_refresh_token(db, user.id, new_raw)

    return user, new_raw


def revoke_refresh_token(db: Session, raw_token: str) -> None:
    token_hash = hash_token(raw_token)
    rt = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if rt:
        rt.revoked = True
        db.commit()


# ─── Current user dependency ──────────────────────────────────────────────────
def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """FastAPI dependency: validates Bearer JWT and returns the User ORM object."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_access_token(credentials.credentials)
    user_id: str = payload.get("sub")
    user = db.query(User).filter(User.id == user_id, User.is_active == True).first()  # noqa: E712
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


# ─── RBAC guards ──────────────────────────────────────────────────────────────
def require_role(*allowed_roles: str):
    """
    Factory that returns a FastAPI dependency enforcing role-based access.
    Usage: Depends(require_role("admin")) or Depends(require_role("mother", "clinician"))
    """
    def dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {allowed_roles}",
            )
        return current_user
    return dependency


require_mother = require_role("mother")
require_clinician = require_role("clinician", "admin")
require_admin = require_role("admin")
require_authenticated = require_role("mother", "partner_family", "clinician", "admin")


# ─── Consent guard ────────────────────────────────────────────────────────────
def require_ml_consent(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    """
    Blocks access to ML prediction endpoints if user has not given explicit
    consent for the ml_risk_prediction feature.
    """
    from models.orm_models import ConsentRecord
    consent = db.query(ConsentRecord).filter(
        ConsentRecord.user_id == current_user.id,
        ConsentRecord.consent_type == "ml_risk_prediction",
        ConsentRecord.consented == True,  # noqa: E712
    ).first()
    if not consent:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Consent for ML risk prediction is required. Please record your consent first.",
        )
    return current_user


# ─── Audit log helper ─────────────────────────────────────────────────────────
def write_audit_log(
    db: Session,
    actor_id: Optional[str],
    action: str,
    resource_type: str,
    resource_id: Optional[str] = None,
    details: Optional[str] = None,
    ip_address: Optional[str] = None,
) -> None:
    """
    Write an immutable audit log entry. Called on every sensitive resource access.
    Actions: READ | CREATE | UPDATE | DELETE | LOGIN | LOGOUT | PREDICT | PURGE
    """
    entry = AuditLogEntry(
        actor_id=actor_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        details=details,
        ip_address=ip_address,
    )
    db.add(entry)
    db.commit()
