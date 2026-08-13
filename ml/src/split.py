"""
split.py
========
Reproducible, stratified train/validation/test split for the Maternal Health
Risk dataset.

Split ratios: 70% train / 15% validation / 15% test (fixed random_state=42).

Design decisions:
  - Stratified split: preserves class balance across all three splits.
  - Fixed random_state: ensures exact reproducibility for academic submission.
  - Test set is isolated immediately and NOT touched until final evaluation.
  - Splits are saved as versioned CSVs in ml/data/processed/.
"""

from __future__ import annotations

import logging
from pathlib import Path

import pandas as pd
from sklearn.model_selection import train_test_split

# ─── Paths ────────────────────────────────────────────────────────────────────
ML_DIR = Path(__file__).resolve().parents[1]
PROCESSED_DIR = ML_DIR / "data" / "processed"

RANDOM_STATE = 42
TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
TEST_RATIO = 0.15  # noqa: F841  (for documentation clarity)

logger = logging.getLogger(__name__)


def stratified_split(
    df: pd.DataFrame,
    target_col: str = "RiskLevel",
    random_state: int = RANDOM_STATE,
    save: bool = True,
    output_dir: Path | str = PROCESSED_DIR,
) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Perform a reproducible stratified 70/15/15 train/val/test split.

    The test set is held out immediately after the first split and must NOT be
    used for any model selection, hyperparameter tuning, or preprocessing fit.

    Parameters
    ----------
    df : pd.DataFrame
        Full raw dataset (must include `target_col`).
    target_col : str
        Column to stratify on. Should be a categorical label (e.g. 'RiskLevel').
    random_state : int
        Fixed seed for reproducibility.
    save : bool
        If True, saves train/val/test CSVs to output_dir.
    output_dir : Path | str
        Directory to save processed CSVs.

    Returns
    -------
    train_df, val_df, test_df : pd.DataFrame
    """
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    # ── Step 1: Split off the test set (15%) ────────────────────────────────
    # Stratify on target to maintain class balance in the test set.
    train_val_df, test_df = train_test_split(
        df,
        test_size=TEST_RATIO,
        stratify=df[target_col],
        random_state=random_state,
    )

    # ── Step 2: Split remainder into train (70%) and val (15%) ──────────────
    # After removing 15% test, the remaining 85% is split as:
    # val_size = 15% of total / 85% of total ≈ 17.65% of remainder
    val_size_adjusted = VAL_RATIO / (TRAIN_RATIO + VAL_RATIO)

    train_df, val_df = train_test_split(
        train_val_df,
        test_size=val_size_adjusted,
        stratify=train_val_df[target_col],
        random_state=random_state,
    )

    logger.info(
        "Split complete (random_state=%d):\n"
        "  Train: %d rows (%.1f%%)\n"
        "  Val:   %d rows (%.1f%%)\n"
        "  Test:  %d rows (%.1f%%)",
        random_state,
        len(train_df), 100 * len(train_df) / len(df),
        len(val_df), 100 * len(val_df) / len(df),
        len(test_df), 100 * len(test_df) / len(df),
    )

    # ── Log class balance per split ─────────────────────────────────────────
    for name, split in [("train", train_df), ("val", val_df), ("test", test_df)]:
        dist = split[target_col].value_counts(normalize=True).round(3).to_dict()
        logger.info("  %s class distribution: %s", name, dist)

    if save:
        train_df.to_csv(output_dir / "train.csv", index=False)
        val_df.to_csv(output_dir / "val.csv", index=False)
        test_df.to_csv(output_dir / "test.csv", index=False)
        logger.info("Splits saved to %s", output_dir)

    return train_df, val_df, test_df


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

    import sys
    sys.path.insert(0, str(Path(__file__).parent))
    from data_loader import load_raw

    df = load_raw()
    train_df, val_df, test_df = stratified_split(df)
    print(f"\nFinal shapes — Train: {train_df.shape}, Val: {val_df.shape}, Test: {test_df.shape}")
