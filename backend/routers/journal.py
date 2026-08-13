"""
journal.py — Private Journal router
Journal entries are ENCRYPTED AT REST using per-user Fernet keys.
GET/POST/PUT/DELETE /api/journal
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from core.encryption import decrypt_field, encrypt_field
from core.security import get_current_user, write_audit_log
from db.database import get_db
from models.orm_models import JournalEntry, User
from schemas.schemas import JournalCreate, JournalOut, MessageResponse

router = APIRouter(prefix="/api/journal", tags=["Journal"])


def _decrypt_entry(entry: JournalEntry, salt: str) -> JournalOut:
    """Decrypt the encrypted body and return a JournalOut schema."""
    try:
        body = decrypt_field(entry.encrypted_body, salt)
    except Exception:
        body = "[Decryption failed — contact support]"
    return JournalOut(
        id=entry.id,
        user_id=entry.user_id,
        title=entry.title,
        body=body,
        mood_tag=entry.mood_tag,
        entry_date=entry.entry_date,
        created_at=entry.created_at,
        updated_at=entry.updated_at,
    )


@router.get("", response_model=list[JournalOut])
def list_journal(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 20,
    offset: int = 0,
):
    entries = (
        db.query(JournalEntry)
        .filter(JournalEntry.user_id == current_user.id)
        .order_by(JournalEntry.entry_date.desc())
        .offset(offset).limit(limit).all()
    )
    write_audit_log(db, current_user.id, "READ", "JournalEntry",
                    details=f"Listed {len(entries)} entries",
                    ip_address=request.client.host if request.client else None)
    return [_decrypt_entry(e, current_user.encryption_salt) for e in entries]


@router.post("", response_model=JournalOut, status_code=status.HTTP_201_CREATED)
def create_journal_entry(
    body: JournalCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not current_user.encryption_salt:
        raise HTTPException(status_code=500, detail="User encryption key not initialised.")

    encrypted = encrypt_field(body.body, current_user.encryption_salt)
    entry = JournalEntry(
        user_id=current_user.id,
        title=body.title,
        encrypted_body=encrypted,
        mood_tag=body.mood_tag,
        entry_date=body.entry_date,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    write_audit_log(db, current_user.id, "CREATE", "JournalEntry", entry.id,
                    ip_address=request.client.host if request.client else None)
    return _decrypt_entry(entry, current_user.encryption_salt)


@router.put("/{entry_id}", response_model=JournalOut)
def update_journal_entry(
    entry_id: str,
    body: JournalCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = db.query(JournalEntry).filter(
        JournalEntry.id == entry_id,
        JournalEntry.user_id == current_user.id,
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found.")

    entry.title = body.title
    entry.encrypted_body = encrypt_field(body.body, current_user.encryption_salt)
    entry.mood_tag = body.mood_tag
    entry.entry_date = body.entry_date
    db.commit()
    db.refresh(entry)
    write_audit_log(db, current_user.id, "UPDATE", "JournalEntry", entry_id,
                    ip_address=request.client.host if request.client else None)
    return _decrypt_entry(entry, current_user.encryption_salt)


@router.delete("/{entry_id}", response_model=MessageResponse)
def delete_journal_entry(
    entry_id: str,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = db.query(JournalEntry).filter(
        JournalEntry.id == entry_id,
        JournalEntry.user_id == current_user.id,
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found.")
    db.delete(entry)
    db.commit()
    write_audit_log(db, current_user.id, "DELETE", "JournalEntry", entry_id,
                    ip_address=request.client.host if request.client else None)
    return MessageResponse(message="Journal entry deleted.")
