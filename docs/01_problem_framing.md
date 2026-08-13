# MumHealth — Q1: Real-World Impact Framing

**Course:** CIA-3 — Machine Learning for Social Good | **Mission:** Health  
**Course Outcomes:** CO5 (L2) — Evaluate and justify ML approaches for social impact  
**Author:** [Your Name] | **Institution:** [Your Institution]

---

## 1. Problem Statement

Maternal mortality and morbidity represent one of the most preventable global health crises. According to the World Health Organisation, approximately **287,000 women die annually from complications during pregnancy and childbirth**, with 94% of these deaths occurring in low- and middle-income countries (WHO, 2023). A significant proportion of these deaths result from conditions that are clinically detectable — such as **preeclampsia, gestational diabetes, and general obstetric high-risk factors** — but go undiagnosed in resource-constrained settings due to a shortage of specialist clinicians, diagnostic infrastructure, and timely triage systems.

**MumHealth** addresses this gap by developing an **ML-powered early-risk screening system** that flags high-risk pregnancies from routinely collected maternal health indicators. The system is designed for deployment in under-resourced clinics, rural health posts, and community health worker programmes — settings where a lightweight, automated triage aid can have outsized impact.

---

## 2. Intended Beneficiaries

| Stakeholder | How They Benefit |
|---|---|
| **Expecting mothers** (especially low-resource / rural settings) | Earlier identification of elevated risk → timely referral to specialist care before complications escalate. |
| **Community health workers (CHWs)** | A decision-support tool that flags cases requiring clinician review, reducing cognitive load and supporting non-specialist personnel. |
| **Attending clinicians** | Prioritised worklists — high-risk cases surfaced automatically, reducing missed diagnoses in high-volume clinics. |
| **Public health administrators** | Aggregate risk trends surfaced for programme planning, resource allocation, and early warning. |

---

## 3. Prediction Target

**Binary Classification Task**

| | |
|---|---|
| **Target variable** | `RiskLevel` (derived from raw `low risk / mid risk / high risk`) |
| **Encoding** | `high-risk = 1` (mid risk + high risk collapsed) · `low-risk = 0` |
| **Rationale for collapsing mid+high** | Clinical triage operates on a binary decision: *refer* vs *monitor locally*. Mid-risk pregnancies share meaningful overlap with high-risk in terms of recommended clinical action (heightened surveillance, possible specialist referral). Keeping three classes adds model complexity without improving the triage utility of the output. |
| **Unit of analysis** | One row = one patient encounter / IoT biometric reading |
| **Positive class** | `high-risk (1)` — the class for which recall is maximised |

**Input features used:**

| Feature | Clinical meaning |
|---|---|
| `Age` | Maternal age in years |
| `SystolicBP` | Systolic blood pressure (mmHg) |
| `DiastolicBP` | Diastolic blood pressure (mmHg) |
| `BS` | Blood sugar (mmol/L) |
| `BodyTemp` | Body temperature (°F) |
| `HeartRate` | Resting heart rate (bpm) |
| `MAP` *(engineered)* | Mean Arterial Pressure |
| `PulsePressure` *(engineered)* | Systolic − Diastolic |
| `AgeRiskBucket` *(engineered)* | Ordinal risk category by maternal age |

---

## 4. Measurable Impact Metrics

Three concrete operational metrics that a deployed MumHealth system could improve:

### 4.1 Earlier Referral Rate
> **Definition:** Proportion of high-risk patients referred to specialist/hospital care before 28 weeks gestation (or before the onset of acute symptoms).  
> **Baseline:** In a typical rural clinic without screening tools, referral is triggered by symptom onset (often late-stage).  
> **Target improvement:** Increase early referral rate by ≥ 20 percentage points through automated flagging at routine check-ins.

### 4.2 Reduction in Missed High-Risk Cases (False-Negative Rate)
> **Definition:** Proportion of true high-risk pregnancies that are incorrectly classified as low-risk by the screening system.  
> **Target:** Achieve a high-risk class **recall ≥ 0.90** on the held-out test set — meaning ≤ 10% of true high-risk cases are missed.  
> **Why this matters:** A missed high-risk case (false negative) can result in untreated preeclampsia, unmanaged gestational diabetes, or catastrophic obstetric emergency.

### 4.3 Time-to-Flag
> **Definition:** Time elapsed from data entry (vital signs reading) to risk-level flag being surfaced to a CHW or clinician.  
> **Target:** ≤ 2 seconds per prediction (inference only, not end-to-end clinical workflow).  
> **Significance:** Near-real-time flagging enables action at the point of care, rather than retrospective review.

---

## 5. Justification for ML (Ensemble Methods) vs Manual Triage

Manual triage in resource-constrained settings relies on rule-of-thumb thresholds (e.g., SystolicBP > 140 → possible preeclampsia). While interpretable, rule-based systems have well-documented limitations:

### 5.1 Nonlinearity of Risk
Maternal health risk is not a linear additive function of individual vitals. A patient with mildly elevated blood sugar AND mildly elevated systolic BP AND older maternal age presents a compounded risk profile that exceeds the sum of individual rule-based flags. Ensemble models naturally capture these **nonlinear, multiplicative risk combinations** through decision trees' ability to encode interaction terms.

### 5.2 Interacting Risk Factors
Features such as `SystolicBP`, `DiastolicBP`, and `HeartRate` are physiologically correlated. Decision-tree-based ensembles (Random Forest, XGBoost) handle **correlated, high-interaction feature spaces** without the multicollinearity sensitivity of logistic regression. SHAP analysis (Section Q4) will surface which interactions are most predictive.

### 5.3 Heterogeneous Ensembles — Bias/Variance Profiles
The final MumHealth model uses a **stacking ensemble** combining:

- **Random Forest** (bagging): low variance through averaging many decorrelated trees; high bias reduction through deep trees.
- **XGBoost** (boosting): sequentially corrects residual errors; strong on structured tabular data.
- **Logistic Regression** (meta-learner): calibrated probabilistic output, interpretable final layer, regularisation against overfitting.

Combining models with different inductive biases — some prone to high variance, others to high bias — produces a heterogeneous ensemble that achieves better generalisation than any single model. This is empirically validated in the bias-variance decomposition literature (Breiman, 1996; Friedman, 2001).

---

## 6. Dataset

**Maternal Health Risk Data Set**  
Ahmed, M., Kashem, M.A., Rahman, M., & Khatun, S. (2020). Review and Analysis of Risk Factor of Maternal Health in Remote Area Using the Internet of Things (IoT). *Lecture Notes in Electrical Engineering*, 632, Springer. DOI: 10.1007/978-981-15-2317-5_30

- **Repository:** UCI Machine Learning Repository / Kaggle mirror
- **URL:** https://www.kaggle.com/datasets/csafrit2/maternal-health-risk-data
- **UCI URL:** https://archive.ics.uci.edu/ml/datasets/maternal+health+risk+data+set
- **Size:** ~1,014 rows × 7 columns
- **Licence:** CC BY 4.0

**Unit of analysis:** One row represents a **single patient encounter** — a collection of biometric readings (blood pressure, blood sugar, temperature, heart rate) and the attending clinician's or IoT system's assigned risk level for that encounter.

---

## 7. Responsible Use & Limitations

> ⚠️ **This section is critical. Failure to communicate these limitations in deployment would be ethically and legally unacceptable.**

### 7.1 Screening Aid, Not Diagnostic Tool
MumHealth is designed as a **first-pass screening and triage aid**. It identifies patients who warrant further clinical assessment — it does **not** diagnose preeclampsia, gestational diabetes, or any other condition. Any language in the UI, reports, or outputs must reflect this framing. The model will never output language such as *"you have X"* — only *"elevated risk indicators detected — please consult your healthcare professional."*

### 7.2 Dataset Generalisation Limitations
The UCI dataset was collected in a specific geographic and clinical context (rural IoT-based monitoring in Bangladesh). The **population distribution** (age range, BP norms, comorbidity prevalence) may differ significantly from the deployment context. Applying this model to populations with different demographic baselines (e.g., Western populations, populations with higher obesity prevalence, or populations with different dietary norms affecting blood sugar) **may produce systematically biased predictions without recalibration**.

### 7.3 Clinical Judgement Must Always Supersede
No automated prediction should override clinical judgement. A clinician who examines a patient and reaches a different conclusion than the model **must be empowered to act on their assessment**. The model output should be presented as one input among many — visible alongside, not instead of, the patient's full clinical picture.

### 7.4 Cost Asymmetry of Errors
**False negatives (missed high-risk cases) are far more costly than false positives.** A falsely flagged low-risk patient causes unnecessary anxiety and an extra appointment; a missed high-risk patient could suffer preventable complications. The classification threshold should be **deliberately tuned below 0.5** to maximise recall on the high-risk class, accepting a higher false-positive rate. This tradeoff must be documented, monitored, and adjusted based on clinical feedback.

### 7.5 Privacy and Data Sensitivity
Maternal health data is among the most sensitive categories of personal health information. Collection, storage, and processing must comply with applicable data protection frameworks (e.g., GDPR, India's DPDP Act). All data must be anonymised, stored encrypted at rest, and accessed only by authorised personnel. See `/docs/05_security.md` for technical implementation.

### 7.6 Monitoring and Drift
The model must be **periodically retrained** as the patient population evolves, as care practices change, or as new risk factors are identified. A model trained on 2020 data and deployed in 2027 without monitoring is a liability. A data-drift detection pipeline should be considered for production deployment.

---

## References

- Ahmed, M., et al. (2020). *Review and Analysis of Risk Factor of Maternal Health in Remote Area Using the IoT*. DOI: 10.1007/978-981-15-2317-5_30
- World Health Organisation. (2023). *Maternal Mortality Fact Sheet*. https://www.who.int/news-room/fact-sheets/detail/maternal-mortality
- Breiman, L. (1996). Bagging Predictors. *Machine Learning*, 24(2), 123–140.
- Friedman, J.H. (2001). Greedy Function Approximation: A Gradient Boosting Machine. *Annals of Statistics*, 29(5), 1189–1232.
- Lundberg, S. & Lee, S.I. (2017). A Unified Approach to Interpreting Model Predictions (SHAP). *NeurIPS 2017*.
