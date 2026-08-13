"""
test_backend.py — Integration tests for FastAPI endpoints & authentication
"""
import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from main import app

def test_health_check():
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "ml_model_loaded" in data

import uuid

def test_signup_and_login():
    with TestClient(app) as client:
        test_email = f"test_user_{uuid.uuid4().hex}@mumhealth.example"
        signup_data = {
            "email": test_email,
            "password": "Password123!",
            "full_name": "Test User",
            "role": "mother"
        }
        signup_res = client.post("/api/auth/signup", json=signup_data)
        assert signup_res.status_code == 201
        
        login_data = {
            "email": test_email,
            "password": "Password123!"
        }
        login_res = client.post("/api/auth/login", json=login_data)
        assert login_res.status_code == 200
        token_data = login_res.json()
        assert "access_token" in token_data

def test_authenticated_endpoints():
    with TestClient(app) as client:
        test_email = f"test_user_auth_{uuid.uuid4().hex}@mumhealth.example"
        signup_data = {
            "email": test_email,
            "password": "Password123!",
            "full_name": "Test User Auth",
            "role": "mother"
        }
        client.post("/api/auth/signup", json=signup_data)
        login_res = client.post("/api/auth/login", json={"email": test_email, "password": "Password123!"})
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Check consent registration
        consent_res = client.post(
            "/api/consent",
            headers=headers,
            json={"consent_type": "ml_risk_prediction", "consent_version": "v1.0", "consented": True}
        )
        assert consent_res.status_code in [200, 201, 409]

        
        # Check risk prediction endpoint
        risk_req = {
            "age": 30.0,
            "systolic_bp": 135.0,
            "diastolic_bp": 85.0,
            "blood_sugar": 7.5,
            "body_temp": 98.6,
            "heart_rate": 78.0
        }
        risk_res = client.post("/api/risk/predict", headers=headers, json=risk_req)
        assert risk_res.status_code == 200, f"Risk prediction failed: {risk_res.status_code} - {risk_res.text}"

        risk_data = risk_res.json()
        assert "risk_label" in risk_data
        assert "top_features" in risk_data

        # Check appointment endpoints
        appt_data = {
            "title": "Test Doctor Appointment",
            "appointment_datetime": "2026-09-01T10:00:00Z",
            "location": "Test Clinic",
            "clinician_name": "Dr. Smith",
            "appointment_type": "checkup"
        }
        appt_res = client.post("/api/appointments", headers=headers, json=appt_data)
        assert appt_res.status_code == 201
        appt_id = appt_res.json()["id"]
        
        list_appts = client.get("/api/appointments", headers=headers)
        assert list_appts.status_code == 200
        assert len(list_appts.json()) >= 1

        del_res = client.delete(f"/api/appointments/{appt_id}", headers=headers)
        assert del_res.status_code == 200
