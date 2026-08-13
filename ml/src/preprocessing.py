"""
preprocessing.py
================
Leakage-safe scikit-learn pipeline for the Maternal Health Risk dataset.

Design decisions documented inline and in ml/notebooks/01_eda.ipynb.

Key decisions:
  1. Binary target: mid risk + high risk → 1 (high-risk), low risk → 0 (low-risk)
     Rationale: Clinical triage operates as a binary refer/monitor decision.
                Mid-risk pregnancies require heightened surveillance equivalent
                to high-risk in resource-constrained settings.

  2. Outlier handling: IQR capping (Winsorization at Q1-1.5*IQR / Q3+1.5*IQR)
     cross-referenced against medically plausible hard limits.
     Domain-based hard clipping alone would discard legitimate extreme values
     (e.g. a BP of 170 is extreme but clinically real); IQR capping retains
     the relative magnitude while limiting leverage.

  3. Scaling: StandardScaler fit ONLY on train data. Applied to val/test via
     the pipeline's transform() — never refit on val/test.

  4. Class imbalance: SMOTE applied INSIDE the pipeline, only on training data.
     Never before the train/test split. This prevents leakage of synthetic
     minority-class samples into the test set.

  5. Feature engineering:
     - MAP (Mean Arterial Pressure): (SystolicBP + 2*DiastolicBP) / 3
       Standard clinical haemodynamic measure; more informative than raw BP.
     - PulsePressure: SystolicBP - DiastolicBP
       Elevated PP (>60 mmHg) is associated with arterial stiffness and
       cardiovascular risk in pregnancy.
     - AgeRiskBucket: ordinal bucket of maternal age
       Obstetric literature identifies <18 and >35 as elevated-risk age groups.
"""

from __future__ import annotations

import numpy as np
import pandas as pd
from imblearn.over_sampling import SMOTE
from imblearn.pipeline import Pipeline as ImbPipeline
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

# ─── Target encoding ──────────────────────────────────────────────────────────
RISK_MAP = {
    "low risk": 0,
    "mid risk": 1,   # collapsed into high-risk class
    "high risk": 1,
}


def encode_target(series: pd.Series) -> pd.Series:
    """
    Encode RiskLevel string labels to binary int (0 = low-risk, 1 = high-risk).
    Mid risk is collapsed into the high-risk class (see module docstring).
    """
    return series.str.strip().str.lower().map(RISK_MAP).astype(int)


# ─── Feature engineering transformer ──────────────────────────────────────────
class MaternalFeatureEngineer(BaseEstimator, TransformerMixin):
    """
    Adds three domain-informed features:

    1. MAP  (Mean Arterial Pressure) = (SystolicBP + 2 × DiastolicBP) / 3
       - Standard haemodynamic measure; correlates with perfusion pressure.
       - MAP > 107 mmHg in pregnancy is a commonly used hypertension threshold.

    2. PulsePressure = SystolicBP − DiastolicBP
       - Elevated PP (>60 mmHg) signals arterial stiffness.
       - Low PP (<25 mmHg) may indicate cardiac output compromise.

    3. AgeRiskBucket  (ordinal integer)
       0 = age 18–34 (standard obstetric risk)
       1 = age 35–39 (advanced maternal age)
       2 = age <18 or ≥40 (high obstetric risk — teenage or very advanced)
       Source: ACOG Committee Opinion 762 (2019)
    """

    def fit(self, X: pd.DataFrame, y=None):  # noqa: N803
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:  # noqa: N803
        X = X.copy()

        # 1. MAP
        X["MAP"] = (X["SystolicBP"] + 2 * X["DiastolicBP"]) / 3

        # 2. Pulse Pressure
        X["PulsePressure"] = X["SystolicBP"] - X["DiastolicBP"]

        # 3. Age Risk Bucket
        def age_bucket(age: float) -> int:
            if age < 18 or age >= 40:
                return 2
            elif age >= 35:
                return 1
            return 0

        X["AgeRiskBucket"] = X["Age"].apply(age_bucket)

        return X


# ─── IQR capper ───────────────────────────────────────────────────────────────
class IQRCapper(BaseEstimator, TransformerMixin):
    """
    Winsorizes each numeric feature at Q1 − 1.5×IQR and Q3 + 1.5×IQR.
    Bounds are computed on train data only (fit) and applied to all splits
    (transform).

    Additionally enforces medically plausible hard limits as a secondary
    safeguard (e.g. BP cannot be negative).
    """

    # (lower_hard, upper_hard) medically plausible absolute limits
    HARD_LIMITS: dict[str, tuple[float, float]] = {
        "Age": (10.0, 70.0),
        "SystolicBP": (50.0, 220.0),
        "DiastolicBP": (30.0, 150.0),
        "BS": (2.0, 35.0),
        "BodyTemp": (34.0, 44.0),
        "HeartRate": (30.0, 200.0),
    }

    def __init__(self, multiplier: float = 1.5):
        self.multiplier = multiplier

    def fit(self, X: pd.DataFrame, y=None):  # noqa: N803
        self.lower_: dict[str, float] = {}
        self.upper_: dict[str, float] = {}
        for col in X.select_dtypes(include=np.number).columns:
            q1 = X[col].quantile(0.25)
            q3 = X[col].quantile(0.75)
            iqr = q3 - q1
            lo = q1 - self.multiplier * iqr
            hi = q3 + self.multiplier * iqr
            # Apply hard limit safeguard
            if col in self.HARD_LIMITS:
                lo = max(lo, self.HARD_LIMITS[col][0])
                hi = min(hi, self.HARD_LIMITS[col][1])
            self.lower_[col] = lo
            self.upper_[col] = hi
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:  # noqa: N803
        X = X.copy()
        for col, lo in self.lower_.items():
            hi = self.upper_[col]
            X[col] = X[col].clip(lower=lo, upper=hi)
        return X


# ─── Full feature list after engineering ──────────────────────────────────────
BASE_FEATURES = ["Age", "SystolicBP", "DiastolicBP", "BS", "BodyTemp", "HeartRate"]
ENGINEERED_FEATURES = ["MAP", "PulsePressure", "AgeRiskBucket"]
ALL_FEATURES = BASE_FEATURES + ENGINEERED_FEATURES


# ─── Pipeline builders ────────────────────────────────────────────────────────
def build_preprocessing_pipeline() -> Pipeline:
    """
    Returns a pure scikit-learn preprocessing pipeline (no estimator).
    Suitable for use as the 'preprocessor' step inside a classifier pipeline.

    Steps:
      1. MaternalFeatureEngineer — adds MAP, PulsePressure, AgeRiskBucket
      2. IQRCapper                — Winsorize outliers (fit on train only)
      3. StandardScaler           — zero-mean, unit-variance (fit on train only)
    """
    return Pipeline([
        ("feature_engineer", MaternalFeatureEngineer()),
        ("capper", IQRCapper()),
        ("scaler", StandardScaler()),
    ])


def build_pipeline_with_smote(classifier) -> ImbPipeline:
    """
    Returns an imbalanced-learn pipeline that applies SMOTE *after*
    preprocessing but *before* the classifier, and only on training data.

    SMOTE is intentionally placed inside the pipeline so that it is NEVER
    applied to validation or test data. This prevents synthetic minority
    samples from leaking into evaluation sets.

    Parameters
    ----------
    classifier : sklearn estimator
        A fitted or unfitted classifier (e.g. RandomForestClassifier).

    Returns
    -------
    ImbPipeline
        imbalanced-learn Pipeline with preprocessing → SMOTE → classifier.
    """
    return ImbPipeline([
        ("feature_engineer", MaternalFeatureEngineer()),
        ("capper", IQRCapper()),
        ("scaler", StandardScaler()),
        ("smote", SMOTE(random_state=42, k_neighbors=5)),
        ("classifier", classifier),
    ])



def prepare_X_y(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    """
    Split a raw (or processed) DataFrame into features X and binary target y.

    Parameters
    ----------
    df : pd.DataFrame
        DataFrame containing BASE_FEATURES and 'RiskLevel' column.

    Returns
    -------
    X : pd.DataFrame  — feature matrix (base features only; pipeline adds engineered)
    y : pd.Series     — binary target (0 = low-risk, 1 = high-risk)
    """
    X = df[BASE_FEATURES].copy()
    y = encode_target(df["RiskLevel"])
    return X, y


if __name__ == "__main__":
    import logging
    from pathlib import Path

    logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

    from data_loader import load_raw

    df = load_raw()
    X, y = prepare_X_y(df)
    print(f"X shape: {X.shape}, y distribution:\n{y.value_counts()}")

    pipe = build_preprocessing_pipeline()
    X_transformed = pipe.fit_transform(X)
    print(f"Transformed shape: {X_transformed.shape}")
    print("Columns after engineering:", ALL_FEATURES)
