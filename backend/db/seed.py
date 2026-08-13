"""
seed.py
=======
Seed script for MumHealth database — inserts synthetic sample data.
No real PII is used. All data is clearly fictional.

Run with: python db/seed.py
"""
from __future__ import annotations

import sys
from pathlib import Path
from datetime import datetime, timedelta, timezone

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from db.database import SessionLocal, Base, engine
from models.orm_models import (
    User, PregnancyProfile, DailyCheckIn, JournalEntry,
    Appointment, MedicationReminder, RiskAssessmentLog, ConsentRecord,
)
from core.security import hash_password
from core.encryption import generate_user_salt, encrypt_field

Base.metadata.create_all(bind=engine)
db = SessionLocal()


def seed():
    # ── Sample user ───────────────────────────────────────────────────────────
    existing = db.query(User).filter(User.email == "demo@mumhealth.example").first()
    if existing:
        print("Seed data already exists. Skipping.")
        return

    salt = generate_user_salt()
    user = User(
        id="seed-user-001",
        email="demo@mumhealth.example",
        hashed_password=hash_password("DemoPass123!"),
        full_name="Priya Sharma (Demo)",
        role="mother",
        encryption_salt=salt,
    )
    db.add(user)

    admin = User(
        id="seed-admin-001",
        email="admin@mumhealth.example",
        hashed_password=hash_password("AdminPass123!"),
        full_name="Admin User",
        role="admin",
        encryption_salt=generate_user_salt(),
    )
    db.add(admin)

    # ── Consent records ───────────────────────────────────────────────────────
    for ctype in ["data_processing", "ml_risk_prediction"]:
        db.add(ConsentRecord(
            user_id="seed-user-001",
            consent_type=ctype,
            consent_version="v1.0",
            consented=True,
            ip_address="127.0.0.1",
        ))

    # ── Pregnancy profile ─────────────────────────────────────────────────────
    db.add(PregnancyProfile(
        user_id="seed-user-001",
        due_date=datetime.now(timezone.utc) + timedelta(days=120),
        weeks_pregnant=20,
        gravida=2,
        para=1,
        blood_type="O+",
        pre_existing_conditions="None",
        allergies="Penicillin",
        emergency_contact_name="Rahul Sharma",
        emergency_contact_phone="+91-9876543210",
        clinician_name="Dr. Meera Nair",
    ))

    # ── Sample check-ins ──────────────────────────────────────────────────────
    for i in range(7):
        db.add(DailyCheckIn(
            user_id="seed-user-001",
            checkin_date=datetime.now(timezone.utc) - timedelta(days=i),
            mood_score=4 - (i % 2),
            sleep_hours=7.5 - (i * 0.2),
            water_intake_glasses=8,
            nutrition_notes="Balanced diet with iron supplements",
            symptoms="mild fatigue" if i == 2 else "none",
            activity_minutes=30,
        ))

    # ── Sample journal entries (encrypted) ───────────────────────────────────
    journal_texts = [
        ("Week 20 Thoughts", "Feeling the baby move for the first time today! Such an incredible sensation. Appointment with Dr. Nair went well — everything looks normal."),
        ("Tired but grateful", "Had a rough night with back pain. Took a warm bath and that helped. Grateful for my partner's support."),
    ]
    for title, body in journal_texts:
        db.add(JournalEntry(
            user_id="seed-user-001",
            title=title,
            encrypted_body=encrypt_field(body, salt),
            mood_tag="happy" if "incredible" in body else "tired",
            entry_date=datetime.now(timezone.utc) - timedelta(days=1),
        ))

    # ── Sample appointments ───────────────────────────────────────────────────
    db.add(Appointment(
        user_id="seed-user-001",
        title="20-Week Anomaly Scan",
        appointment_datetime=datetime.now(timezone.utc) + timedelta(days=3),
        location="City Maternal Hospital, Ward 4B",
        clinician_name="Dr. Meera Nair",
        appointment_type="ultrasound",
        notes="Bring previous scan reports",
    ))
    db.add(Appointment(
        user_id="seed-user-001",
        title="Routine Prenatal Checkup",
        appointment_datetime=datetime.now(timezone.utc) + timedelta(days=21),
        location="Community Health Centre",
        clinician_name="Dr. Meera Nair",
        appointment_type="checkup",
    ))

    # ── Sample medication reminders ────────────────────────────────────────────
    db.add(MedicationReminder(
        user_id="seed-user-001",
        medication_name="Folic Acid 400mcg",
        dosage="1 tablet",
        frequency="Once daily",
        reminder_times='["08:00"]',
        instructions="Take with breakfast",
        is_active=True,
    ))
    db.add(MedicationReminder(
        user_id="seed-user-001",
        medication_name="Iron Supplement (Ferrous Sulfate)",
        dosage="200mg",
        frequency="Twice daily",
        reminder_times='["08:00", "20:00"]',
        instructions="Take 1 hour before meals",
        is_active=True,
    ))

    # ── Sample risk assessment logs ────────────────────────────────────────────
    db.add(RiskAssessmentLog(
        user_id="seed-user-001",
        age=26.0,
        systolic_bp=110.0,
        diastolic_bp=70.0,
        blood_sugar=6.5,
        body_temp=98.6,
        heart_rate=78.0,
        risk_label="low-risk",
        risk_probability=0.23,
        top_features_json='[{"feature":"BS","shap_value":-0.12,"direction":"decreases_risk"}]',
    ))
    db.add(RiskAssessmentLog(
        user_id="seed-user-001",
        age=26.0,
        systolic_bp=145.0,
        diastolic_bp=95.0,
        blood_sugar=11.2,
        body_temp=99.1,
        heart_rate=92.0,
        risk_label="high-risk",
        risk_probability=0.87,
        top_features_json='[{"feature":"SystolicBP","shap_value":0.41,"direction":"increases_risk"},{"feature":"BS","shap_value":0.28,"direction":"increases_risk"}]',
    ))

    db.commit()
    print("[SUCCESS] Seed data inserted successfully.")
    print("   Demo user:  demo@mumhealth.example / DemoPass123!")

    print("   Admin user: admin@mumhealth.example / AdminPass123!")


if __name__ == "__main__":
    seed()
    db.close()
