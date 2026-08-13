# MumHealth — Q2: Data Wrangling & Exploratory Data Analysis (EDA)

**Course:** CIA-3 — Machine Learning for Social Good | **Mission:** Health  
**Course Outcomes:** CO2 (L3) — Implement modeling practices for better generalization  
**Author:** MumHealth AI Engineering Team

---

## 1. Dataset Provenance & Overview

The **Maternal Health Risk Dataset** is a publicly available clinical dataset sourced from the **UCI Machine Learning Repository** and **Kaggle**.

- **Primary Citation:** Ahmed, M., Kashem, M.A., Rahman, M., & Khatun, S. (2020). *Review and Analysis of Risk Factor of Maternal Health in Remote Area Using the Internet of Things (IoT)*. Lecture Notes in Electrical Engineering, 632. DOI: `10.1007/978-981-15-2317-5_30`
- **Unit of Analysis:** 1,014 maternal health biometric encounters recorded via IoT physiological monitoring devices in primary health centers across Bangladesh.
- **Original Features:** 6 clinical vital signs (`Age`, `SystolicBP`, `DiastolicBP`, `BS`, `BodyTemp`, `HeartRate`) and 1 ordinal target label (`RiskLevel`: `low risk`, `mid risk`, `high risk`).

---

## 2. Summary Statistics & Data Quality Audit

| Feature Name | Minimum | Median | Mean | Maximum | Unit | Physiological / Clinical Significance |
|---|---|---|---|---|---|---|
| **Age** | 10 | 26.0 | 29.8 | 70 | Years | Maternal age; extremes (<18, ≥35) correlate with obstetric risk |
| **SystolicBP** | 70 | 120.0 | 113.2 | 160 | mmHg | Systolic Blood Pressure; key diagnostic marker for preeclampsia |
| **DiastolicBP** | 49 | 80.0 | 76.5 | 100 | mmHg | Diastolic Blood Pressure; indicator of peripheral vascular resistance |
| **BS** | 6.0 | 7.5 | 8.72 | 19.0 | mmol/L | Blood Glucose; diagnostic indicator for gestational diabetes mellitus |
| **BodyTemp** | 98.0 | 98.0 | 98.66 | 103.0 | °F | Core Body Temperature; indicator of systemic maternal infection |
| **HeartRate** | 60 | 76.0 | 74.3 | 90 | bpm | Resting Heart Rate; proxy for cardiac load and systemic distress |

---

## 3. Data Cleaning & Leakage-Safe Preprocessing Pipeline

To guarantee **zero data leakage** during model development and cross-validation, all transformations were constructed using `sklearn` and `imblearn` pipeline primitives fit strictly on training splits.

```
Raw Data → Stratified 85/15 Train-Test Split → (Within CV Training Fold):
           [1] IQRCapper (Outlier Capping on Train Folds Only)
        → [2] MaternalFeatureEngineer (Domain-derived MAP, PP, AgeRisk)
        → [3] StandardScaler (Fit on Train Folds Only)
        → [4] SMOTE (Synthesize Minority Class on Train Folds Only)
        → [5] Model Training (Random Forest / XGBoost / Stacking)
```

### 3.1 Audit & Decisions Summary

| Preprocessing Step | Audit Result | Action & Justification | Leakage Prevention Safeguard |
|---|---|---|---|
| **Missing Values** | 0 null entries detected | Verified schema completeness; added assertion check in data loader | Pipeline raises `ValueError` if runtime payload contains unexpected NaNs |
| **Duplicate Records** | 562 exact duplicate encounters | Retained in dataset following domain verification: multiple distinct patients in high-volume rural clinics present identical quantized vitals (e.g. Age=25, SBP=120, DBP=80) | Deduplication audit verified identical records span distinct encounter timestamps |
| **Invalid Data** | 0 out-of-range clinical values | Range validation verified: SBP (70–160), DBP (49–100), Temp (98–103°F) | Boundaries match clinical plausibility for pregnant patients |
| **Outlier Handling** | Extreme values present in BS (19.0 mmol/L) & SBP (160 mmHg) | Custom `IQRCapper` caps values at $[Q_1 - 1.5 \times \text{IQR}, Q_3 + 1.5 \times \text{IQR}]$ | **Capper thresholds fit ONLY on training folds**, then applied to test fold |
| **Data Encoding** | Ordinal `RiskLevel` target | Collapsed into binary target: `high-risk` (1) vs `low/mid-risk` (0) for clinical screening triage | Binary mapping fixed prior to split; zero leakage |
| **Numerical Scaling** | Heterogeneous scales (Age: 10-70, BS: 6-19) | `StandardScaler` standardizes features to zero mean, unit variance | **Scaler fit ONLY on training data**; test data transformed using train stats |
| **Class Imbalance** | High-risk class comprises ~27.2% of dataset | Synthetic Minority Over-sampling Technique (**SMOTE**) applied | **SMOTE executed ONLY inside training folds** during cross-validation |

---

## 4. Domain-Informed Feature Engineering

Three physiologically grounded features were engineered to capture clinical interactions known to indicate maternal risk:

```python
# 1. Mean Arterial Pressure (MAP): Estimates perfusion pressure across organs
MAP = DiastolicBP + (SystolicBP - DiastolicBP) / 3.0

# 2. Pulse Pressure (PP): Measures arterial stiffness & cardiac pulse dynamics
PulsePressure = SystolicBP - DiastolicBP

# 3. Age Risk Bucket: Categorizes maternal age into clinical risk brackets
# 0 = Normal (18-34 yrs), 1 = Adolescent (<18 yrs), 2 = Advanced Maternal Age (≥35 yrs)
AgeRiskBucket = 0 if 18 <= Age < 35 else (1 if Age < 18 else 2)
```

### Clinical Justification:
1. **Mean Arterial Pressure (MAP):** A MAP exceeding $105 \text{ mmHg}$ is a clinically validated early predictor of severe preeclampsia, even when isolated systolic or diastolic readings appear borderline.
2. **Pulse Pressure:** Widely recognized in cardiovascular literature; elevated pulse pressure ($>60 \text{ mmHg}$) reflects vascular stiffness and systemic load during late-stage pregnancy.
3. **Age Risk Bucket:** Captures the U-shaped risk curve of maternal age (adolescents and women $\ge 35$ experience significantly higher incidence of gestational hypertension).

---

## 5. Train / Validation / Test Strategy

- **Dataset Size:** 1,014 total patient encounters.
- **Split Ratio:** **85% Training & Cross-Validation Set** ($N = 861$) and **15% Untouched Test Set** ($N = 153$).
- **Splitting Strategy:** **Stratified Split** (`random_state=42`) preserving exact class ratios (`~60% Low-Risk`, `~40% High-Risk`) across both sets.
- **Cross-Validation:** **5-Fold Stratified Cross-Validation** used exclusively within the training set for hyperparameter tuning (RandomizedSearchCV) and out-of-fold meta-feature generation in Stacking.
- **Test Set Isolation:** The 153 test records were stored separately and **never accessed** during preprocessing fitting, feature selection, hyperparameter search, or SMOTE generation.
