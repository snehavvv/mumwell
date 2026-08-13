"""
main.py
=======
MumHealth FastAPI application entry point.

Features:
  - ML model + SHAP explainer loaded ONCE at startup via lifespan context
  - CORS configured for frontend dev server
  - All routers mounted under /api prefix
  - /health endpoint
  - Automatic DB table creation (Alembic should be used in production)
"""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from pathlib import Path

import joblib
import shap
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from db.database import Base, engine
from routers import (
    account,
    appointments,
    assistant,
    audit,
    auth,
    checkin,
    consent,
    documents,
    journal,
    knowledge,
    medications,
    partner_tips,
    pregnancy_weeks,
    profile,
    risk,
)

logging.basicConfig(level=logging.INFO, format="%(levelname)s:%(name)s: %(message)s")
logger = logging.getLogger("mumhealth")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler.
    Loads ML pipeline and SHAP explainer ONCE at startup.
    This avoids expensive model loading on every request.
    """
    # ── Create DB tables (use Alembic migrations in production) ──────────────
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created/verified.")

    # ── Load ML pipeline ──────────────────────────────────────────────────────
    model_path = Path(settings.MODEL_PATH)
    if model_path.exists():
        try:
            pipeline = joblib.load(model_path)
            app.state.pipeline = pipeline
            logger.info("ML pipeline loaded from %s", model_path)

            # ── Pre-initialise SHAP explainer ─────────────────────────────────
            # Use KernelExplainer as a safe fallback for any pipeline type
            import pandas as pd
            import numpy as np

            # Create a tiny dummy dataset to initialise the explainer
            # In production, use a representative sample of the training data
            dummy_data = pd.DataFrame({
                "Age": [25.0], "SystolicBP": [120.0], "DiastolicBP": [80.0],
                "BS": [7.0], "BodyTemp": [98.6], "HeartRate": [75.0],
            })

            try:
                # Try to get the base classifier for TreeExplainer
                steps = dict(pipeline.steps) if hasattr(pipeline, "steps") else {}
                if "classifier" in steps and hasattr(steps["classifier"], "feature_importances_"):
                    preprocessor = steps.get("preprocessor")
                    classifier = steps["classifier"]
                    if preprocessor:
                        dummy_transformed = preprocessor.transform(dummy_data)
                    else:
                        dummy_transformed = dummy_data
                    explainer = shap.TreeExplainer(classifier)
                    logger.info("SHAP TreeExplainer initialised.")
                else:
                    raise AttributeError("No compatible base classifier for TreeExplainer")
            except Exception:
                # Fallback: KernelExplainer on the full pipeline
                predict_fn = lambda x: pipeline.predict_proba(
                    pd.DataFrame(x, columns=["Age", "SystolicBP", "DiastolicBP", "BS", "BodyTemp", "HeartRate"])
                )[:, 1]
                background = dummy_data.values
                explainer = shap.KernelExplainer(predict_fn, background)
                logger.info("SHAP KernelExplainer initialised (fallback).")

            app.state.explainer = explainer

        except Exception as exc:
            logger.warning("Could not load ML pipeline: %s", exc)
            app.state.pipeline = None
            app.state.explainer = None
    else:
        logger.warning(
            "ML pipeline not found at %s. "
            "Run ml/notebooks/02_modeling.ipynb first. "
            "POST /api/risk/predict will return 503 until the model is available.",
            model_path,
        )
        app.state.pipeline = None
        app.state.explainer = None

    logger.info("MumHealth API startup complete.")
    yield

    # ── Shutdown cleanup ──────────────────────────────────────────────────────
    logger.info("MumHealth API shutting down.")
    app.state.pipeline = None
    app.state.explainer = None


# ─── FastAPI Application ──────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "MumHealth — Maternal Wellness Platform with ML Risk Prediction. "
        "This API serves maternal health risk predictions, daily check-ins, "
        "journal entries (encrypted at rest), appointments, medication reminders, "
        "and secure document storage. "
        "⚠️ This is a screening tool — not a diagnostic system. "
        "All predictions must be reviewed by a qualified healthcare professional."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(account.router)
app.include_router(consent.router)
app.include_router(profile.router)
app.include_router(checkin.router)
app.include_router(journal.router)
app.include_router(appointments.router)
app.include_router(medications.router)
app.include_router(documents.router)
app.include_router(risk.router)
app.include_router(assistant.router)
app.include_router(audit.router)
app.include_router(pregnancy_weeks.router)
app.include_router(knowledge.router)
app.include_router(partner_tips.router)


# ─── Health Check ─────────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint. Returns API status and ML model availability."""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "ml_model_loaded": app.state.pipeline is not None,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
