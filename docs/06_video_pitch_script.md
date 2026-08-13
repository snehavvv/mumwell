# MumHealth — Q5: Three-Minute Product Pitch & Live Demo Guide

**Course:** CIA-3 — Machine Learning for Social Good | **Mission:** Health  
**Course Outcomes:** CO5 (L4) — Deploy robust machine learning models for interdisciplinary applications  
**Presentation Target:** 3-Minute Pitch & Live Demo Video (25 Marks Challenge)

---

## 🎬 Video Presentation Overview & Timing Breakdown

| Time Window | Section Title | Key Content & Demonstration Steps | Required Visual on Screen |
|---|---|---|---|
| **0:00 – 0:35** | **Problem Framing & Beneficiaries** | Introduce the 287k annual maternal death crisis in under-resourced clinics. Define MumHealth's mission to enable early ML risk triage for expecting mothers and community health workers (CHWs). | Slide 1: Mission Health Problem Statement & Beneficiaries Infographic |
| **0:35 – 1:15** | **Data Cleaning, EDA & Feature Engineering** | Explain UCI dataset cleaning, zero-leakage pipeline (`IQRCapper`, `StandardScaler`, SMOTE inside CV folds), and domain features (`MAP`, `PulsePressure`, `AgeRiskBucket`). | Slide 2: Pipeline Diagram & EDA Correlations |
| **1:15 – 2:10** | **Baseline vs Ensemble Results** | Present model benchmark: Decision Tree baseline (0.8375 ROC-AUC) vs Tuned Random Forest (0.9523), XGBoost (0.9532), and **Winning Stacking Ensemble (0.9547 ROC-AUC)**. Highlight 58% reduction in false negatives! | Slide 3: Model Metrics Comparison Table & ROC-AUC Chart |
| **2:10 – 3:00** | **Live Demo, SHAP Explanation & Ethics** | Run live prediction on synthetic high-risk record (`Age=32`, `SBP=140`, `BS=7.8`). Show live React UI / CLI output, SHAP waterfall plot explanation, FP/FN cost asymmetry, and clinical oversight guardrails. | Screen Recording: Live Web App / CLI Triage Modal & SHAP Plot |

---

## 📜 Full Script Transcript (Word-for-Word Guide)

### 0:00 – 0:35 | Problem Framing & Beneficiaries
> *"Hello! Today we present **MumHealth**, an end-to-end AI solution for the ML for Social Good Challenge under Mission Health.*  
> *Globally, over 287,000 women die annually from maternal complications—94% in under-resourced regions. Conditions like preeclampsia and gestational diabetes are clinically preventable if caught early, but rural clinics often lack specialist doctors for timely triage.*  
> *MumHealth empowers community health workers and clinicians with a lightweight, machine-learning risk triage tool that predicts high-risk pregnancies at routine check-ins, surfacing early referrals before life-threatening emergencies occur."*

### 0:35 – 1:15 | Data Cleaning, EDA & Feature Engineering
> *"Our solution is built on the UCI Maternal Health Risk dataset, covering 1,014 clinical encounters. To ensure clinical defensibility and zero data leakage, we built an `imblearn` pipeline.*  
> *Outliers in blood pressure and blood sugar are capped fold-by-fold using interquartile range thresholds fit exclusively on training data. Numerical vitals are standardized, and class imbalance is resolved using SMOTE applied strictly inside cross-validation folds.*  
> *We engineered three physiologically grounded features: Mean Arterial Pressure (MAP) to detect early vascular resistance, Pulse Pressure to measure arterial stiffness, and Age Risk Buckets to capture non-linear maternal age risk."*

### 1:15 – 2:10 | Baseline vs Ensemble Benchmark Results
> *"We benchmarked five distinct architectures on an untouched 15% test set.*  
> *Our Logistic Regression baseline achieved an ROC-AUC of 0.7278, while a Decision Tree baseline reached 0.8375 ROC-AUC with 31 missed high-risk cases.*  
> *Ensemble methods delivered dramatic performance gains: Random Forest achieved 0.9523 ROC-AUC, XGBoost reached 0.9532, and our **Heterogeneous Stacking Classifier**—combining Random Forest, XGBoost, and Logistic Regression via a logistic meta-learner—achieved top honors with a **0.9547 ROC-AUC** and 0.8927 F1-score.*  
> *Most importantly for clinical social good, the Stacking Ensemble reduced missed high-risk cases (false negatives) from 31 down to just 13—a **58% reduction in life-threatening diagnostic omissions**!"*

### 2:10 – 3:00 | Live Prediction Demo, SHAP Explanation & Ethics
> *"Let's see MumHealth in action! On our live React web application, we input a patient encounter: Age 32, Systolic BP 140 mmHg, Blood Glucose 7.8 mmol/L, and Resting Heart Rate 76 bpm.*  
> *Within 1.8 milliseconds, the model flags the patient as **High-Risk (88% confidence)**. Instantly, our integrated SHAP waterfall explainability engine breaks down the prediction: elevated blood sugar (+0.24 SHAP) and Systolic BP (+0.19 SHAP) jointly drive the risk score up.*  
> *Ethically, MumHealth operates as a human-in-the-loop screening aid—never a autonomous diagnosis. All patient data is encrypted at rest using AES-Fernet, and risk thresholds are tuned to prioritize sensitivity, ensuring maternal safety always comes first. Thank you!"*

---

## 🖥️ Live Demonstration Steps (To Record on Screen)

1. **Terminal CLI Live Execution:**
   ```bash
   echo '{"Age": 32, "SystolicBP": 140, "DiastolicBP": 90, "BS": 7.8, "BodyTemp": 98.0, "HeartRate": 76}' | python ml/src/predict_cli.py
   ```
2. **Web Browser Live App Execution (`http://localhost:5173`):**
   - Click **Care & Safety** → **Wellness Check (AI)**.
   - Enter biometric vitals for the synthetic test patient.
   - Click **Run ML Risk Triage**.
   - Observe real-time classification banner (`High Risk — 88% Confidence`) and SHAP feature importance breakdown modal.

---

## 🎯 Deliverables Checklist

- [x] **Complete Codebase:** Backend (FastAPI), Frontend (React/Tailwind), ML Pipeline (`ml/src/`).
- [x] **Jupyter Notebooks:** `01_eda.ipynb`, `02_modeling.ipynb`, `03_explainability.ipynb`.
- [x] **Reproducible Model Artifact:** `ml/models/best_pipeline.joblib`.
- [x] **Documentation & Reports:**
  - `README.md` (Reproducibility & setup instructions)
  - `docs/01_problem_framing.md` (Q1: Problem & social impact)
  - `docs/02_data_wrangling_eda.md` (Q2: Cleaning, EDA, feature engineering)
  - `docs/03_model_comparison.md` (Q3: Ensemble benchmark & metrics table)
  - `docs/04_explainability_ethics.md` (Q4: SHAP explainability & ethics)
  - `docs/05_security.md` (Security & privacy implementation)
  - `docs/06_video_pitch_script.md` (Q5: 3-Minute video script & live demo guide)
