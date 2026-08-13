"""
risk.py — ML Risk Prediction router
POST /api/risk/predict
GET  /api/risk/history
"""
from __future__ import annotations

import json
from typing import TYPE_CHECKING

import numpy as np
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from core.security import get_current_user, require_ml_consent, write_audit_log
from db.database import get_db
from models.orm_models import RiskAssessmentLog, User
from schemas.schemas import (
    RiskHistoryOut,
    RiskPredictRequest,
    RiskPredictResponse,
    TopFeature,
)

if TYPE_CHECKING:
    pass

router = APIRouter(prefix="/api/risk", tags=["Risk Prediction"])

# ── Model loaded at startup in main.py (not here, to avoid per-request reload) ──
# Access via request.app.state.pipeline and request.app.state.explainer

SAFE_MESSAGE_HIGH = (
    "Elevated risk indicators detected based on the provided health readings. "
    "This is a screening result only — please consult your healthcare professional "
    "for a full clinical assessment. This tool does not diagnose any condition."
)
SAFE_MESSAGE_LOW = (
    "No elevated risk indicators detected based on the provided health readings. "
    "Continue attending scheduled prenatal appointments. "
    "This is a screening result only — please consult your healthcare professional "
    "if you experience any symptoms or concerns."
)

FEATURE_NAMES = ["Age", "SystolicBP", "DiastolicBP", "BS", "BodyTemp", "HeartRate"]


from fastapi import APIRouter, Body, Depends, HTTPException, Request, status

@router.post("/predict", response_model=RiskPredictResponse)
def predict_risk(
    body: RiskPredictRequest = Body(...),
    request: Request = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_ml_consent),
):

    """
    Predict maternal health risk from vital sign readings.

    - Loads best_pipeline.joblib (loaded once at app startup).
    - Returns risk label, probability, safe messaging, and top 3 SHAP features.
    - Blocks if user has not recorded ml_risk_prediction consent.
    - Writes AuditLogEntry and RiskAssessmentLog for every prediction.

    SAFE MESSAGING GUARANTEE: This endpoint will NEVER return language suggesting
    a diagnosis. Only 'elevated risk indicators' + 'consult your healthcare professional'.
    """
    pipeline = getattr(request.app.state, "pipeline", None)
    explainer = getattr(request.app.state, "explainer", None)

    if pipeline is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ML model not available. Please contact support.",
        )

    # ── Build input DataFrame ────────────────────────────────────────────────
    input_data = pd.DataFrame([{
        "Age": body.age,
        "SystolicBP": body.systolic_bp,
        "DiastolicBP": body.diastolic_bp,
        "BS": body.blood_sugar,
        "BodyTemp": body.body_temp,
        "HeartRate": body.heart_rate,
    }])

    # ── Predict ──────────────────────────────────────────────────────────────
    try:
        y_prob = pipeline.predict_proba(input_data)[0][1]  # P(high-risk)
        y_pred = int(y_prob >= 0.40)                        # Threshold 0.40 (recall-optimised)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction error: {str(exc)}",
        ) from exc

    risk_label = "high-risk" if y_pred == 1 else "low-risk"
    message = SAFE_MESSAGE_HIGH if y_pred == 1 else SAFE_MESSAGE_LOW

    # ── SHAP — top 3 contributing features ───────────────────────────────────
    top_features: list[TopFeature] = []
    if explainer is not None:
        try:
            # Get preprocessed single-row for SHAP
            steps = dict(pipeline.steps) if hasattr(pipeline, "steps") else {}
            if "preprocessor" in steps:
                preprocessed = steps["preprocessor"].transform(input_data)
                all_features = ["Age", "SystolicBP", "DiastolicBP", "BS", "BodyTemp", "HeartRate", "MAP", "PulsePressure", "AgeRiskBucket"]
                row_df = pd.DataFrame(preprocessed, columns=all_features)
            else:
                row_df = input_data


            shap_vals = explainer.shap_values(row_df)
            if isinstance(shap_vals, list):
                shap_row = shap_vals[1][0]  # class 1, first (only) row
            else:
                shap_row = shap_vals[0]

            feat_names = (
                list(row_df.columns) if hasattr(row_df, "columns") else FEATURE_NAMES
            )
            shap_pairs = sorted(
                zip(feat_names, shap_row.tolist()),
                key=lambda x: abs(x[1]),
                reverse=True,
            )[:3]

            top_features = [
                TopFeature(
                    feature=feat,
                    shap_value=round(val, 4),
                    direction="increases_risk" if val > 0 else "decreases_risk",
                )
                for feat, val in shap_pairs
            ]
        except Exception:
            # SHAP failure is non-fatal; return prediction without explanation
            top_features = []

    # ── Persist RiskAssessmentLog ─────────────────────────────────────────────
    log = RiskAssessmentLog(
        user_id=current_user.id,
        age=body.age,
        systolic_bp=body.systolic_bp,
        diastolic_bp=body.diastolic_bp,
        blood_sugar=body.blood_sugar,
        body_temp=body.body_temp,
        heart_rate=body.heart_rate,
        risk_label=risk_label,
        risk_probability=round(float(y_prob), 4),
        top_features_json=json.dumps([f.model_dump() for f in top_features]),
    )
    db.add(log)
    db.commit()
    db.refresh(log)

    # ── Audit log ─────────────────────────────────────────────────────────────
    write_audit_log(
        db,
        actor_id=current_user.id,
        action="PREDICT",
        resource_type="RiskAssessmentLog",
        resource_id=log.id,
        details=f"risk_label={risk_label}, probability={y_prob:.4f}",
        ip_address=request.client.host if request.client else None,
    )

    return RiskPredictResponse(
        risk_label=risk_label,
        risk_probability=round(float(y_prob), 4),
        message=message,
        top_features=top_features,
        assessment_id=log.id,
    )


@router.get("/history", response_model=list[RiskHistoryOut])
def get_risk_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 20,
    offset: int = 0,
):
    """Retrieve the authenticated user's risk assessment history."""
    logs = (
        db.query(RiskAssessmentLog)
        .filter(RiskAssessmentLog.user_id == current_user.id)
        .order_by(RiskAssessmentLog.assessed_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    write_audit_log(
        db,
        actor_id=current_user.id,
        action="READ",
        resource_type="RiskAssessmentLog",
        details=f"Retrieved {len(logs)} records",
    )
    return logs
