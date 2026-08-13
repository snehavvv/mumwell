import React, { createContext, useContext, useState, useEffect } from 'react';
import { useApi } from '../hooks/useApi';

const UserContext = createContext();

export const calculateGestationalAge = (lmpDate, eddDate, manualWeek, calcMethod) => {
  const today = new Date();
  
  if (calcMethod === 'manual' && manualWeek) {
    const week = Math.min(40, Math.max(1, parseInt(manualWeek, 10)));
    const trimester = week <= 12 ? 1 : week <= 27 ? 2 : 3;
    return { week, trimester };
  }

  if (calcMethod === 'edd' && eddDate) {
    const edd = new Date(eddDate);
    const diffTime = edd - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const weeksRemaining = Math.ceil(diffDays / 7);
    const week = Math.min(40, Math.max(1, 40 - weeksRemaining));
    const trimester = week <= 12 ? 1 : week <= 27 ? 2 : 3;
    return { week, trimester };
  }

  // Default to LMP or fallback
  if (lmpDate) {
    const lmp = new Date(lmpDate);
    const diffTime = today - lmp;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const week = Math.min(40, Math.max(1, Math.floor(diffDays / 7) + 1));
    const trimester = week <= 12 ? 1 : week <= 27 ? 2 : 3;
    return { week, trimester };
  }

  // Default fallback for demo (e.g. Week 18, Trimester 2)
  return { week: 18, trimester: 2 };
};

const DEFAULT_PROFILE = {
  name: 'Expectant Mother',
  age: 29,
  calcMethod: 'lmp',
  lmpDate: '2026-04-08',
  eddDate: '2027-01-13',
  manualWeek: 18,
  previousPregnancies: 1,
  clinicName: 'Maternal Care Clinic',
  doctorName: 'Dr. Nair',
  computedWeek: 18,
  computedTrimester: 2,
  isOnboarded: true,
};

const DEFAULT_CHECKLIST = [
  { id: '1', text: 'Take morning prenatal vitamin & iron supplement', category: 'Nutrition', completed: true },
  { id: '2', text: 'Hydrate with at least 8 glasses of fresh water', category: 'Hydration', completed: false },
  { id: '3', text: '20-minute relaxing outdoor stroll or gentle stretch', category: 'Physical', completed: true },
  { id: '4', text: '10 minutes of guided deep breathing & pelvic care', category: 'Mental', completed: false },
  { id: '5', text: 'Log daily mood check-in & physical comfort score', category: 'Self-Care', completed: false },
];

const DEFAULT_APPOINTMENT = {
  date: '2026-08-22',
  time: '10:30 AM',
  title: 'Mid-Trimester Routine Checkup & Fetal Heartbeat Scan',
  clinic: 'Maternal Care Clinic',
  doctor: 'Dr. Nair',
  notes: 'Remember to bring hydration log and prepare questions about kicks & nutrition.',
};

export const UserProvider = ({ children }) => {
  const api = useApi();

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('mumhealth_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_PROFILE;
      }
    }
    return DEFAULT_PROFILE;
  });

  const [wellnessScores, setWellnessScores] = useState(() => {
    const saved = localStorage.getItem('mumhealth_wellness');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      mentalScore: 88,
      nutritionScore: 92,
      hydrationGlasses: 6,
      hydrationTarget: 8,
    };
  });

  const [checklist, setChecklist] = useState(() => {
    const saved = localStorage.getItem('mumhealth_checklist');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_CHECKLIST;
  });

  const [appointment, setAppointment] = useState(() => {
    const saved = localStorage.getItem('mumhealth_appointment');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_APPOINTMENT;
  });

  const [moodLogs, setMoodLogs] = useState([]);
  const [symptomLogs, setSymptomLogs] = useState([]);

  // Attempt to sync user profile from backend on mount
  useEffect(() => {
    let active = true;
    async function loadBackendProfile() {
      try {
        const prof = await api.getProfile();
        if (prof && active) {
          const { week, trimester } = calculateGestationalAge(
            prof.due_date ? null : null,
            prof.due_date,
            prof.weeks_pregnant,
            prof.weeks_pregnant ? 'manual' : 'edd'
          );
          setUser((prev) => ({
            ...prev,
            doctorName: prof.clinician_name || prev.doctorName,
            clinicName: prof.emergency_contact_name ? `Care Contact: ${prof.emergency_contact_name}` : prev.clinicName,
            manualWeek: prof.weeks_pregnant || prev.manualWeek,
            computedWeek: week || prev.computedWeek,
            computedTrimester: trimester || prev.computedTrimester,
          }));
        }
      } catch {
        // Fall back to local state
      }
    }
    loadBackendProfile();
    return () => { active = false; };
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('mumhealth_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('mumhealth_wellness', JSON.stringify(wellnessScores));
  }, [wellnessScores]);

  useEffect(() => {
    localStorage.setItem('mumhealth_checklist', JSON.stringify(checklist));
  }, [checklist]);

  const updateUserProfile = (newProfile) => {
    const { week, trimester } = calculateGestationalAge(
      newProfile.lmpDate,
      newProfile.eddDate,
      newProfile.manualWeek,
      newProfile.calcMethod
    );
    const updated = {
      ...newProfile,
      computedWeek: week,
      computedTrimester: trimester,
      isOnboarded: true,
    };
    setUser(updated);
  };

  const toggleChecklistItem = (id) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const addChecklistItem = (text, category = 'General') => {
    if (!text.trim()) return;
    const newItem = {
      id: Date.now().toString(),
      text: text.trim(),
      category,
      completed: false,
    };
    setChecklist((prev) => [...prev, newItem]);
  };

  const incrementHydration = () => {
    setWellnessScores((prev) => {
      const nextGlasses = Math.min(prev.hydrationTarget + 4, prev.hydrationGlasses + 1);
      return { ...prev, hydrationGlasses: nextGlasses };
    });
  };

  const updateMentalScore = (val) => {
    setWellnessScores((prev) => ({ ...prev, mentalScore: val }));
  };

  const updateNutritionScore = (val) => {
    setWellnessScores((prev) => ({ ...prev, nutritionScore: val }));
  };

  const logMoodCheckin = (mood, rating, note) => {
    const entry = { date: new Date().toISOString(), mood, rating, note };
    setMoodLogs((prev) => [entry, ...prev]);
    // Boost mental score slightly on check-in
    setWellnessScores((prev) => ({ ...prev, mentalScore: Math.min(100, prev.mentalScore + 2) }));
  };

  const logSymptomCheckin = (symptoms, severity) => {
    const entry = { date: new Date().toISOString(), symptoms, severity };
    setSymptomLogs((prev) => [entry, ...prev]);
  };

  const resetOnboarding = () => {
    setUser((prev) => ({ ...prev, isOnboarded: false }));
  };

  return (
    <UserContext.Provider
      value={{
        user,
        wellnessScores,
        checklist,
        appointment,
        moodLogs,
        symptomLogs,
        updateUserProfile,
        toggleChecklistItem,
        addChecklistItem,
        incrementHydration,
        updateMentalScore,
        updateNutritionScore,
        logMoodCheckin,
        logSymptomCheckin,
        resetOnboarding,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
