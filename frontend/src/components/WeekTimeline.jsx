import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../context/UserContext';
import { useApi } from '../hooks/useApi';
import { useAsyncData } from '../hooks/useAsyncData';
import {
  Baby, Heart, Utensils, CheckSquare, Search, Sparkles, Calendar, Check, ChevronLeft, ChevronRight
} from 'lucide-react';
import { ScrollReveal, FadeIn, easeOutSoft } from './motion';
import { SkeletonTimeline } from './SkeletonLoader';

const FALLBACK_WEEK_18 = {
  week: 18, trimester: 2, babySize: 'Sweet Potato',
  babyDevelopment: 'Baby can now flex arms and legs, and ears are moving into their final position. Hearing is developing rapidly.',
  motherChanges: 'You may begin to feel subtle fluttering movements (quickening). Lower back strain can occur as center of gravity shifts.',
  nutritionTips: 'Focus on calcium-rich foods (yogurt, leafy greens, fortified plant milk) to support bone growth.',
  checklist: ['Schedule mid-trimester ultrasound scan', 'Practice 15 minutes of gentle prenatal yoga', 'Maintain daily hydration target (2.5L)'],
  lengthCm: '14.2', weightG: '190', milestoneTag: 'Quickening Flutter Movements',
};

export const WeekTimeline = () => {
  const { user } = useUser();
  const api = useApi();
  const currentWeek = user.computedWeek || 18;

  const { data: apiWeeks, loading } = useAsyncData(
    () => api.getPregnancyWeeks(),
    { fallback: [FALLBACK_WEEK_18], cacheKey: 'mh_pregnancy_weeks' }
  );

  const pregnancyWeeksData = apiWeeks && apiWeeks.length > 0 ? apiWeeks : [FALLBACK_WEEK_18];

  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [trimesterFilter, setTrimesterFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [completedWeeklyTasks, setCompletedWeeklyTasks] = useState({});

  const filteredWeeks = pregnancyWeeksData.filter((w) => {
    if (trimesterFilter !== 'ALL' && w.trimester !== trimesterFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        (w.babySize || '').toLowerCase().includes(q) ||
        (w.babyDevelopment || '').toLowerCase().includes(q) ||
        (w.motherChanges || '').toLowerCase().includes(q) ||
        `week ${w.week}`.includes(q)
      );
    }
    return true;
  });

  const weekData =
    pregnancyWeeksData.find((w) => w.week === selectedWeek) || pregnancyWeeksData[selectedWeek - 1] || pregnancyWeeksData[0] || FALLBACK_WEEK_18;

  const toggleTask = (index) => {
    const key = `${selectedWeek}-${index}`;
    setCompletedWeeklyTasks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">

      {/* ── Header Banner (Warm Espresso Theme) ── */}
      <FadeIn>
        <div className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg"
          style={{ background: 'linear-gradient(135deg, #2c221e 0%, #473630 100%)' }}>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider text-amber-200 border border-white/15">
                  40-Week Timeline Guide
                </span>
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium text-white/80 border border-white/10">
                  Week-by-Week Development
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-light display-title text-white">
                Pregnancy Journey Explorer
              </h1>
              <p className="text-white/80 text-xs sm:text-sm mt-1 max-w-xl font-light">
                Track baby's anatomical development, maternal physiological changes, tailored nutrition, and self-care checklists for every week from week 1 to 40.
              </p>
            </div>

            <button
              onClick={() => setSelectedWeek(currentWeek)}
              className="btn-peaceful-gold text-xs px-5 py-2.5 self-start md:self-auto"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              Jump to Active Week {currentWeek}
            </button>
          </div>
        </div>
      </FadeIn>

      {/* ── Controls Bar: Filter Pills & Search ── */}
      <ScrollReveal delay={0.1}>
        <div className="peaceful-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {[
              { key: 'ALL', label: 'All 40 Weeks' },
              { key: 1, label: 'Trimester 1 (W1-12)' },
              { key: 2, label: 'Trimester 2 (W13-27)' },
              { key: 3, label: 'Trimester 3 (W28-40)' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTrimesterFilter(t.key)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
                  trimesterFilter === t.key
                    ? 'bg-espresso text-white shadow-xs'
                    : 'bg-sand/60 text-mocha hover:bg-sand'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-taupe pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search size, symptoms, tips..."
              className="w-full pl-9 pr-4 py-2 bg-cream border border-sand rounded-xl text-xs text-espresso focus:outline-none focus:border-gold"
            />
          </div>
        </div>
      </ScrollReveal>

      {/* ── Horizontal 40-Week Selector Strip ── */}
      <ScrollReveal delay={0.15}>
        {loading ? (
          <SkeletonTimeline />
        ) : (
          <div className="peaceful-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-espresso uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-gold-dark" />
                Select Gestational Week ({filteredWeeks.length} available)
              </span>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSelectedWeek(Math.max(1, selectedWeek - 1))}
                  disabled={selectedWeek <= 1}
                  className="p-1.5 rounded-lg bg-cream text-espresso hover:bg-sand disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-espresso px-2">
                  Week {selectedWeek}
                </span>
                <button
                  onClick={() => setSelectedWeek(Math.min(40, selectedWeek + 1))}
                  disabled={selectedWeek >= 40}
                  className="p-1.5 rounded-lg bg-cream text-espresso hover:bg-sand disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Week Badges */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {filteredWeeks.map((w) => {
                const isCurrentActive = w.week === currentWeek;
                const isSelected = w.week === selectedWeek;

                return (
                  <motion.button
                    key={w.week}
                    onClick={() => setSelectedWeek(w.week)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex-shrink-0 flex flex-col items-center justify-center w-12 h-14 rounded-2xl border transition-all ${
                      isSelected
                        ? 'bg-espresso text-white border-espresso shadow-md font-bold scale-105'
                        : isCurrentActive
                        ? 'bg-amber-100/70 border-gold text-espresso font-extrabold'
                        : 'bg-white border-sand text-mocha hover:border-gold-light'
                    }`}
                  >
                    <span className="text-[9px] uppercase opacity-75">Wk</span>
                    <span className="text-base font-bold">{w.week}</span>
                    {isCurrentActive && !isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse mt-0.5" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </ScrollReveal>

      {/* ── Main Selected Week Detail View ── */}
      <AnimatePresence mode="wait">
        {weekData && (
          <motion.div
            key={selectedWeek}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: easeOutSoft }}
            className="peaceful-card p-6 sm:p-8 space-y-6"
          >
            {/* Week Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sand/60 pb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-3 py-0.5 rounded-full bg-cream text-espresso text-xs font-bold border border-sand">
                    Week {weekData.week} of 40
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-amber-50 text-gold-dark text-xs font-semibold border border-amber-200/60">
                    Trimester {weekData.trimester || (selectedWeek <= 12 ? 1 : selectedWeek <= 27 ? 2 : 3)}
                  </span>
                  {weekData.milestoneTag && (
                    <span className="px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                      ★ {weekData.milestoneTag}
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-normal display-title">
                  Size Comparison: <em className="italic text-gold-dark font-serif">{weekData.babySize}</em>
                </h2>
              </div>

              {/* Quick Metrics */}
              <div className="flex items-center gap-3 bg-cream p-3 rounded-2xl border border-sand">
                <div className="text-center px-3 border-r border-sand">
                  <p className="text-[10px] text-taupe font-bold uppercase">Length</p>
                  <p className="text-sm font-bold text-espresso">{weekData.lengthCm} cm</p>
                </div>
                <div className="text-center px-3">
                  <p className="text-[10px] text-taupe font-bold uppercase">Weight</p>
                  <p className="text-sm font-bold text-espresso">{weekData.weightG} g</p>
                </div>
              </div>
            </div>

            {/* 4 Feature Content Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 1. Baby Development */}
              <div className="p-5 rounded-2xl bg-cream/60 border border-sand space-y-2.5">
                <div className="flex items-center gap-2.5 text-espresso">
                  <div className="w-8 h-8 rounded-xl bg-amber-100/70 flex items-center justify-center">
                    <Baby className="w-4 h-4 text-amber-900" />
                  </div>
                  <h3 className="text-xs font-bold uppercase tracking-wider">Baby's Growth & Development</h3>
                </div>
                <p className="text-xs text-mocha leading-relaxed">
                  {weekData.babyDevelopment}
                </p>
              </div>

              {/* 2. Mother's Body Changes */}
              <div className="p-5 rounded-2xl bg-cream/60 border border-sand space-y-2.5">
                <div className="flex items-center gap-2.5 text-espresso">
                  <div className="w-8 h-8 rounded-xl bg-rose-100/70 flex items-center justify-center">
                    <Heart className="w-4 h-4 text-rose-900" />
                  </div>
                  <h3 className="text-xs font-bold uppercase tracking-wider">Mother's Body & Physical Shifts</h3>
                </div>
                <p className="text-xs text-mocha leading-relaxed">
                  {weekData.motherChanges}
                </p>
              </div>

              {/* 3. Nutrition & Guidance */}
              <div className="p-5 rounded-2xl bg-cream/60 border border-sand space-y-2.5">
                <div className="flex items-center gap-2.5 text-espresso">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100/70 flex items-center justify-center">
                    <Utensils className="w-4 h-4 text-emerald-900" />
                  </div>
                  <h3 className="text-xs font-bold uppercase tracking-wider">Nutrition & Dietary Focus</h3>
                </div>
                <p className="text-xs text-mocha leading-relaxed">
                  {weekData.nutritionTips}
                </p>
              </div>

              {/* 4. Self-Care Checklist */}
              <div className="p-5 rounded-2xl bg-cream/60 border border-sand space-y-2.5">
                <div className="flex items-center gap-2.5 text-espresso">
                  <div className="w-8 h-8 rounded-xl bg-amber-100/70 flex items-center justify-center">
                    <CheckSquare className="w-4 h-4 text-amber-900" />
                  </div>
                  <h3 className="text-xs font-bold uppercase tracking-wider">Week {weekData.week} Self-Care Checklist</h3>
                </div>

                <div className="space-y-2 pt-1">
                  {(weekData.checklist || []).map((task, idx) => {
                    const taskKey = `${selectedWeek}-${idx}`;
                    const isDone = !!completedWeeklyTasks[taskKey];

                    return (
                      <div
                        key={idx}
                        onClick={() => toggleTask(idx)}
                        className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer select-none transition-all ${
                          isDone
                            ? 'bg-amber-100/60 border-amber-300 text-taupe line-through'
                            : 'bg-white border-sand text-espresso hover:border-gold-light'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center mt-0.5 flex-shrink-0 ${
                            isDone ? 'bg-amber-800 text-white' : 'border border-sand bg-white'
                          }`}
                        >
                          {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <span>{task}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
