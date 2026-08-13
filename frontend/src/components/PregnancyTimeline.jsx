import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../context/UserContext';
import {
  Heart, Sparkles, ShieldCheck, Activity, Sun, Package, Gift, HeartHandshake, CheckCircle2, ChevronRight
} from 'lucide-react';
import { ScrollReveal, easeOutSoft } from './motion';

export const PregnancyTimeline = () => {
  const { user } = useUser();
  const currentWeek = user.computedWeek || 16;
  const [selectedMilestone, setSelectedMilestone] = useState(null);

  const milestones = [
    {
      id: 'confirmed',
      title: 'Confirmed Pregnancy',
      weekRange: 'W1 - W4',
      weekNum: 4,
      icon: Heart,
      desc: 'Early HCG detection, cellular differentiation, and initial prenatal consultation.',
    },
    {
      id: 'tri1',
      title: 'First Trimester',
      weekRange: 'W1 - W12',
      weekNum: 8,
      icon: Sparkles,
      desc: 'Vital organ formation, heart rhythm emergence, and early growth monitoring.',
    },
    {
      id: 'week12',
      title: '12-Week Scan',
      weekRange: 'Week 12',
      weekNum: 12,
      icon: ShieldCheck,
      desc: 'First major ultrasound screening, structural assessment, and risk drop milestone.',
    },
    {
      id: 'anatomy',
      title: 'Anatomy Scan',
      weekRange: 'W18 - W22',
      weekNum: 20,
      icon: Activity,
      desc: 'Detailed 20-week ultrasound evaluating fetal anatomy, limbs, brain, and placenta position.',
    },
    {
      id: 'tri3',
      title: 'Third Trimester',
      weekRange: 'W28 - W40',
      weekNum: 28,
      icon: Sun,
      desc: 'Rapid fetal weight gain, brain maturation, and 2-week prenatal checkup schedule.',
    },
    {
      id: 'birthprep',
      title: 'Birth Prep',
      weekRange: 'W36',
      weekNum: 36,
      icon: Package,
      desc: 'Hospital bag packing, infant car seat installation, and weekly cervical checks.',
    },
    {
      id: 'delivery',
      title: 'Delivery / Due Date',
      weekRange: 'W40',
      weekNum: 40,
      icon: Gift,
      desc: 'Full term milestone, labor onset monitoring, and welcoming baby.',
    },
    {
      id: 'postpartum',
      title: 'Postpartum Care',
      weekRange: 'W40+',
      weekNum: 41,
      icon: HeartHandshake,
      desc: 'Newborn care, maternal recovery, lactation guidance, and 6-week wellness visit.',
    },
  ];

  return (
    <div className="peaceful-card p-6 sm:p-8 space-y-6">
      {/* Header (Bug 5 Fix: Proper gap-3 and margin between section label & week tag) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="eyebrow-label">INTERACTIVE STEPPER</span>
            <span className="text-sand">·</span>
            <span className="text-xs font-semibold text-taupe">
              Current: <strong className="text-espresso font-bold">Week {currentWeek}</strong>
            </span>
          </div>
          <h2 className="section-heading text-xl font-serif">Pregnancy Timeline & Key Milestones</h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-mocha bg-cream px-3.5 py-2 rounded-xl border border-sand">
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Completed</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" /> Active Week</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sand" /> Upcoming</div>
        </div>
      </div>

      {/* Horizontal Stepper Component */}
      <div className="hidden lg:block relative py-6 overflow-x-auto">
        <div className="absolute top-1/2 left-8 right-8 h-1 bg-sand -translate-y-1/2 rounded-full z-0" />
        <motion.div
          className="absolute top-1/2 left-8 h-1 bg-gradient-to-r from-emerald-600 via-gold to-espresso -translate-y-1/2 rounded-full z-0"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, (currentWeek / 40) * 94)}%` }}
          transition={{ duration: 1.2, ease: easeOutSoft, delay: 0.3 }}
        />

        <div className="relative z-10 flex items-center justify-between min-w-[760px] px-4">
          {milestones.map((m, idx) => {
            const isCompleted = currentWeek > m.weekNum;
            const isActive = currentWeek >= m.weekNum - 3 && currentWeek <= m.weekNum + 2;
            const IconComponent = m.icon;

            return (
              <ScrollReveal key={m.id} delay={idx * 0.06} direction="up">
                <div
                  onClick={() => setSelectedMilestone(m)}
                  className="flex flex-col items-center group cursor-pointer"
                >
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm ${
                      isActive
                        ? 'bg-espresso text-white ring-4 ring-gold-light/50 scale-110'
                        : isCompleted
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white text-taupe border border-sand group-hover:border-gold'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <IconComponent className="w-4 h-4" />}
                  </div>

                  <div className="text-center mt-2">
                    <span className="text-[10px] font-bold text-gold-dark bg-amber-50 px-2 py-0.5 rounded-md inline-block mb-0.5 border border-amber-200/60">
                      {m.weekRange}
                    </span>
                    <p className="text-xs font-semibold text-espresso truncate max-w-[95px]">{m.title}</p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Stepper */}
      <div className="lg:hidden space-y-3 relative pl-4 border-l-2 border-sand ml-2">
        {milestones.map((m) => {
          const isCompleted = currentWeek > m.weekNum;
          const isActive = currentWeek >= m.weekNum - 3 && currentWeek <= m.weekNum + 2;
          const IconComponent = m.icon;

          return (
            <div
              key={m.id}
              onClick={() => setSelectedMilestone(m)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                isActive
                  ? 'bg-amber-50/60 border-gold shadow-xs'
                  : isCompleted
                  ? 'bg-emerald-50/50 border-emerald-200 text-espresso'
                  : 'bg-white border-sand text-mocha'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    isActive
                      ? 'bg-espresso text-white'
                      : isCompleted
                      ? 'bg-emerald-700 text-white'
                      : 'bg-cream text-taupe'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-espresso truncate">{m.title}</span>
                    <span className="text-[10px] font-bold text-gold-dark bg-cream px-1.5 py-0.5 rounded-md border border-sand flex-shrink-0">
                      {m.weekRange}
                    </span>
                  </div>
                  <p className="text-[11px] text-mocha truncate">{m.desc}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-taupe flex-shrink-0" />
            </div>
          );
        })}
      </div>

      {/* Selected Milestone Detail Box */}
      <AnimatePresence mode="wait">
        {selectedMilestone && (
          <motion.div
            key={selectedMilestone.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: easeOutSoft }}
            className="bg-cream p-4 rounded-2xl border border-sand flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-espresso text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                {React.createElement(selectedMilestone.icon, { className: 'w-5 h-5' })}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm font-semibold text-espresso">{selectedMilestone.title}</h4>
                  <span className="text-xs font-bold text-gold-dark bg-white px-2 py-0.5 rounded-md border border-sand">
                    {selectedMilestone.weekRange}
                  </span>
                </div>
                <p className="text-xs text-mocha mt-1 leading-relaxed">{selectedMilestone.desc}</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedMilestone(null)}
              className="text-xs text-taupe hover:text-espresso font-semibold px-2 py-1 flex-shrink-0"
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
