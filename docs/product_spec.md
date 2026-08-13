# MumHealth Frontend Home Experience - Product Specification

## Overview
MumHealth is a maternal wellness platform designed to guide expecting mothers through their pregnancy journey with personalized insights, daily self-care tracking, wellness monitoring, and a comprehensive 40-week educational timeline.

---

## Key Features

### 1. Onboarding Flow
- **Data Collection**:
  - Personal info: Name, Age.
  - Pregnancy timeline markers: Last Menstrual Period (LMP) date, Expected Delivery Date (EDD), or current week slider.
  - Contextual details: Previous pregnancies (parity), care provider / clinic details.
- **Automated Calculation**:
  - Automatically computes current gestational week and trimester (1st, 2nd, 3rd trimester).
  - Updates profile in state and local storage.

### 2. Personalized Pregnancy Dashboard (Home)
- **Header Greeting**: `"Good morning, [Name] 👋"` with active week & trimester badge.
- **Pregnancy Journey Card**:
  - Displays current week snapshot.
  - Educational size comparison analogy (e.g. "Size of an Avocado").
  - Overall 40-week progress bar.
- **Three Wellness Score Widgets**:
  - **Mental Wellness**: Self-care score + quick mood check-in button.
  - **Nutrition Score**: Daily target tracking + vitamin intake indicator.
  - **Hydration Tracker**: Interactive water glass logging (e.g. 6/8 glasses) with instant `+1` button.
- **Quick-Access Action Cards**:
  - **Mood Check-in Modal**: Log current emotional state (Calm, Happy, Anxious, Tired, Energetic).
  - **Symptom Tracker Modal**: Track physical symptoms (Nausea, Fatigue, Backache, Swelling, Heartburn) with severity scale.
- **Upcoming Appointment Card**:
  - Clinic name, doctor, appointment date/time, type of visit, and countdown indicator.
- **Today's Wellness Checklist**:
  - Interactive, toggleable todo list (Prenatal vitamins, 20-min walk, Pelvic floor exercise, Hydration goal, Rest).
  - Progress tracker with completion bar and option to add custom tasks.

### 3. Week-by-Week Pregnancy Journey Page
- **40-Week Interactive Timeline**:
  - Driven by static JSON data at `/frontend/src/data/pregnancy_weeks.json`.
  - Educational content for **all 40 weeks**:
    - **Baby Development**: Size, weight, key milestones.
    - **Mother's Body Changes**: Educational physical & emotional insights.
    - **Nutrition & Wellness Advice**: Meal tips, dietary focus, safe physical activity.
    - **Weekly Checklist**: Specific action items for that week.
  - Trimester filtering (All, Trimester 1, Trimester 2, Trimester 3) and direct week selection.

### 4. Pregnancy Timeline Visual Stepper
- Milestone stepper representing key pregnancy stages:
  1. Confirmed Pregnancy (Weeks 1–4)
  2. First Trimester (Weeks 1–12)
  3. 12-Week Milestone & Scan (Week 12)
  4. Anatomy Scan (Weeks 18–22)
  5. Second Trimester (Weeks 13–27)
  6. Third Trimester (Weeks 28–40)
  7. Birth Prep (Week 36)
  8. Delivery (Week 40)
  9. Postpartum Care (Weeks 40+)
- Visual indicators for completed, active, and upcoming milestones.

---

## Design System & Aesthetics
- **Color Palette**: Warm, calming tones:
  - Soft Pinks / Blush Rose (`#FFF0F5`, `#FDA4AF`, `#E11D48`)
  - Soft Lavenders (`#F8F5FF`, `#C084FC`, `#9333EA`)
  - Calm Sage Greens (`#ECFDF5`, `#34D399`, `#0D9488`)
  - Warm Creams (`#FDFBF7`, `#FAF5FF`)
- **Typography & Components**:
  - Clean sans-serif typography, soft rounded corners (`rounded-2xl`, `rounded-3xl`), glassmorphic backdrop blurs, and responsive cards.
