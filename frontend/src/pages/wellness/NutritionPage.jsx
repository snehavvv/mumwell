import React, { useState } from 'react';
import { Utensils, Plus, Minus, Info, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';
import { useWellness, computeNutritionScore } from '../../context/WellnessContext';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { SafetyDisclaimer } from '../../components/wellness/SafetyDisclaimer';
import { useApi } from '../../hooks/useApi';

const FOOD_GROUPS = [
  { key: 'fruitsVeg',    label: 'Fruits & Vegetables',  emoji: '🥦', max: 5, hint: 'Aim for a colourful variety of seasonal fruits and vegetables each day.' },
  { key: 'protein',      label: 'Protein Sources',       emoji: '🥚', max: 3, hint: 'Include a variety of proteins: eggs, legumes, poultry, tofu, fish, or lean meats.' },
  { key: 'grains',       label: 'Whole Grains',          emoji: '🌾', max: 3, hint: 'Oats, brown rice, quinoa, whole-grain bread — slow-release energy.' },
  { key: 'dairy',        label: 'Dairy / Calcium-Rich',  emoji: '🥛', max: 3, hint: 'Milk, yoghurt, cheese, or fortified plant milks for bone and tooth support.' },
  { key: 'healthyFats',  label: 'Healthy Fats',          emoji: '🥑', max: 2, hint: 'Avocado, olive oil, nuts, seeds — for brain and cell membrane health.' },
  { key: 'waterPortions',label: 'Water Glasses',         emoji: '💧', max: 8, hint: 'Staying well hydrated supports everything from digestion to energy.' },
];

const NUTRIENT_CARDS = [
  {
    name: 'Iron',
    emoji: '🔴',
    role: 'Supports oxygen transport in blood — vital as blood volume increases during pregnancy.',
    sources: 'Spinach, lentils, red meat, fortified cereals, pumpkin seeds.',
    bgColor: 'bg-rose-50 border-rose-200',
  },
  {
    name: 'Folate (Vitamin B9)',
    emoji: '🟢',
    role: 'Essential for early neural tube formation and cell division.',
    sources: 'Dark leafy greens, lentils, chickpeas, edamame, fortified breads.',
    bgColor: 'bg-emerald-50 border-emerald-200',
  },
  {
    name: 'Calcium',
    emoji: '🦴',
    role: 'Supports bone and teeth development in both mother and baby.',
    sources: 'Dairy products, fortified plant milks, almonds, broccoli, tofu.',
    bgColor: 'bg-sky-50 border-sky-200',
  },
  {
    name: 'Protein',
    emoji: '💪',
    role: 'Provides building blocks for fetal tissue growth and your own expanding blood volume.',
    sources: 'Eggs, chicken, legumes, fish (low-mercury), Greek yoghurt, nuts.',
    bgColor: 'bg-amber-50 border-amber-200',
  },
  {
    name: 'Vitamin D',
    emoji: '☀️',
    role: 'Works with calcium for bone density; also supports immune health.',
    sources: 'Safe sun exposure, fatty fish, fortified dairy/plant milks, egg yolks.',
    bgColor: 'bg-yellow-50 border-yellow-200',
  },
  {
    name: 'Omega-3 Fatty Acids',
    emoji: '🧠',
    role: 'Supports fetal brain development and may support maternal mood.',
    sources: 'Walnuts, flaxseed, chia seeds, safely cooked oily fish (salmon, sardines).',
    bgColor: 'bg-purple-50 border-purple-200',
  },
];

const FoodGroupCounter = ({ group, value, onChange }) => (
  <div className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-[rgba(212,196,180,0.5)] shadow-xs">
    <div className="flex items-center gap-3">
      <span className="text-2xl">{group.emoji}</span>
      <div>
        <p className="text-xs font-bold text-[var(--espresso)]">{group.label}</p>
        <p className="text-[11px] text-[var(--mocha)] max-w-xs">{group.hint}</p>
      </div>
    </div>
    <div className="flex items-center gap-2 flex-shrink-0">
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        className="w-7 h-7 rounded-xl bg-[var(--cream)] border border-[rgba(212,196,180,0.5)] hover:bg-[var(--sand)] flex items-center justify-center text-[var(--mocha)] transition-colors"
      ><Minus className="w-3.5 h-3.5" /></button>
      <span className="w-8 text-center font-extrabold text-[var(--espresso)] text-xs">{value}/{group.max}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(group.max + 2, value + 1))}
        className="w-7 h-7 rounded-xl bg-[#edf3ef] border border-[rgba(124,144,130,0.3)] hover:bg-[#dfebe3] flex items-center justify-center text-[var(--sage)] transition-colors"
      ><Plus className="w-3.5 h-3.5" /></button>
    </div>
  </div>
);

const NutrientCard = ({ card }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-[rgba(212,196,180,0.45)] bg-white p-4 transition-all">
      <button type="button" onClick={() => setOpen(!open)} className="w-full flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{card.emoji}</span>
          <span className="text-xs font-bold text-[var(--espresso)]">{card.name}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-[var(--taupe)]" /> : <ChevronDown className="w-4 h-4 text-[var(--taupe)]" />}
      </button>
      {open && (
        <div className="mt-3 space-y-2.5 border-t border-[rgba(212,196,180,0.35)] pt-3">
          <p className="text-xs text-[var(--mocha)] leading-relaxed"><span className="font-bold text-[var(--espresso)]">Role during pregnancy:</span> {card.role}</p>
          <p className="text-xs text-[var(--mocha)] leading-relaxed"><span className="font-bold text-[var(--espresso)]">Food sources:</span> {card.sources}</p>
          <div className="flex items-start gap-2 bg-[var(--cream)] rounded-xl p-2.5 border border-[rgba(212,196,180,0.4)]">
            <Info className="w-3.5 h-3.5 text-[var(--gold-dark)] mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-[var(--taupe)] italic">
              For supplement recommendations or specific dosages, always consult your healthcare provider or registered dietitian.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export const NutritionPage = ({ onBack }) => {
  const { addNutritionLog, nutritionScore, todayNutrition } = useWellness();
  const api = useApi();

  const [portions, setPortions] = useState({
    fruitsVeg: todayNutrition?.fruitsVeg || 0,
    protein: todayNutrition?.protein || 0,
    grains: todayNutrition?.grains || 0,
    dairy: todayNutrition?.dairy || 0,
    healthyFats: todayNutrition?.healthyFats || 0,
    waterPortions: todayNutrition?.waterPortions || 0,
  });
  const [saved, setSaved] = useState(false);

  const liveScore = computeNutritionScore(portions);

  const scoreColor = liveScore >= 75 ? 'text-[#435b4b]' : liveScore >= 50 ? 'text-[var(--gold-dark)]' : 'text-[var(--terracotta)]';
  const scoreBar = liveScore >= 75 ? 'from-[var(--sage)] to-[#435b4b]' : liveScore >= 50 ? 'from-[var(--gold)] to-[var(--gold-dark)]' : 'from-[var(--terracotta)] to-[#a34833]';

  const handleSave = async (e) => {
    e.preventDefault();
    addNutritionLog(portions);
    await api.postCheckin({
      checkin_date: new Date().toISOString(),
      water_intake_glasses: portions.waterPortions,
      nutrition_notes: JSON.stringify(portions),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <WellnessPageShell icon={Utensils} title="Nutrition Tracker" subtitle="Log your food groups and explore educational nutrient insights for pregnancy" onBack={onBack}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left: Food Group Logger */}
        <div className="lg:col-span-7 space-y-5">
          {/* Live Score */}
          <div className="peaceful-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="eyebrow-label">Today's Nutrition Score</p>
                <div className={`text-4xl font-normal font-serif ${scoreColor} mt-0.5`}>{liveScore}%</div>
              </div>
              <div className="relative w-20 h-20">
                <svg viewBox="0 0 36 36" className="rotate-[-90deg] w-full h-full">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(212,196,180,0.35)" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke="url(#nutritionGrad)" strokeWidth="3"
                    strokeDasharray={`${liveScore} ${100 - liveScore}`}
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="nutritionGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="var(--gold)" />
                      <stop offset="100%" stopColor="var(--gold-dark)" />
                    </linearGradient>
                  </defs>
                </svg>
                <span className={`absolute inset-0 flex items-center justify-center text-sm font-extrabold ${scoreColor}`}>{liveScore}%</span>
              </div>
            </div>
            <div className="h-2 w-full bg-[var(--sand)] rounded-full overflow-hidden">
              <div className={`h-full bg-gradient-to-r ${scoreBar} rounded-full transition-all duration-500`} style={{ width: `${liveScore}%` }} />
            </div>
            <p className="text-xs text-[var(--mocha)] mt-2 font-medium">
              {liveScore >= 75 ? '🌟 Excellent nutritional balance today!' : liveScore >= 50 ? '🙂 Good start — keep adding variety!' : '💙 Keep logging your meals. Every portion counts.'}
            </p>
          </div>

          {/* Food Group Counters */}
          <form onSubmit={handleSave} className="space-y-3">
            {FOOD_GROUPS.map((group) => (
              <FoodGroupCounter
                key={group.key}
                group={group}
                value={portions[group.key]}
                onChange={(v) => setPortions((p) => ({ ...p, [group.key]: v }))}
              />
            ))}
            <button type="submit" className="btn-peaceful-gold w-full justify-center py-3 text-xs shadow-md">
              {saved ? <><CheckCircle className="w-4 h-4" /> Today's Nutrition Saved!</> : 'Save Today\'s Nutrition Log'}
            </button>
          </form>

          <SafetyDisclaimer variant="nutrition" />
        </div>

        {/* Right: Nutrient Education Cards */}
        <div className="lg:col-span-5">
          <div className="peaceful-card p-5 space-y-3 sticky top-20">
            <div className="flex items-center gap-2 mb-1 pb-2 border-b border-[rgba(212,196,180,0.35)]">
              <Info className="w-4 h-4 text-[var(--gold-dark)]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--espresso)]">Key Nutrients in Pregnancy</h3>
            </div>
            <p className="text-xs text-[var(--mocha)] font-medium">Tap each nutrient to learn about its role and food sources. Educational information only.</p>
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1 scrollbar-thin">
              {NUTRIENT_CARDS.map((card) => <NutrientCard key={card.name} card={card} />)}
            </div>
          </div>
        </div>
      </div>
    </WellnessPageShell>
  );
};
