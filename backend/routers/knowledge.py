"""
knowledge.py — Router for Knowledge Hub Articles
GET /api/knowledge
GET /api/knowledge/{article_id}
"""
from __future__ import annotations

import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from db.database import get_db
from models.orm_models import KnowledgeArticle

router = APIRouter(prefix="/api/knowledge", tags=["Knowledge Hub"])


# ── Seed data (inserted once if table is empty) ──────────────────────────────
SEED_ARTICLES = [
    {
        "category": "Nutrition",
        "title": "Folate vs. Folic Acid: Essential Early Pregnancy Building Blocks",
        "read_time": "4 min read",
        "summary": "Learn why folate (B9) is crucial during embryonic neural tube formation and how to incorporate folate-rich foods.",
        "content_markdown": """## Why Folate Matters

Folate is a water-soluble B vitamin essential for cell division and DNA synthesis during early embryonic growth. Adequate folate intake during the first trimester significantly reduces the risk of neural tube defects.

### Key Dietary Sources
- **Dark leafy greens** — spinach, kale, Swiss chard
- **Legumes** — lentils, chickpeas, black beans
- **Fruits** — avocados, citrus fruits
- **Fortified grains** — whole wheat bread, fortified cereals

### Supplementation
The WHO recommends 400–800 mcg of folic acid daily, ideally starting 1 month before conception and continuing through the first trimester.

> *Citation: WHO Maternal & Perinatal Health Guidelines, Educational Summary.*""",
        "image_query": "fresh spinach salad nutrition",
    },
    {
        "category": "Trimester Guide",
        "title": "Navigating the Second Trimester Energy Boost & Anatomic Milestones",
        "read_time": "6 min read",
        "summary": "Weeks 13–27 often bring renewed appetite and energy. Explore key milestones like the 20-week anatomy scan.",
        "content_markdown": """## The Golden Period

The second trimester is often called the "golden period" of pregnancy as morning sickness usually subsides and energy levels return.

### Key Focus Areas
- **Sleep posture** — Side-sleeping setup with body pillows for spinal alignment
- **Anatomy scan** — Schedule the 18–22 week mid-pregnancy ultrasound
- **Pelvic floor** — Begin daily gentle pelvic floor exercises (Kegels)
- **Movement** — Aim for 30 minutes of moderate activity most days

### What to Expect
Your baby is now developing fingerprints, can hear your voice, and is actively practicing breathing movements with amniotic fluid.""",
        "image_query": "pregnancy second trimester wellness",
    },
    {
        "category": "Exercise",
        "title": "Safe Physical Activity & Pelvic Floor Preparation",
        "read_time": "5 min read",
        "summary": "Guidelines for comfortable low-impact movement, swimming, prenatal yoga, and pelvic stability exercises.",
        "content_markdown": """## Staying Active During Pregnancy

Regular physical activity during pregnancy supports cardiovascular health, reduces back pain, and builds stamina for labor.

### Recommended Activities
- **Brisk walking** — 20–30 minutes daily
- **Swimming** — Low-impact, full-body workout
- **Prenatal yoga** — Improves flexibility and breathing
- **Prenatal Pilates** — Core stability and pelvic floor strength

### Activities to Avoid
- Contact sports or activities with fall risk
- Hot yoga or exercises in extreme heat
- Heavy lifting or exercises lying flat on your back after week 16

### Pelvic Floor Exercises
Practice Kegel exercises 3 times daily: squeeze and hold for 5 seconds, relax for 5 seconds, repeat 10 times.""",
        "image_query": "prenatal yoga stretching",
    },
    {
        "category": "Mental Health",
        "title": "Mindfulness Practices for Emotional Balance in Pregnancy",
        "read_time": "5 min read",
        "summary": "Simple deep breathing techniques and daily reflection strategies to soothe pregnancy-related anxiety.",
        "content_markdown": """## Emotional Wellness During Pregnancy

Hormonal changes naturally influence emotional states during pregnancy. Taking time for mindfulness practices can significantly improve emotional balance.

### Daily Mindfulness Routine
1. **Morning gratitude** — Write 3 things you're grateful for
2. **4-7-8 breathing** — Inhale 4s, hold 7s, exhale 8s (repeat 3 cycles)
3. **Body scan** — 5-minute progressive relaxation from head to toes
4. **Evening reflection** — Journal your thoughts and feelings

### When to Seek Help
If you experience persistent sadness, overwhelming anxiety, or difficulty functioning for more than 2 weeks, speak with your healthcare provider. Perinatal mental health support is available and effective.""",
        "image_query": "meditation mindfulness peaceful",
    },
    {
        "category": "Nutrition",
        "title": "Iron-Rich Foods & Preventing Pregnancy Anemia",
        "read_time": "4 min read",
        "summary": "How to maintain healthy iron levels through diet and supplementation during pregnancy.",
        "content_markdown": """## Iron During Pregnancy

Your blood volume increases by about 50% during pregnancy, making adequate iron intake crucial to prevent anemia.

### Iron-Rich Foods
- **Heme iron** (best absorbed): lean red meat, poultry, fish
- **Non-heme iron**: spinach, lentils, fortified cereals, tofu

### Absorption Tips
- Pair iron-rich foods with **vitamin C** (orange juice, bell peppers)
- Avoid coffee/tea with iron-rich meals (tannins block absorption)
- Take iron supplements between meals for best absorption

### Daily Requirements
Pregnant women need approximately **27 mg of iron daily**, compared to 18 mg for non-pregnant women.""",
        "image_query": "iron rich healthy food pregnancy",
    },
]


def _seed_articles_if_empty(db: Session):
    """Insert seed articles if the table is empty."""
    count = db.query(KnowledgeArticle).count()
    if count == 0:
        for article_data in SEED_ARTICLES:
            article = KnowledgeArticle(**article_data)
            db.add(article)
        db.commit()


def _format_article(a: KnowledgeArticle) -> dict:
    return {
        "id": a.id,
        "category": a.category,
        "title": a.title,
        "readTime": a.read_time,
        "summary": a.summary,
        "contentMarkdown": a.content_markdown,
        "imageQuery": a.image_query,
        "createdAt": a.created_at.isoformat() if a.created_at else None,
    }


@router.get("")
def list_knowledge_articles(
    category: str | None = Query(None, description="Filter by category"),
    db: Session = Depends(get_db),
):
    _seed_articles_if_empty(db)
    query = db.query(KnowledgeArticle)
    if category:
        query = query.filter(KnowledgeArticle.category == category)
    articles = query.order_by(KnowledgeArticle.created_at.desc()).all()
    return [_format_article(a) for a in articles]


@router.get("/{article_id}")
def get_knowledge_article(article_id: str, db: Session = Depends(get_db)):
    _seed_articles_if_empty(db)
    article = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return _format_article(article)
