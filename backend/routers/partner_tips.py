"""
partner_tips.py — Router for Partner Support Suggestions
GET /api/partner-tips?user_id=<optional>

Generates dynamic partner support tips based on the mother's recent
check-in data. Falls back to a base set of general tips if no
check-in data is available.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from db.database import get_db
from models.orm_models import DailyCheckIn

router = APIRouter(prefix="/api/partner-tips", tags=["Partner Support"])


# ── Base tips (always included) ───────────────────────────────────────────────
BASE_TIPS = [
    {
        "title": "Hydration & Snack Check",
        "desc": "Keep her favorite water bottle refilled and have nutrient-dense snacks (nuts, fruit, whole grain crackers) close by.",
        "category": "daily",
    },
    {
        "title": "Evening Lower Back & Foot Massage",
        "desc": "Offer a gentle 10-minute foot or lower back massage with warm lavender lotion to relieve muscle strain.",
        "category": "daily",
    },
    {
        "title": "Take Over Heavy Household Chores",
        "desc": "Handle laundry carrying, vacuuming, and groceries so she can rest her feet.",
        "category": "daily",
    },
    {
        "title": "Emotional Support Check-In",
        "desc": 'Ask: "How are you feeling today, and what is one thing I can do to make your day easier?"',
        "category": "daily",
    },
]

# ── Conditional tips based on check-in data ───────────────────────────────────
CONDITIONAL_TIPS = {
    "low_mood": {
        "title": "Extra Emotional Support Today",
        "desc": "Her recent mood check-in suggests she may be feeling low. Offer a listening ear without trying to fix things — sometimes just being present helps.",
        "category": "mood",
    },
    "poor_sleep": {
        "title": "Help Create a Restful Environment",
        "desc": "She's been sleeping less than 6 hours recently. Dim the lights after 8pm, prepare chamomile tea, and handle any nighttime tasks.",
        "category": "sleep",
    },
    "dehydration": {
        "title": "Hydration Reminder & Support",
        "desc": "Her water intake has been below target recently. Refill her water bottle, add fresh fruit slices for flavor, and gently remind her throughout the day.",
        "category": "hydration",
    },
    "fatigue_symptoms": {
        "title": "Fatigue Support & Rest Breaks",
        "desc": "She's reported fatigue symptoms recently. Encourage short 15-minute rest breaks and help with any tasks that require standing or lifting.",
        "category": "symptoms",
    },
    "high_activity": {
        "title": "Celebrate Her Active Day",
        "desc": "She's been staying active with good exercise minutes! Prepare a healthy post-workout snack and a warm bath.",
        "category": "activity",
    },
    "anxiety_symptoms": {
        "title": "Calm & Reassurance",
        "desc": "She may be experiencing some anxiety. Plan a calming activity together — a short walk, gentle music, or simply sitting together in quiet comfort.",
        "category": "mood",
    },
}


def _analyze_recent_checkins(checkins: list[DailyCheckIn]) -> list[str]:
    """Analyze recent check-ins and return relevant tip keys."""
    triggered_tips = []

    if not checkins:
        return triggered_tips

    latest = checkins[0]

    # Low mood (1-2 on 5-point scale)
    if latest.mood_score and latest.mood_score <= 2:
        triggered_tips.append("low_mood")

    # Poor sleep (less than 6 hours)
    if latest.sleep_hours and latest.sleep_hours < 6:
        triggered_tips.append("poor_sleep")

    # Dehydration (less than 5 glasses)
    if latest.water_intake_glasses and latest.water_intake_glasses < 5:
        triggered_tips.append("dehydration")

    # Fatigue symptoms
    if latest.symptoms and "fatigue" in latest.symptoms.lower():
        triggered_tips.append("fatigue_symptoms")

    # Anxiety
    if latest.symptoms and "anxiety" in latest.symptoms.lower():
        triggered_tips.append("anxiety_symptoms")

    # High activity (positive reinforcement)
    if latest.activity_minutes and latest.activity_minutes >= 30:
        triggered_tips.append("high_activity")

    return triggered_tips


@router.get("")
def get_partner_tips(
    user_id: str | None = Query(None, description="Optional user ID to personalize tips"),
    db: Session = Depends(get_db),
):
    """
    Returns partner support tips. If user_id is provided, tips are
    dynamically personalized based on the mother's recent check-in data.
    """
    tips = list(BASE_TIPS)
    personalized = False

    if user_id:
        recent_checkins = (
            db.query(DailyCheckIn)
            .filter(DailyCheckIn.user_id == user_id)
            .order_by(DailyCheckIn.checkin_date.desc())
            .limit(7)
            .all()
        )

        triggered_keys = _analyze_recent_checkins(recent_checkins)

        for key in triggered_keys:
            if key in CONDITIONAL_TIPS:
                tips.insert(0, CONDITIONAL_TIPS[key])
                personalized = True

    return {
        "tips": tips,
        "personalized": personalized,
        "total": len(tips),
    }
