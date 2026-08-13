import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { format, subDays, parseISO } from 'date-fns';

const WellnessContext = createContext();

// ─── Seed data helpers ───────────────────────────────────────────────────────
const seedDate = (daysAgo) => format(subDays(new Date(), daysAgo), 'yyyy-MM-dd');

const seedMentalCheckins = () =>
  Array.from({ length: 30 }, (_, i) => ({
    id: `m${i}`,
    date: seedDate(29 - i),
    mood: Math.floor(Math.random() * 2) + 3,       // 3-4 leaning positive
    stress: Math.floor(Math.random() * 2) + 2,
    anxiety: Math.floor(Math.random() * 2) + 2,
    sleepQuality: Math.floor(Math.random() * 2) + 3,
    support: Math.floor(Math.random() * 2) + 3,
    energy: Math.floor(Math.random() * 2) + 3,
    note: '',
  }));

const seedNutritionLogs = () =>
  Array.from({ length: 14 }, (_, i) => ({
    id: `n${i}`,
    date: seedDate(13 - i),
    fruitsVeg: Math.floor(Math.random() * 3) + 2,
    protein: Math.floor(Math.random() * 2) + 1,
    grains: Math.floor(Math.random() * 2) + 1,
    dairy: Math.floor(Math.random() * 2) + 1,
    healthyFats: Math.floor(Math.random() * 2) + 1,
    waterPortions: Math.floor(Math.random() * 3) + 5,
  }));

const seedHydrationLogs = () =>
  Array.from({ length: 7 }, (_, i) => ({
    id: `h${i}`,
    date: seedDate(6 - i),
    totalMl: Math.floor(Math.random() * 800) + 1800,
    targetMl: 2500,
  }));

const seedSleepLogs = () =>
  Array.from({ length: 7 }, (_, i) => ({
    id: `s${i}`,
    date: seedDate(6 - i),
    bedtime: '22:30',
    wakeTime: '06:30',
    durationHours: Math.round((6 + Math.random() * 2) * 10) / 10,
    quality: Math.floor(Math.random() * 2) + 3,
    awakenings: Math.floor(Math.random() * 3),
  }));

const seedSymptomLogs = () =>
  Array.from({ length: 5 }, (_, i) => ({
    id: `sym${i}`,
    date: seedDate(i * 3),
    symptoms: ['Fatigue', 'Backache'].slice(0, Math.floor(Math.random() * 2) + 1),
    severity: ['Mild', 'Moderate'][Math.floor(Math.random() * 2)],
    notes: '',
  }));

const seedJournalEntries = () => [
  {
    id: 'j0',
    date: seedDate(1),
    title: 'Feeling more energetic today',
    body: 'Had a lovely walk in the park and felt the baby move for the first time this week. So grateful. 🌸',
    moodTag: '😊',
  },
  {
    id: 'j1',
    date: seedDate(4),
    title: 'A bit anxious before my appointment',
    body: 'Appointment tomorrow — trying to breathe and stay calm. Made a list of questions to ask Dr. Reed.',
    moodTag: '🌧️',
  },
  {
    id: 'j2',
    date: seedDate(8),
    title: 'Grateful morning',
    body: 'Woke up feeling so at peace. Had chamomile tea and wrote in this journal. Everything feels manageable today.',
    moodTag: '✨',
  },
];

// ─── Score computation ────────────────────────────────────────────────────────
export const computeNutritionScore = (log) => {
  if (!log) return 0;
  const max = { fruitsVeg: 5, protein: 3, grains: 3, dairy: 3, healthyFats: 2, waterPortions: 8 };
  const score =
    Math.min(log.fruitsVeg / max.fruitsVeg, 1) * 30 +
    Math.min(log.protein / max.protein, 1) * 20 +
    Math.min(log.grains / max.grains, 1) * 15 +
    Math.min(log.dairy / max.dairy, 1) * 15 +
    Math.min(log.healthyFats / max.healthyFats, 1) * 10 +
    Math.min(log.waterPortions / max.waterPortions, 1) * 10;
  return Math.round(score);
};

export const computeMentalTrend = (checkins) => {
  if (checkins.length < 2) return 'Stable →';
  const avg = (arr) => arr.reduce((s, c) => s + (c.mood + c.energy + c.support) / 3, 0) / arr.length;
  const recent = checkins.slice(0, 7);
  const prior = checkins.slice(7, 14);
  if (prior.length === 0) return 'Stable →';
  const recentAvg = avg(recent);
  const priorAvg = avg(prior);
  const delta = recentAvg - priorAvg;
  if (delta > 0.3) return 'Improving ↑';
  if (delta < -0.3) return 'Declining ↓';
  return 'Stable →';
};

// ─── Provider ────────────────────────────────────────────────────────────────
const load = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback();
  } catch {
    return fallback();
  }
};

export const WellnessProvider = ({ children }) => {
  const [mentalCheckins, setMentalCheckins] = useState(() => load('mh_mental', seedMentalCheckins));
  const [journalEntries, setJournalEntries] = useState(() => load('mh_journal', seedJournalEntries));
  const [nutritionLogs, setNutritionLogs] = useState(() => load('mh_nutrition', seedNutritionLogs));
  const [hydrationLogs, setHydrationLogs] = useState(() => load('mh_hydration', seedHydrationLogs));
  const [sleepLogs, setSleepLogs] = useState(() => load('mh_sleep', seedSleepLogs));
  const [symptomLogs, setSymptomLogs] = useState(() => load('mh_symptoms', seedSymptomLogs));

  // Persist all state slices
  useEffect(() => { localStorage.setItem('mh_mental', JSON.stringify(mentalCheckins)); }, [mentalCheckins]);
  useEffect(() => { localStorage.setItem('mh_journal', JSON.stringify(journalEntries)); }, [journalEntries]);
  useEffect(() => { localStorage.setItem('mh_nutrition', JSON.stringify(nutritionLogs)); }, [nutritionLogs]);
  useEffect(() => { localStorage.setItem('mh_hydration', JSON.stringify(hydrationLogs)); }, [hydrationLogs]);
  useEffect(() => { localStorage.setItem('mh_sleep', JSON.stringify(sleepLogs)); }, [sleepLogs]);
  useEffect(() => { localStorage.setItem('mh_symptoms', JSON.stringify(symptomLogs)); }, [symptomLogs]);

  // ── Mental ──────────────────────────────────────────────────────────────────
  const addMentalCheckin = useCallback((entry) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    setMentalCheckins((prev) => {
      const filtered = prev.filter((c) => c.date !== today);
      return [{ ...entry, id: Date.now().toString(), date: today }, ...filtered];
    });
  }, []);

  const mentalTrend = computeMentalTrend(mentalCheckins);

  // ── Journal ─────────────────────────────────────────────────────────────────
  const addJournalEntry = useCallback((entry) => {
    setJournalEntries((prev) => [{ ...entry, id: Date.now().toString() }, ...prev]);
  }, []);
  const updateJournalEntry = useCallback((id, entry) => {
    setJournalEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...entry } : e)));
  }, []);
  const deleteJournalEntry = useCallback((id) => {
    setJournalEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // ── Nutrition ───────────────────────────────────────────────────────────────
  const addNutritionLog = useCallback((log) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    setNutritionLogs((prev) => {
      const filtered = prev.filter((l) => l.date !== today);
      return [{ ...log, id: Date.now().toString(), date: today }, ...filtered];
    });
  }, []);
  const todayNutrition = nutritionLogs.find((l) => l.date === format(new Date(), 'yyyy-MM-dd')) || null;
  const nutritionScore = computeNutritionScore(todayNutrition);

  // ── Hydration ───────────────────────────────────────────────────────────────
  const [hydrationMl, setHydrationMl] = useState(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const saved = load('mh_hydration', seedHydrationLogs).find((h) => h.date === today);
    return saved ? saved.totalMl : 0;
  });
  const [hydrationTarget, setHydrationTarget] = useState(() => {
    return parseInt(localStorage.getItem('mh_hyd_target') || '2500', 10);
  });

  const addHydration = useCallback((ml) => {
    setHydrationMl((prev) => {
      const next = prev + ml;
      const today = format(new Date(), 'yyyy-MM-dd');
      setHydrationLogs((logs) => {
        const filtered = logs.filter((h) => h.date !== today);
        return [{ id: Date.now().toString(), date: today, totalMl: next, targetMl: hydrationTarget }, ...filtered];
      });
      return next;
    });
  }, [hydrationTarget]);

  const updateHydrationTarget = useCallback((ml) => {
    setHydrationTarget(ml);
    localStorage.setItem('mh_hyd_target', ml.toString());
  }, []);

  // ── Sleep ───────────────────────────────────────────────────────────────────
  const addSleepLog = useCallback((log) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    setSleepLogs((prev) => {
      const filtered = prev.filter((s) => s.date !== today);
      return [{ ...log, id: Date.now().toString(), date: today }, ...filtered];
    });
  }, []);

  // ── Symptoms ────────────────────────────────────────────────────────────────
  const addSymptomLog = useCallback((log) => {
    setSymptomLogs((prev) => [{ ...log, id: Date.now().toString(), date: format(new Date(), 'yyyy-MM-dd') }, ...prev]);
  }, []);

  return (
    <WellnessContext.Provider value={{
      mentalCheckins, addMentalCheckin, mentalTrend,
      journalEntries, addJournalEntry, updateJournalEntry, deleteJournalEntry,
      nutritionLogs, addNutritionLog, todayNutrition, nutritionScore,
      hydrationLogs, hydrationMl, hydrationTarget, addHydration, updateHydrationTarget,
      sleepLogs, addSleepLog,
      symptomLogs, addSymptomLog,
    }}>
      {children}
    </WellnessContext.Provider>
  );
};

export const useWellness = () => useContext(WellnessContext);
