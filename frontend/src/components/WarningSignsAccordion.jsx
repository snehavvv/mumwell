import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, PhoneCall, ShieldAlert, ChevronDown, CheckCircle2,
  Clock, HeartPulse, Stethoscope, Sparkles, HelpCircle, Info
} from 'lucide-react';

const WARNING_CATEGORIES = [
  { id: 'all', label: 'All Warning Signs' },
  { id: 'immediate', label: '🚨 Immediate Emergency' },
  { id: 'urgent', label: '⚠️ Urgent Provider Care' },
  { id: 'mindful', label: '👁️ Mindful Monitoring' },
];

const WARNING_SIGNS_DATA = [
  {
    id: 'sign-1',
    category: 'immediate',
    title: 'Severe Heavy Vaginal Bleeding',
    subtitle: 'Soaking through more than 2 pads per hour for 2 consecutive hours or passing large clots',
    urgency: 'Immediate Emergency',
    badgeColor: 'bg-coral-100 text-rose-700 border-rose-200',
    iconColor: 'bg-rose-500 text-white',
    actionText: 'Call emergency services (112 / 911 / Ambulance) or go to nearest maternity ER immediately.',
    description: 'Postpartum hemorrhage or placenta detachment during pregnancy requires instant medical intervention to control blood loss.',
    whatToDo: [
      'Lie down flat and keep feet slightly elevated.',
      'Do not insert anything internally (no tampons).',
      'Have someone call emergency services immediately.',
    ],
  },
  {
    id: 'sign-2',
    category: 'immediate',
    title: 'Severe Unrelenting Headache with Visual Changes',
    subtitle: 'Splitting headache accompanied by blurred vision, flashing lights, or spots in field of vision',
    urgency: 'Immediate Emergency',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    iconColor: 'bg-purple-600 text-white',
    actionText: 'Urgent evaluation for Preeclampsia / Eclampsia required.',
    description: 'Sudden onset severe headache with vision alterations can indicate hypertensive disorders of pregnancy or postpartum preeclampsia.',
    whatToDo: [
      'Rest in a dark, quiet room.',
      'Check blood pressure if home cuff is available (Systolic ≥ 140 or Diastolic ≥ 90 is elevated).',
      'Seek emergency emergency obstetric evaluation immediately.',
    ],
  },
  {
    id: 'sign-3',
    category: 'urgent',
    title: 'High Fever & Unexplained Chills (≥ 100.4°F / 38°C)',
    subtitle: 'Fever accompanied by foul-smelling vaginal discharge or severe pelvic tenderness',
    urgency: 'Urgent Provider Care',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    iconColor: 'bg-amber-500 text-white',
    actionText: 'Contact your OB/GYN or midwife within 2 hours.',
    description: 'May indicate uterine infection (endometritis), urinary tract infection, or mastitis if breastfeeding.',
    whatToDo: [
      'Take temperature with a digital thermometer.',
      'Drink plenty of fluids and rest.',
      'Call clinic for immediate antibiotic guidance.',
    ],
  },
  {
    id: 'sign-4',
    category: 'urgent',
    title: 'Shortness of Breath, Chest Pain, or Calf Swelling',
    subtitle: 'Difficulty catching breath while resting, localized pain, or redness in one leg',
    urgency: 'Urgent Provider Care',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    iconColor: 'bg-indigo-500 text-white',
    actionText: 'Requires evaluation to rule out Deep Vein Thrombosis (DVT) or Pulmonary Embolism (PE).',
    description: 'Pregnancy and postpartum hypercoagulability increase clot risk. One-sided leg pain or sudden breathlessness needs swift imaging.',
    whatToDo: [
      'Do not massage the affected calf or leg.',
      'Avoid standing for long periods.',
      'Seek immediate urgent care or clinic appointment.',
    ],
  },
  {
    id: 'sign-5',
    category: 'urgent',
    title: 'Overwhelming Sadness, Intrusive Thoughts, or Panic',
    subtitle: 'Feeling unable to care for baby, severe anxiety, or thoughts of self-harm',
    urgency: 'Urgent Mental Healthcare',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    iconColor: 'bg-purple-500 text-white',
    actionText: 'Reach out to maternal mental health hotline or your provider immediately.',
    description: 'Postpartum Depression (PPD) and Anxiety (PPA) are common medical conditions with effective support treatments.',
    whatToDo: [
      'Speak to a trusted loved one or partner.',
      'Call Postpartum Support International (PSI) helpline: 1-800-944-4773.',
      'Contact your healthcare clinician without delay.',
    ],
  },
  {
    id: 'sign-6',
    category: 'mindful',
    title: 'Decreased Fetal Movement (During Pregnancy)',
    subtitle: 'Noticeable reduction in baby’s usual pattern of kicks, rolls, or flutters',
    urgency: 'Mindful Monitoring',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
    iconColor: 'bg-teal-500 text-white',
    actionText: 'Perform kick count check & contact triage if fewer than 10 movements in 2 hours.',
    description: 'Fetal activity is an indicator of baby’s well-being in 2nd and 3rd trimesters.',
    whatToDo: [
      'Drink cold water or fruit juice and lie on your left side.',
      'Focus strictly on movements for 2 hours.',
      'Call hospital triage if kick target is not reached.',
    ],
  },
];

export const WarningSignsAccordion = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedId, setExpandedId] = useState('sign-1');

  const filteredSigns = selectedCategory === 'all'
    ? WARNING_SIGNS_DATA
    : WARNING_SIGNS_DATA.filter((item) => item.category === selectedCategory);

  const toggleAccordion = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-6">
      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {WARNING_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap border ${
              selectedCategory === cat.id
                ? 'bg-[var(--espresso)] text-white border-[var(--espresso)] shadow-xs'
                : 'bg-white text-[var(--mocha)] border-[rgba(212,196,180,0.5)] hover:bg-[var(--cream)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Accordion Cards List */}
      <div className="space-y-3">
        {filteredSigns.map((item, idx) => {
          const isExpanded = expandedId === item.id;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, ease: [0.25, 0.1, 0.25, 1] }}
              className={`rounded-3xl border transition-all overflow-hidden ${
                isExpanded
                  ? 'bg-white border-[rgba(196,113,90,0.4)] shadow-md ring-1 ring-[rgba(196,113,90,0.15)]'
                  : 'bg-white/80 backdrop-blur-md border-[rgba(212,196,180,0.45)] hover:border-[var(--gold)] hover:bg-white'
              }`}
            >
              {/* Card Header (Always Visible) */}
              <button
                onClick={() => toggleAccordion(item.id)}
                className="w-full p-4 sm:p-5 flex items-start justify-between gap-4 text-left focus:outline-none"
              >
                <div className="flex items-start gap-3.5">
                  <div className={`w-10 h-10 rounded-2xl ${item.iconColor} flex items-center justify-center flex-shrink-0 shadow-xs mt-0.5`}>
                    <AlertTriangle className="w-5 h-5 text-white" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full border bg-[#fbf0ec] text-[var(--terracotta)] border-[rgba(196,113,90,0.3)]">
                        {item.urgency}
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-base font-extrabold text-[var(--espresso)] font-heading">
                      {item.title}
                    </h4>
                    <p className="text-xs text-[var(--mocha)] font-medium line-clamp-1">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className={`w-8 h-8 rounded-full bg-[var(--cream)] border border-[rgba(212,196,180,0.5)] flex items-center justify-center text-[var(--mocha)] transition-transform duration-300 flex-shrink-0 ${
                  isExpanded ? 'rotate-180 bg-[#fbf0ec] text-[var(--terracotta)] border-[rgba(196,113,90,0.3)]' : ''
                }`}>
                  <ChevronDown className="w-4 h-4" />
                </div>
              </button>

              {/* Expandable Accordion Body */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pt-2 border-t border-[rgba(212,196,180,0.3)] space-y-4 text-xs text-[var(--mocha)]">

                      {/* Explanation Callout */}
                      <div className="bg-[#fbf0ec]/80 border border-[rgba(196,113,90,0.25)] rounded-2xl p-3.5 flex items-start gap-3">
                        <Info className="w-4.5 h-4.5 text-[var(--terracotta)] flex-shrink-0 mt-0.5" />
                        <p className="leading-relaxed font-medium text-[var(--espresso)]">
                          {item.description}
                        </p>
                      </div>

                      {/* Recommended Steps */}
                      <div className="space-y-2">
                        <div className="font-extrabold text-[var(--espresso)] flex items-center gap-1.5 text-xs">
                          <CheckCircle2 className="w-4 h-4 text-[var(--sage)]" /> Recommended Action Steps:
                        </div>
                        <ul className="space-y-1.5 pl-6 list-disc text-[var(--mocha)]">
                          {item.whatToDo.map((step, sIdx) => (
                            <li key={sIdx} className="leading-relaxed font-medium">
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Immediate Provider Trigger */}
                      <div className="bg-[var(--espresso)] text-white rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[var(--terracotta)] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                            <PhoneCall className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold">{item.actionText}</div>
                            <div className="text-[10px] text-white/70">Always trust your instincts. Care is available 24/7.</div>
                          </div>
                        </div>

                        <a
                          href="tel:911"
                          className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[var(--terracotta)] hover:bg-[#b05f4a] text-white text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5 flex-shrink-0 shadow-xs"
                        >
                          <PhoneCall className="w-3.5 h-3.5" /> Call Emergency
                        </a>
                      </div>

                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
