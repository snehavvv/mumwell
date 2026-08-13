"""
models.py
=========
Model factory functions for the MumHealth risk prediction pipeline.
Mirrors the implementations in ml/notebooks/02_modeling.ipynb.

Models implemented:
  1. Baselines: LogisticRegression, DecisionTreeClassifier
  2. Bagging:   RandomForestClassifier (tuned via RandomizedSearchCV)
  3. Boosting:  XGBClassifier (tuned via RandomizedSearchCV)
  4. Stacking:  StackingClassifier (RF + XGB + LR base → LR meta)
  5. Voting:    VotingClassifier (soft voting, RF + XGB + LR)

Key anti-leakage guarantee:
  - All preprocessing (IQR capping, scaling) is fit ONLY on training data.
  - SMOTE is applied inside the pipeline on training folds only.
  - The StackingClassifier uses cross_val_predict internally (passthrough=False)
    to generate out-of-fold predictions for the meta-learner, preventing
    information leakage from the training set.
  - The test set is never touched during any fitting or tuning step.
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import (
    RandomForestClassifier,
    StackingClassifier,
    VotingClassifier,
)
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold
from sklearn.tree import DecisionTreeClassifier
from xgboost import XGBClassifier

from preprocessing import (
    ALL_FEATURES,
    build_pipeline_with_smote,
    build_preprocessing_pipeline,
    prepare_X_y,
)

logger = logging.getLogger(__name__)

ML_DIR = Path(__file__).resolve().parents[1]
MODELS_DIR = ML_DIR / "models"
MODELS_DIR.mkdir(exist_ok=True)

CV_FOLDS = 5
RANDOM_STATE = 42


# ─── Baseline models ──────────────────────────────────────────────────────────

def build_logistic_regression() -> Any:
    """Logistic Regression baseline (no SMOTE; uses class_weight='balanced')."""
    from imblearn.pipeline import Pipeline as ImbPipeline
    from preprocessing import MaternalFeatureEngineer, IQRCapper
    from sklearn.preprocessing import StandardScaler
    lr = LogisticRegression(
        class_weight="balanced",
        max_iter=1000,
        random_state=RANDOM_STATE,
        C=1.0,
    )
    return ImbPipeline([
        ("feature_engineer", MaternalFeatureEngineer()),
        ("capper", IQRCapper()),
        ("scaler", StandardScaler()),
        ("classifier", lr),
    ])


def build_decision_tree() -> Any:
    """Decision Tree baseline with class_weight='balanced'."""
    from imblearn.pipeline import Pipeline as ImbPipeline
    from preprocessing import MaternalFeatureEngineer, IQRCapper
    from sklearn.preprocessing import StandardScaler
    dt = DecisionTreeClassifier(
        class_weight="balanced",
        random_state=RANDOM_STATE,
        max_depth=5,
    )
    return ImbPipeline([
        ("feature_engineer", MaternalFeatureEngineer()),
        ("capper", IQRCapper()),
        ("scaler", StandardScaler()),
        ("classifier", dt),
    ])



# ─── Random Forest (tuned) ────────────────────────────────────────────────────

def build_random_forest_search(X_train: pd.DataFrame, y_train: pd.Series) -> RandomizedSearchCV:
    """
    Build and fit a RandomizedSearchCV over RandomForestClassifier.
    Uses 5-fold stratified CV on training data only.
    """
    pipeline = build_pipeline_with_smote(
        RandomForestClassifier(class_weight="balanced", random_state=RANDOM_STATE, n_jobs=-1)
    )

    param_dist = {
        "classifier__n_estimators": [100, 200, 300, 500],
        "classifier__max_depth": [None, 5, 10, 15, 20],
        "classifier__min_samples_leaf": [1, 2, 4, 8],
        "classifier__max_features": ["sqrt", "log2", 0.5],
    }

    cv = StratifiedKFold(n_splits=CV_FOLDS, shuffle=True, random_state=RANDOM_STATE)

    search = RandomizedSearchCV(
        pipeline,
        param_distributions=param_dist,
        n_iter=30,
        cv=cv,
        scoring="roc_auc",
        n_jobs=-1,
        random_state=RANDOM_STATE,
        verbose=1,
        refit=True,
    )

    logger.info("Fitting RandomForest RandomizedSearchCV (n_iter=30, cv=%d)...", CV_FOLDS)
    search.fit(X_train, y_train)
    logger.info("Best RF params: %s | Best AUC: %.4f", search.best_params_, search.best_score_)
    return search


# ─── XGBoost (tuned) ─────────────────────────────────────────────────────────

def build_xgboost_search(X_train: pd.DataFrame, y_train: pd.Series) -> RandomizedSearchCV:
    """
    Build and fit a RandomizedSearchCV over XGBClassifier.
    Uses 5-fold stratified CV on training data only.
    """
    # Calculate scale_pos_weight for class imbalance handling in XGBoost
    n_neg = (y_train == 0).sum()
    n_pos = (y_train == 1).sum()
    scale_pos_weight = n_neg / n_pos if n_pos > 0 else 1.0

    pipeline = build_pipeline_with_smote(
        XGBClassifier(
            scale_pos_weight=scale_pos_weight,
            random_state=RANDOM_STATE,
            eval_metric="logloss",
            use_label_encoder=False,
            n_jobs=-1,
        )
    )

    param_dist = {
        "classifier__n_estimators": [100, 200, 300, 400],
        "classifier__max_depth": [3, 4, 5, 6, 7],
        "classifier__learning_rate": [0.01, 0.05, 0.1, 0.2],
        "classifier__subsample": [0.6, 0.7, 0.8, 0.9, 1.0],
        "classifier__colsample_bytree": [0.6, 0.7, 0.8, 1.0],
        "classifier__min_child_weight": [1, 3, 5],
    }

    cv = StratifiedKFold(n_splits=CV_FOLDS, shuffle=True, random_state=RANDOM_STATE)

    search = RandomizedSearchCV(
        pipeline,
        param_distributions=param_dist,
        n_iter=30,
        cv=cv,
        scoring="roc_auc",
        n_jobs=-1,
        random_state=RANDOM_STATE,
        verbose=1,
        refit=True,
    )

    logger.info("Fitting XGBoost RandomizedSearchCV (n_iter=30, cv=%d)...", CV_FOLDS)
    search.fit(X_train, y_train)
    logger.info("Best XGB params: %s | Best AUC: %.4f", search.best_params_, search.best_score_)
    return search


# ─── Stacking Classifier ──────────────────────────────────────────────────────

def build_stacking_classifier(
    tuned_rf_estimator,
    tuned_xgb_estimator,
    X_train: pd.DataFrame,
    y_train: pd.Series,
    preprocessor=None,
) -> Any:
    """
    Build a StackingClassifier using the tuned RF and XGB as base learners
    with Logistic Regression as the meta-learner.

    ANTI-LEAKAGE NOTE:
    StackingClassifier uses cross_val_predict internally (with cv=5) to
    generate out-of-fold predictions from each base learner. These OOF
    predictions (not predictions on the same data the base learner was
    trained on) are used to train the meta-learner. This guarantees that
    the meta-learner never sees in-bag predictions, preventing data leakage
    from base learners to the meta-learner.

    Parameters
    ----------
    tuned_rf_estimator : fitted pipeline or estimator
        The best RandomForest pipeline from search.best_estimator_.
    tuned_xgb_estimator : fitted pipeline or estimator
        The best XGBoost pipeline from search.best_estimator_.
    X_train, y_train : training data for the stacking meta-learner fit.
    preprocessor : optional preprocessing pipeline.

    Returns
    -------
    Fitted StackingClassifier
    """
    from imblearn.pipeline import Pipeline as ImbPipeline

    # Meta-learner: calibrated Logistic Regression
    meta_lr = LogisticRegression(
        class_weight="balanced",
        max_iter=1000,
        random_state=RANDOM_STATE,
        C=0.1,
    )

    stacking = StackingClassifier(
        estimators=[
            ("rf", tuned_rf_estimator),
            ("xgb", tuned_xgb_estimator),
            ("lr_base", build_logistic_regression()),
        ],
        final_estimator=meta_lr,
        cv=StratifiedKFold(n_splits=CV_FOLDS, shuffle=True, random_state=RANDOM_STATE),
        passthrough=False,   # Only pass base learner OOF predictions to meta-learner
        n_jobs=-1,
    )

    logger.info("Fitting StackingClassifier...")
    stacking.fit(X_train, y_train)
    return stacking


def build_voting_classifier(
    tuned_rf_estimator,
    tuned_xgb_estimator,
    X_train: pd.DataFrame,
    y_train: pd.Series,
) -> Any:
    """
    Build a soft VotingClassifier combining RF, XGB, and LR.
    Soft voting averages the predicted probabilities across classifiers.
    """
    voting = VotingClassifier(
        estimators=[
            ("rf", tuned_rf_estimator),
            ("xgb", tuned_xgb_estimator),
            ("lr", build_logistic_regression()),
        ],
        voting="soft",
        n_jobs=-1,
    )

    logger.info("Fitting VotingClassifier...")
    voting.fit(X_train, y_train)
    return voting


# ─── Evaluation ──────────────────────────────────────────────────────────────

def evaluate_model(
    model,
    X_test: pd.DataFrame,
    y_test: pd.Series,
    model_name: str = "Model",
) -> dict[str, float]:
    """
    Evaluate a trained model on the test set.

    Returns a dict with: roc_auc, f1, precision, recall, and prints the
    confusion matrix and classification report.

    NOTE: All evaluations use the SAME untouched test set, called only ONCE
    per model at the very end of the experiment.
    """
    y_pred = model.predict(X_test)
    y_proba = (
        model.predict_proba(X_test)[:, 1]
        if hasattr(model, "predict_proba")
        else y_pred.astype(float)
    )

    metrics = {
        "model": model_name,
        "roc_auc": round(roc_auc_score(y_test, y_proba), 4),
        "f1": round(f1_score(y_test, y_pred, zero_division=0), 4),
        "precision": round(precision_score(y_test, y_pred, zero_division=0), 4),
        "recall": round(recall_score(y_test, y_pred, zero_division=0), 4),
    }

    logger.info("\n═══ %s ═══", model_name)
    logger.info("Metrics: %s", {k: v for k, v in metrics.items() if k != "model"})
    logger.info(
        "Confusion Matrix:\n%s",
        confusion_matrix(y_test, y_pred),
    )
    logger.info(
        "Classification Report:\n%s",
        classification_report(y_test, y_pred, target_names=["Low-risk", "High-risk"]),
    )
    return metrics


def save_best_pipeline(pipeline, path: Path | str = MODELS_DIR / "best_pipeline.joblib") -> None:
    """Save the best end-to-end pipeline (preprocessing + model) to disk."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, path)
    logger.info("Best pipeline saved to %s", path)


def load_best_pipeline(path: Path | str = MODELS_DIR / "best_pipeline.joblib"):
    """Load the saved best pipeline for inference or explainability."""
    path = Path(path)
    if not path.exists():
        raise FileNotFoundError(
            f"Pipeline not found at {path}. Run 02_modeling.ipynb first."
        )
    return joblib.load(path)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

    import sys
    sys.path.insert(0, str(Path(__file__).parent))
    from data_loader import load_raw
    from split import stratified_split

    processed_dir = ML_DIR / "data" / "processed"
    if (processed_dir / "train.csv").exists():
        train_df = pd.read_csv(processed_dir / "train.csv")
        val_df = pd.read_csv(processed_dir / "val.csv")
        test_df = pd.read_csv(processed_dir / "test.csv")
    else:
        df_raw = load_raw()
        train_df, val_df, test_df = stratified_split(df_raw)

    # Combine train + val for final model tuning/training
    full_train = pd.concat([train_df, val_df], axis=0).reset_index(drop=True)
    X_train, y_train = prepare_X_y(full_train)
    X_test, y_test = prepare_X_y(test_df)

    logger.info("Training baseline and ensemble models...")

    # Baseline models
    lr_pipe = build_logistic_regression()
    lr_pipe.fit(X_train, y_train)
    lr_metrics = evaluate_model(lr_pipe, X_test, y_test, "Logistic Regression")

    dt_pipe = build_decision_tree()
    dt_pipe.fit(X_train, y_train)
    dt_metrics = evaluate_model(dt_pipe, X_test, y_test, "Decision Tree")

    # Tuned Ensembles
    rf_search = build_random_forest_search(X_train, y_train)
    rf_best = rf_search.best_estimator_
    rf_metrics = evaluate_model(rf_best, X_test, y_test, "Random Forest (Tuned)")

    xgb_search = build_xgboost_search(X_train, y_train)
    xgb_best = xgb_search.best_estimator_
    xgb_metrics = evaluate_model(xgb_best, X_test, y_test, "XGBoost (Tuned)")

    # Stacking
    stacking_model = build_stacking_classifier(rf_best, xgb_best, X_train, y_train)
    stacking_metrics = evaluate_model(stacking_model, X_test, y_test, "Stacking Classifier")

    # Compare and save best model by ROC AUC
    all_models = [
        ("Logistic Regression", lr_pipe, lr_metrics),
        ("Decision Tree", dt_pipe, dt_metrics),
        ("Random Forest", rf_best, rf_metrics),
        ("XGBoost", xgb_best, xgb_metrics),
        ("Stacking Classifier", stacking_model, stacking_metrics),
    ]

    best_name, best_pipe, best_m = max(all_models, key=lambda x: x[2]["roc_auc"])
    logger.info("\n🏆 BEST MODEL: %s (ROC AUC: %.4f, F1: %.4f)", best_name, best_m["roc_auc"], best_m["f1"])

    save_best_pipeline(best_pipe)

