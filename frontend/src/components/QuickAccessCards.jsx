import React from 'react';
import { motion } from 'framer-motion';
import { useWellness } from '../context/WellnessContext';
import { Brain, BookOpen, HeartPulse, Lock, ArrowRight, Activity, ShieldCheck } from 'lucide-react';

const CARDS = [
  {
    key: 'wellness-mental',
    num: '01',
    icon: Brain,
    title: 'Mental Check-In',
    actionLabel: 'Reflect Now',
    tag: 'Mood & Stress',
    iconBg: 'bg-amber-100/60 text-amber-900',
    getDesc: (checkins) => checkins.length > 0 ? `${checkins.length} reflections recorded` : 'Daily mood & emotional reflection',
  },
  {
    key: 'wellness-symptom',
    num: '02',
    icon: HeartPulse,
    title: 'Symptom Tracker',
    actionLabel: 'Log Symptoms',
    tag: 'Physical Health',
    iconBg: 'bg-rose-100/60 text-rose-900',
    getDesc: (_, logs) => logs.length > 0 ? `${logs.length} symptoms logged` : 'Track physical comfort & severity',
  },
  {
    key: 'wellness-journal',
    num: '03',
    icon: BookOpen,
    title: 'Private Journal',
    actionLabel: 'Write Entry',
    tag: 'Encrypted Diary',
    iconBg: 'bg-emerald-100/60 text-emerald-900',
    getDesc: (_, __, entries) => `🔒 ${entries.length} private entries`,
    hasLock: true,
  },
];

export const QuickAccessCards = ({ onNavigateTab }) => {
  const { mentalCheckins, symptomLogs, journalEntries } = useWellness();

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[rgba(212,196,180,0.4)]">
        <div>
          <span className="eyebrow-label">Daily Actions</span>
          <h2 className="section-heading text-2xl font-serif mt-0.5">
            Quick <em>Access</em> & Trackers
          </h2>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--taupe)] font-medium">
          <ShieldCheck className="w-4 h-4 text-[var(--sage)]" />
          <span>Encrypted & Local</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CARDS.map((card) => {
          const Icon = card.icon;
          const desc = card.getDesc(mentalCheckins, symptomLogs, journalEntries);

          return (
            <motion.div
              key={card.key}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onNavigateTab?.(card.key)}
              className="peaceful-card peaceful-card-interactive p-6 cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[rgba(212,196,180,0.35)] mb-4">
                  <span className="text-[11px] font-mono font-bold text-[var(--gold-dark)]">{card.num}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#f7eedf] text-[#8c5e38] border border-[rgba(201,159,126,0.3)]">
                    {card.tag}
                  </span>
                </div>

                <div className={`w-11 h-11 rounded-2xl ${card.iconBg} flex items-center justify-center mb-4 transition-transform group-hover:scale-105 shadow-xs`}>
                  <Icon className="w-5.5 h-5.5" />
                </div>

                <h3 className="text-lg font-serif font-semibold text-[var(--espresso)] mb-1 group-hover:text-[var(--gold-dark)] transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-[var(--mocha)] leading-relaxed">{desc}</p>
              </div>

              <div className="pt-5 mt-4 border-t border-[rgba(212,196,180,0.35)] flex items-center justify-between text-xs font-bold text-[var(--espresso)]">
                <span>{card.actionLabel}</span>
                <div className="w-8 h-8 rounded-full bg-[var(--cream)] border border-[rgba(212,196,180,0.5)] flex items-center justify-center transition-all group-hover:bg-[var(--gold-dark)] group-hover:text-white">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

