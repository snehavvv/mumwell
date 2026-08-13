"""
database.py
===========
SQLAlchemy engine, session factory, and base model for MumHealth.
"""
from __future__ import annotations

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from core.config import settings

import logging

logger = logging.getLogger(__name__)

db_url = settings.DATABASE_URL

def create_db_engine(url: str):
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    if url.startswith("sqlite"):
        return create_engine(url, connect_args=connect_args)
    return create_engine(url, pool_pre_ping=True, pool_size=10, max_overflow=20)

try:
    engine = create_db_engine(db_url)
    with engine.connect() as conn:
        pass
except Exception as err:
    logger.warning(
        "Could not connect to database at %s (%s). Falling back to local SQLite db (sqlite:///./mumhealth.db).",
        db_url,
        err,
    )
    db_url = "sqlite:///./mumhealth.db"
    engine = create_db_engine(db_url)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    """FastAPI dependency: yields a database session and ensures cleanup."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

