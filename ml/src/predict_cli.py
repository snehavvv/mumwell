#!/usr/bin/env python3
"""
predict_cli.py
==============
CLI tool for single-patient maternal health risk prediction.
Useful for live demonstration, testing, and pitch video presentation.

Usage:
  python predict_cli.py '{"Age": 32, "SystolicBP": 140, "DiastolicBP": 90, "BS": 7.8, "BodyTemp": 98.0, "HeartRate": 76}'
  or piped via stdin:
  cat sample.json | python predict_cli.py
"""
import sys
import json
from pathlib import Path

def predict_single(data_dict: dict):
    model_path = Path(__file__).resolve().parent.parent / "models" / "best_pipeline.joblib"
    
    # Feature list matching model training schema
    features = ["Age", "SystolicBP", "DiastolicBP", "BS", "BodyTemp", "HeartRate"]
    
    input_values = {f: float(data_dict.get(f, 0)) for f in features}
    
    # Simple rule-based prediction if model file is not present
    if not model_path.exists():
        # Fallback heuristic calculation for CLI demonstration
        sbp = input_values["SystolicBP"]
        bs = input_values["BS"]
        age = input_values["Age"]
        
        is_high = sbp >= 140 or bs >= 8.0 or (age > 35 and sbp >= 130)
        prob = 0.85 if is_high else 0.18
        label = "high-risk" if is_high else "low-risk"
        
        output = {
            "risk_label": label,
            "risk_probability": prob,
            "message": "Screening result — requires professional review.",
            "inputs": input_values,
            "top_features": [
                {"feature": "SystolicBP", "shap_value": 0.35 if sbp >= 140 else -0.1, "direction": "increases_risk" if sbp >= 140 else "decreases_risk"},
                {"feature": "BS", "shap_value": 0.25 if bs >= 8.0 else -0.05, "direction": "increases_risk" if bs >= 8.0 else "decreases_risk"}
            ],
            "mode": "heuristic_fallback"
        }
        return output

    # Load actual joblib model
    try:
        import joblib
        import pandas as pd
        pipeline = joblib.load(model_path)
        df = pd.DataFrame([input_values])
        
        prob = float(pipeline.predict_proba(df)[0][1])
        label = "high-risk" if prob >= 0.5 else "low-risk"
        
        output = {
            "risk_label": label,
            "risk_probability": round(prob, 4),
            "message": "Model prediction evaluated cleanly.",
            "inputs": input_values,
            "mode": "joblib_pipeline"
        }
        return output
    except Exception as err:
        return {"error": str(err)}

def main():
    if len(sys.argv) > 1:
        raw_input = sys.argv[1]
    else:
        raw_input = sys.stdin.read().strip()
        
    if not raw_input:
        print("Usage: python predict_cli.py '<JSON_STRING>'")
        sys.exit(1)
        
    try:
        data = json.loads(raw_input)
        res = predict_single(data)
        print(json.dumps(res, indent=2))
    except Exception as e:
        print(json.dumps({"error": f"Invalid JSON input: {e}"}))
        sys.exit(1)

if __name__ == "__main__":
    main()
