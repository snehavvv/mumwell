"""
documents.py — Document Record router
GET/POST/DELETE /api/documents
GET /api/documents/{doc_id}/download — signed time-limited URL
"""
from __future__ import annotations

import os
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from sqlalchemy.orm import Session

from core.encryption import generate_signed_download_url
from core.security import get_current_user, write_audit_log
from db.database import get_db
from models.orm_models import DocumentRecord, User
from schemas.schemas import DocumentDownloadURL, DocumentOut, MessageResponse

router = APIRouter(prefix="/api/documents", tags=["Documents"])

# In production: replace with S3/GCS/Azure Blob upload
UPLOAD_DIR = os.environ.get("UPLOAD_DIR", "/tmp/mumhealth_uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.get("", response_model=list[DocumentOut])
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(DocumentRecord).filter(
        DocumentRecord.user_id == current_user.id
    ).order_by(DocumentRecord.uploaded_at.desc()).all()


@router.post("", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
async def upload_document(
    request: Request,
    file: UploadFile = File(...),
    document_type: str = "general",
    description: str = "",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a medical document. The file is stored at a non-guessable storage_key
    (UUID-based path). The storage_key is NEVER exposed in download URLs —
    only a signed, time-limited URL is returned.
    """
    # Validate file type (basic allowlist)
    allowed_mime_types = {
        "application/pdf", "image/jpeg", "image/png",
        "image/webp", "application/dicom",
    }
    content_type = file.content_type or "application/octet-stream"
    if content_type not in allowed_mime_types:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"File type '{content_type}' not allowed.",
        )

    # Generate non-guessable storage key
    storage_key = f"{current_user.id}/{uuid.uuid4()}/{file.filename}"
    storage_path = os.path.join(UPLOAD_DIR, storage_key.replace("/", "_"))

    contents = await file.read()
    file_size = len(contents)

    # In production: upload to object storage here
    with open(storage_path, "wb") as f:
        f.write(contents)

    doc = DocumentRecord(
        user_id=current_user.id,
        filename_original=file.filename,
        storage_key=storage_key,
        document_type=document_type,
        description=description,
        file_size_bytes=file_size,
        mime_type=content_type,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    write_audit_log(db, current_user.id, "CREATE", "DocumentRecord", doc.id,
                    details=f"filename={file.filename}, size={file_size}B",
                    ip_address=request.client.host if request.client else None)
    return doc


@router.get("/{doc_id}/download", response_model=DocumentDownloadURL)
def get_download_url(
    doc_id: str,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Generate a signed, time-limited (1-hour) download URL.
    The internal storage key is NEVER exposed to the client.
    """
    doc = db.query(DocumentRecord).filter(
        DocumentRecord.id == doc_id,
        DocumentRecord.user_id == current_user.id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    signed_url = generate_signed_download_url(doc.storage_key, expires_in_seconds=3600)

    write_audit_log(db, current_user.id, "READ", "DocumentRecord", doc_id,
                    details="Signed download URL generated",
                    ip_address=request.client.host if request.client else None)
    return DocumentDownloadURL(download_url=signed_url, expires_in_seconds=3600)


@router.delete("/{doc_id}", response_model=MessageResponse)
def delete_document(
    doc_id: str,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    doc = db.query(DocumentRecord).filter(
        DocumentRecord.id == doc_id,
        DocumentRecord.user_id == current_user.id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    db.delete(doc)
    db.commit()
    write_audit_log(db, current_user.id, "DELETE", "DocumentRecord", doc_id,
                    ip_address=request.client.host if request.client else None)
    return MessageResponse(message="Document deleted.")
