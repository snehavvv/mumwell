# MumHealth 🤱

> **A Maternal Wellness Platform with ML-Powered Risk Triage & Explainability — ML for Social Good**

---

## 📋 Problem Statement

Maternal mortality and morbidity remain pressing public health challenges globally, particularly in under-resourced regions. **MumHealth** combines machine learning risk prediction (triage screening) with personalized self-care tracking, daily wellness monitoring, emergency awareness, and encrypted journaling.

> ⚠️ **Synthetic Data Notice:** All patient profiles and health records presented in this demonstration application use synthetic placeholder data. No real personally identifiable health information (PHI) was used.

---

## 🏗️ System Architecture

```
                                  +---------------------------------------+
                                  |         React (Vite) Frontend         |
                                  | Tailwind CSS · Framer Motion · Lucide |
                                  +-------------------+-------------------+
                                                      |
                                                      | HTTP / REST API (JWT Auth)
                                                      v
                                  +---------------------------------------+
                                  |            FastAPI Backend            |
                                  |   SQLAlchemy ORM · Fernet Encryption   |
                                  +---------+-------------------+---------+
                                            |                   |
                     ML Pipeline Triage     |                   | Database Persistence
                                            v                   v
                        +-----------------------+   +-----------------------+
                        |  XGBoost + SHAP Model |   | PostgreSQL Database   |
                        | (best_pipeline.joblib)|   | (Encrypted at Rest)   |
                        +-----------------------+   +-----------------------+
```

---

## 🚀 Quick Setup & Run Instructions

### Prerequisites
- Node.js 20+
- Python 3.11+
- Docker Desktop (optional, for PostgreSQL)

### 1. Backend Setup (FastAPI)
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Linux/macOS
source venv/bin/activate

pip install -r ../requirements.txt

uvicorn main:app --reload --port 8000
```
API Documentation is available at: `http://localhost:8000/docs`

### 2. Frontend Setup (React + Tailwind)
```bash
cd frontend
npm install
npm run dev
```
Frontend App is available at: `http://localhost:5173`

### 3. PostgreSQL Database (Docker)
```bash
docker-compose up -d
```

---

## 🧪 ML Model Training & Reproducibility Guide

To retrain the model pipeline end-to-end from raw data to `best_pipeline.joblib`:

1. Ensure the raw dataset is placed at `ml/data/raw/maternal_health_risk.csv`.
2. Run preprocessing, model training, and SHAP explainability generation:
```bash
cd ml
python src/data_loader.py
python src/preprocessing.py
python src/models.py
```
3. Run quick single-patient prediction CLI:
```bash
'{"Age": 32, "SystolicBP": 140, "DiastolicBP": 90, "BS": 7.8, "BodyTemp": 98.0, "HeartRate": 76}' | python src/predict_cli.py
```

---

## 📚 Dataset Citation

**Maternal Health Risk Dataset** — UCI Machine Learning Repository / Kaggle
- **URL:** https://archive.ics.uci.edu/ml/datasets/maternal+health+risk+data+set
- **Citation:** Ahmed, M., Kashem, M.A., Rahman, M., & Khatun, S. (2020). *Review and Analysis of Risk Factor of Maternal Health in Remote Area Using the Internet of Things (IoT)*. Lecture Notes in Electrical Engineering, 632. DOI: 10.1007/978-981-15-2317-5_30

---

## 📁 Consolidated Submission Documentation
- `/docs/01_problem_framing.md` — Problem framing & social good mission
- `/docs/02_data_wrangling_eda.md` — Data cleaning & exploratory analysis
- `/docs/03_model_comparison.md` — Model comparison & metrics (XGBoost, Random Forest, LightGBM)
- `/docs/04_explainability_ethics.md` — SHAP explainability & ethical safeguards
- `/docs/05_security.md` — Encryption, JWT RBAC, data portability & audit trail
