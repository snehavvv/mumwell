"""
pregnancy_weeks.py — Router for Pregnancy Weeks content
GET /api/pregnancy-weeks
GET /api/pregnancy-weeks/{week}
"""
from __future__ import annotations

import json
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from db.database import get_db
from models.orm_models import PregnancyWeekContent
from schemas.schemas import BaseModel

router = APIRouter(prefix="/api/pregnancy-weeks", tags=["Pregnancy Weeks"])


class PregnancyWeekOut(BaseModel):
    model_config = {"from_attributes": True}
    week: int
    trimester: int
    baby_size: str
    length_cm: str
    weight_g: str
    baby_development: str
    mother_changes: str
    nutrition_tips: str
    checklist: list[str]
    milestone_tag: str | None = None


def _format_week_out(w: PregnancyWeekContent) -> dict:
    try:
        checklist = json.loads(w.checklist_json)
    except Exception:
        checklist = []
    return {
        "week": w.week,
        "trimester": w.trimester,
        "babySize": w.baby_size,
        "lengthCm": w.length_cm,
        "weightG": w.weight_g,
        "babyDevelopment": w.baby_development,
        "motherChanges": w.mother_changes,
        "nutritionTips": w.nutrition_tips,
        "checklist": checklist,
        "milestoneTag": w.milestone_tag,
    }


def seed_weeks_if_empty(db: Session):
    count = db.query(PregnancyWeekContent).count()
    if count == 0:
        json_path = Path(__file__).resolve().parent.parent.parent / "frontend" / "src" / "data" / "pregnancy_weeks.json"
        if json_path.exists():
            with open(json_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                for item in data:
                    w = PregnancyWeekContent(
                        week=item["week"],
                        trimester=item["trimester"],
                        baby_size=item["babySize"],
                        length_cm=item["lengthCm"],
                        weight_g=item["weightG"],
                        baby_development=item["babyDevelopment"],
                        mother_changes=item["motherChanges"],
                        nutrition_tips=item["nutritionTips"],
                        checklist_json=json.dumps(item.get("checklist", [])),
                        milestone_tag=item.get("milestoneTag"),
                    )
                    db.add(w)
                db.commit()


@router.get("", response_model=list[dict])
def list_pregnancy_weeks(db: Session = Depends(get_db)):
    seed_weeks_if_empty(db)
    weeks = db.query(PregnancyWeekContent).order_by(PregnancyWeekContent.week.asc()).all()
    return [_format_week_out(w) for w in weeks]


@router.get("/{week}", response_model=dict)
def get_pregnancy_week(week: int, db: Session = Depends(get_db)):
    seed_weeks_if_empty(db)
    w = db.query(PregnancyWeekContent).filter(PregnancyWeekContent.week == week).first()
    if not w:
        raise HTTPException(status_code=404, detail=f"Pregnancy week {week} not found")
    return _format_week_out(w)
