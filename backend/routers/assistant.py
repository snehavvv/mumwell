"""
assistant.py — AI Maternal Assistant Router
POST /api/assistant/ask
"""
from __future__ import annotations

import re
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from core.security import get_current_user
from db.database import get_db
from models.orm_models import User

router = APIRouter(prefix="/api/assistant", tags=["AI Assistant"])


class AssistantRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=2000, description="User query for maternal assistant")


class AssistantResponse(BaseModel):
    answer: str
    is_red_flag: bool = False
    warning_type: str | None = None
    disclaimer: str = (
        "Educational guidance only. Always consult your qualified healthcare professional "
        "or emergency services for personal medical advice or urgent concerns."
    )


# Emergency / Red-Flag Keyword Patterns
RED_FLAG_PATTERNS = [
    (r"\b(bleeding|blood|hemorrhage)\b", "vaginal_bleeding"),
    (r"\b(severe headache|vision|blurred vision|seeing spots)\b", "preeclampsia_warning"),
    (r"\b(chest pain|shortness of breath|difficulty breathing|fainting|seizure)\b", "cardiorespiratory_emergency"),
    (r"\b(decreased movement|no movement|reduced movement|kick count low)\b", "fetal_movement_reduction"),
    (r"\b(severe abdominal pain|stomach pain|cramping severe)\b", "severe_pain"),
    (r"\b(fever|chills|high temp)\b", "maternal_fever"),
]

EDUCATIONAL_KNOWLEDGE_BASE = {
    "nutrition": (
        "During pregnancy, a balanced diet rich in folate, iron, calcium, protein, and omega-3 fatty acids supports "
        "both your health and your baby's development. Great options include dark leafy greens, lentils, eggs, fortified dairy or plant milks, "
        "and safe cooked fish. Remember to stay hydrated with 2–3 liters of water daily!"
    ),
    "exercise": (
        "Gentle, low-impact exercise such as daily walking, prenatal yoga, swimming, and pelvic floor exercises "
        "can boost circulation, improve sleep quality, and ease lower back discomfort. Always listen to your body and avoid overheating."
    ),
    "sleep": (
        "Sleeping on your side (especially the left side) from the second trimester onward optimizes blood flow to the placenta and your baby. "
        "Using a body pillow or placing a pillow between your knees can help relieve hip and pelvic strain."
    ),
    "nausea": (
        "Mild morning sickness is common in early pregnancy. Eating small, frequent meals high in complex carbs, sipping ginger or lemon tea, "
        "and avoiding lying down immediately after eating can offer gentle relief."
    ),
}


@router.post("/ask", response_model=AssistantResponse)
def ask_maternal_assistant(
    body: AssistantRequest,
    current_user: User = Depends(get_current_user),
):
    prompt_text = body.prompt.strip().lower()

    # 1. Check for Emergency Red-Flag Keywords
    for pattern, warning_type in RED_FLAG_PATTERNS:
        if re.search(pattern, prompt_text, re.IGNORECASE):
            return AssistantResponse(
                answer=(
                    "⚠️ **URGENT MEDICAL SAFETY WARNING**\n\n"
                    "Your message mentions symptoms that may indicate a serious medical situation requiring immediate evaluation. "
                    "**This can be a warning sign that requires prompt medical evaluation — contact your healthcare provider or emergency services immediately.**\n\n"
                    "Please do not wait for an in-app response. Call emergency services (911/112) or reach out to your maternity clinic immediately."
                ),
                is_red_flag=True,
                warning_type=warning_type,
            )

    # 2. Check for Prescription / Medication requests
    if re.search(r"\b(dosage|prescribe|take mg|medicine dose|medication instructions)\b", prompt_text):
        return AssistantResponse(
            answer=(
                "I cannot provide specific medication dosages or prescription instructions. "
                "Only your treating clinician or pharmacist can recommend, prescribe, or adjust medication dosages during pregnancy. "
                "Please contact your clinic directly to discuss medication safety."
            ),
            is_red_flag=False,
        )

    # 3. Match Educational Topics
    for topic, info in EDUCATIONAL_KNOWLEDGE_BASE.items():
        if topic in prompt_text:
            return AssistantResponse(
                answer=info,
                is_red_flag=False,
            )

    # 4. General Safe Response
    return AssistantResponse(
        answer=(
            f"Thank you for your question about: '{body.prompt[:60]}...'\n\n"
            "During pregnancy, your body undergoes remarkable physiological changes. Prioritizing consistent hydration, "
            "nutrient-dense whole foods, gentle rest, and attending all scheduled prenatal checkups are key steps for maternal wellbeing.\n\n"
            "If you ever feel uncertain or notice unusual symptoms, your midwife or doctor is your best source of personalized care!"
        ),
        is_red_flag=False,
    )
