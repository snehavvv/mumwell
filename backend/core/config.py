"""
config.py
=========
Application configuration loaded from environment variables.
"""
from __future__ import annotations

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # ── App ──────────────────────────────────────────────────────────────────
    APP_NAME: str = "MumHealth API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # ── Database ─────────────────────────────────────────────────────────────
    DATABASE_URL: str = "postgresql://mumhealth:mumhealth_secret@localhost:5432/mumhealth"

    # ── JWT ──────────────────────────────────────────────────────────────────
    SECRET_KEY: str = "CHANGE_ME_IN_PRODUCTION_USE_openssl_rand_hex_32"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── Encryption ───────────────────────────────────────────────────────────
    ENCRYPTION_MASTER_KEY: str = "CHANGE_ME_32_BYTES_BASE64_ENCODED=="
    # Per-user journal encryption key derivation salt (base64-encoded 32 bytes)
    KEY_DERIVATION_SALT: str = "CHANGE_ME_SALT_BASE64=="

    # ── ML Model ─────────────────────────────────────────────────────────────
    MODEL_PATH: str = str(
        Path(__file__).resolve().parents[2] / "ml" / "models" / "best_pipeline.joblib"
    )

    # ── CORS ─────────────────────────────────────────────────────────────────
    ALLOWED_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    # ── Cookie settings ──────────────────────────────────────────────────────
    COOKIE_SECURE: bool = False       # Set True in production (HTTPS)
    COOKIE_SAMESITE: str = "lax"
    COOKIE_HTTPONLY: bool = True


settings = Settings()
