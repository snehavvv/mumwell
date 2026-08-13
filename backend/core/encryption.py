"""
encryption.py
=============
Field-level encryption for sensitive data (journal entries, etc.)
using Fernet (AES-128-CBC + HMAC-SHA256) with per-user derived keys.

Per-user key derivation:
  - Each user has a random `encryption_salt` stored in the DB.
  - The per-user key is derived from the master key + user salt using PBKDF2-HMAC-SHA256.
  - This ensures that even if the master key is compromised, an attacker needs the
    salt to derive any individual user's encryption key.
  - Journal entries are encrypted with the per-user key, so only the owning user's
    derived key can decrypt them.
"""
from __future__ import annotations

import base64
import os
import secrets

from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

from core.config import settings


def generate_user_salt() -> str:
    """Generate a new random 32-byte salt for a user (base64-encoded)."""
    return base64.urlsafe_b64encode(secrets.token_bytes(32)).decode()


def _derive_user_key(user_salt: str) -> bytes:
    """
    Derive a per-user Fernet key from the master key and user-specific salt.

    Uses PBKDF2-HMAC-SHA256 with 390,000 iterations (NIST 2023 recommendation).
    The master key provides a global secret; the per-user salt ensures key
    uniqueness per user.
    """
    master_key_bytes = settings.ENCRYPTION_MASTER_KEY.encode()
    user_salt_bytes = base64.urlsafe_b64decode(user_salt + "==")  # pad if needed

    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=user_salt_bytes,
        iterations=390_000,
    )
    derived = kdf.derive(master_key_bytes)
    return base64.urlsafe_b64encode(derived)


def encrypt_field(plaintext: str, user_salt: str) -> str:
    """
    Encrypt a string field using the per-user derived Fernet key.

    Returns the ciphertext as a base64-encoded string suitable for DB storage.
    """
    key = _derive_user_key(user_salt)
    f = Fernet(key)
    encrypted_bytes = f.encrypt(plaintext.encode("utf-8"))
    return encrypted_bytes.decode("utf-8")


def decrypt_field(ciphertext: str, user_salt: str) -> str:
    """
    Decrypt a Fernet-encrypted field using the per-user derived key.

    Raises cryptography.fernet.InvalidToken if the ciphertext is tampered or
    the key is wrong (e.g. wrong user).
    """
    key = _derive_user_key(user_salt)
    f = Fernet(key)
    decrypted_bytes = f.decrypt(ciphertext.encode("utf-8"))
    return decrypted_bytes.decode("utf-8")


def generate_signed_download_url(storage_key: str, expires_in_seconds: int = 3600) -> str:
    """
    Generate a time-limited signed URL for document download.

    In production this would integrate with cloud storage (S3 presigned URLs,
    GCS signed URLs, or Azure SAS tokens). This stub returns a local URL pattern
    signed with an HMAC for demonstration.

    Replace with actual cloud storage SDK call in production.
    """
    import hashlib
    import hmac
    import time

    expiry = int(time.time()) + expires_in_seconds
    message = f"{storage_key}:{expiry}".encode()
    signature = hmac.new(
        settings.SECRET_KEY.encode(),
        message,
        hashlib.sha256,
    ).hexdigest()

    return (
        f"/api/documents/download/{storage_key}"
        f"?expires={expiry}&sig={signature}"
    )
