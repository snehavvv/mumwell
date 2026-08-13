"""
audit.py — Audit Log router (admin-only)
GET /api/audit
"""
from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from core.security import require_admin
from db.database import get_db
from models.orm_models import AuditLogEntry, User
from schemas.schemas import AuditLogOut

router = APIRouter(prefix="/api/audit", tags=["Audit"])


@router.get("", response_model=list[AuditLogOut])
def get_audit_log(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
    limit: int = 100,
    offset: int = 0,
    actor_id: str | None = None,
    resource_type: str | None = None,
    action: str | None = None,
):
    """
    Admin-only: retrieve the full audit log with optional filters.
    RBAC guard: only users with role='admin' can access this endpoint.
    """
    q = db.query(AuditLogEntry).order_by(AuditLogEntry.timestamp.desc())
    if actor_id:
        q = q.filter(AuditLogEntry.actor_id == actor_id)
    if resource_type:
        q = q.filter(AuditLogEntry.resource_type == resource_type)
    if action:
        q = q.filter(AuditLogEntry.action == action)

    return q.offset(offset).limit(limit).all()
