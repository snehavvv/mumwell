# MumHealth — Q4: Explainability & Ethics

**Course:** CIA-3 — ML for Social Good | **Mission:** Health  
**CO:** CO2 (L3), CO5 (L2)  

> See also: `ml/notebooks/03_explainability.ipynb` for full SHAP code and interactive visualisations.

---

## 1. Global Explainability — SHAP Summary

We use **SHAP (SHapley Additive exPlanations)** values to explain the best ensemble model's predictions. SHAP assigns each feature a contribution score for each prediction based on Shapley values from cooperative game theory.

### SHAP Feature Importance (Mean |SHAP|)
![SHAP Feature Importance](assets/shap_feature_importance.png)

### SHAP Beeswarm Plot
![SHAP Beeswarm](assets/shap_beeswarm.png)

---

## 2. Local Explainability

### 2.1 True Positive — Correctly Flagged High-Risk Patient
![SHAP Waterfall True Positive](assets/shap_waterfall_tp.png)

### 2.2 True Negative — Correctly Flagged Low-Risk Patient
![SHAP Waterfall True Negative](assets/shap_waterfall_tn.png)

---

## 3. Medical Interpretation of Top Risk Drivers

| Feature | SHAP Direction | Clinical Meaning |
|---|---|---|
| **Blood Sugar (BS)** | High BS → ↑ risk | Primary marker for **gestational diabetes mellitus (GDM)**; co-occurs with preeclampsia risk |
| **Systolic BP / MAP** | High SBP → ↑ risk | SBP > 140 mmHg = diagnostic criterion for hypertension in pregnancy; precursor to preeclampsia |
| **Age / AgeRiskBucket** | Very young (<18) or advanced (≥35) → ↑ risk | Adolescent and advanced maternal age associated with higher obstetric risk (ACOG, 2019) |
| **Diastolic BP** | High DBP → ↑ risk | DBP > 90 mmHg = hypertension threshold; associated with intrauterine growth restriction |
| **Pulse Pressure** | High PP → ↑ risk | Elevated PP (>60 mmHg) indicates arterial stiffness; associated with cardiovascular load |
| **Heart Rate** | Elevated HR → moderate ↑ risk | May signal anaemia, thyroid issues, or cardiac strain in pregnancy |

**Key insight**: The combination of elevated blood sugar and elevated systolic BP **jointly pushes the risk score up** — consistent with the clinical co-occurrence pattern of gestational diabetes and hypertension in preeclampsia with severe features.

---

## 4. Ethics & Responsible AI

### 4.1 Bias & Fairness

**Dataset provenance**: The UCI Maternal Health Risk dataset was collected from rural Bangladesh via IoT-based health monitoring. This creates critical generalisation limitations:

- **Geographic bias**: Risk factor distributions (BP norms, blood sugar baselines, age of first pregnancy) vary across populations. The model may systematically under- or over-predict risk for women in different demographic contexts.
- **Age range bias**: Underrepresented age groups in training data will have less reliable predictions.
- **Socioeconomic omission**: The dataset lacks socioeconomic status, nutrition, or access-to-care variables — major confounders for maternal risk that the model cannot account for.

**Mitigation required**: Recalibrate or fine-tune on local data before deployment in a new population. Run fairness audits (disaggregated metrics by age, parity) before clinical deployment.

---

### 4.2 Privacy & Data Protection

Maternal health data is among the most sensitive categories of personal health information:

- **Anonymisation**: All data must be anonymised at the point of collection. Production data must never contain direct identifiers.
- **Informed consent**: Explicit, recorded consent required before health readings are used for ML prediction (implemented via `ConsentRecord` in the backend).
- **Encryption**: All health readings, journal entries, and documents encrypted at rest and in transit (see `/docs/05_security.md`).
- **Right to deletion**: Users can delete all their data at any time (DELETE /api/account endpoint).
- **Regulatory compliance**: May classify as Software as a Medical Device (SaMD) depending on jurisdiction (FDA, CE MDR, CDSCO).

---

### 4.3 Uncertainty & Confidence Scores

The model outputs a **probability** (e.g. 73% high-risk), not a certainty. The system must:

- Display the probability score alongside the binary label.
- Never present a 51% score with the same visual weight as a 95% score.
- Show the top 3 contributing SHAP features per prediction so clinicians can assess model reasoning.
- Include explicit UI language: *"Confidence: [X]% — This is a screening indicator, not a diagnosis."*

---

### 4.4 Cost Asymmetry & Threshold Tuning

| Error Type | Cost | Consequence |
|---|---|---|
| **False Negative (FN)** | Very High | Missed high-risk pregnancy → preventable complication or death |
| **False Positive (FP)** | Low | Unnecessary referral → extra appointment, manageable inconvenience |

**Recommended action**: Lower the classification threshold to **0.35–0.40** to maximise recall on the high-risk class. This threshold should be:
1. Set by the clinical team based on acceptable false-positive rates for the deployment context.
2. Validated on local held-out data.
3. Re-evaluated quarterly as the patient population changes.

---

### 4.5 Human Oversight

> ⚠️ MumHealth is a **decision-support tool, not an autonomous diagnostic system.**

- Every prediction must be reviewed by a qualified healthcare professional before clinical action.
- Clinicians must be able to override and document disagreement with the model's output.
- The UI must never output diagnostic language — only: *"Elevated risk indicators detected — please consult your healthcare professional."*
- SHAP explanations must be shown alongside every prediction to enable clinician scrutiny.

---

### 4.6 Deployment Limits & Monitoring

- **Not validated for all populations**: Requires recalibration before deployment outside training data distribution.
- **Not a replacement for clinical examination**: Cannot incorporate findings from physical examination, gestational age, symptom history, or obstetric ultrasound.
- **Concept drift monitoring**: Requires a pipeline to detect performance degradation over time as patient populations and clinical practices evolve.
- **Periodic retraining**: Model should be retrained when significant population drift is detected, or at minimum annually.

---

## References

- Lundberg, S. & Lee, S.I. (2017). A Unified Approach to Interpreting Model Predictions. *NeurIPS 2017*.
- ACOG Committee Opinion No. 762 (2019). *Prepregnancy Counseling*. American College of Obstetricians and Gynecologists.
- Ahmed, M., et al. (2020). DOI: 10.1007/978-981-15-2317-5_30
- WHO (2023). *Maternal Mortality Fact Sheet*.
