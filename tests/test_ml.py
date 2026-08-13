"""
test_ml.py — Unit & Integration tests for ML pipeline & preprocessing
"""
import sys
from pathlib import Path
import pandas as pd
import numpy as np
import pytest

ML_SRC = Path(__file__).resolve().parents[1] / "ml" / "src"
sys.path.insert(0, str(ML_SRC))

from data_loader import load_raw
from preprocessing import MaternalFeatureEngineer, IQRCapper, build_preprocessing_pipeline, prepare_X_y
from split import stratified_split
from predict_cli import predict_single

def test_data_loader():
    df = load_raw()
    assert isinstance(df, pd.DataFrame)
    assert len(df) >= 100
    for col in ["Age", "SystolicBP", "DiastolicBP", "BS", "BodyTemp", "HeartRate", "RiskLevel"]:
        assert col in df.columns

def test_feature_engineer():
    df = pd.DataFrame({
        "Age": [32.0, 17.0, 42.0],
        "SystolicBP": [140.0, 110.0, 130.0],
        "DiastolicBP": [90.0, 70.0, 85.0],
        "BS": [7.8, 6.0, 8.5],
        "BodyTemp": [98.0, 98.6, 99.0],
        "HeartRate": [76.0, 72.0, 80.0],
    })
    fe = MaternalFeatureEngineer()
    df_eng = fe.transform(df)
    
    assert "MAP" in df_eng.columns
    assert "PulsePressure" in df_eng.columns
    assert "AgeRiskBucket" in df_eng.columns
    
    # Check MAP formula: (140 + 2*90) / 3 = 320 / 3 = 106.6667
    assert np.isclose(df_eng.loc[0, "MAP"], 106.6667, atol=0.01)
    # Check PulsePressure formula: 140 - 90 = 50
    assert df_eng.loc[0, "PulsePressure"] == 50.0
    # Check AgeRiskBucket: 32 -> 0, 17 -> 2 (<18), 42 -> 2 (>=40)
    assert df_eng.loc[0, "AgeRiskBucket"] == 0
    assert df_eng.loc[1, "AgeRiskBucket"] == 2
    assert df_eng.loc[2, "AgeRiskBucket"] == 2

def test_iqr_capper():
    df = pd.DataFrame({
        "Age": [20.0, 30.0, 25.0, 28.0, 150.0], # 150 is outlier
        "SystolicBP": [120.0, 110.0, 130.0, 125.0, 115.0],
        "DiastolicBP": [80.0, 75.0, 85.0, 80.0, 78.0],
        "BS": [6.5, 7.0, 6.8, 7.2, 6.9],
        "BodyTemp": [98.0, 98.6, 98.4, 98.2, 98.5],
        "HeartRate": [72.0, 75.0, 70.0, 74.0, 73.0],
    })
    capper = IQRCapper()
    capper.fit(df)
    df_capped = capper.transform(df)
    assert df_capped.loc[4, "Age"] < 150.0

def test_stratified_split():
    df = load_raw()
    train_df, val_df, test_df = stratified_split(df, save=False)
    assert len(train_df) + len(val_df) + len(test_df) == len(df)
    assert abs(len(train_df) / len(df) - 0.70) < 0.05

def test_predict_cli():
    sample_input = {
        "Age": 32, "SystolicBP": 140, "DiastolicBP": 90,
        "BS": 7.8, "BodyTemp": 98.0, "HeartRate": 76
    }
    result = predict_single(sample_input)
    assert "risk_label" in result
    assert result["risk_label"] in ["high-risk", "low-risk"]
    assert "risk_probability" in result
