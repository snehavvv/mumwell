import React from 'react';
import { HeartHandshake, Baby, ShieldAlert, Sparkles, CheckCircle2, Heart, Image as ImageIcon } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { WarningSignsAccordion } from '../../components/WarningSignsAccordion';
import { PhotoGallery } from '../../components/PhotoGallery';

const NEWBORN_BASICS = [
  {
    title: 'Breastfeeding & Latch Comfort',
    desc: 'Feed on demand (8–12 times per 24h). Ensure baby takes a deep latch covering lower areola for skin comfort.',
    badge: 'Lactation Care',
    color: 'bg-rose-50 border-rose-100 text-rose-700',
  },
  {
    title: 'Diaper Wet/Dirty Counts',
    desc: 'Expect 5–6 wet diapers daily by day 5, indicating adequate hydration and milk transfer.',
    badge: 'Hydration Indicator',
    color: 'bg-teal-50 border-teal-100 text-teal-700',
  },
  {
    title: 'Safe Sleep Practices',
    desc: 'Place baby on back on a firm, flat mattress in a clear crib without loose blankets or pillows.',
    badge: 'SIDS Prevention',
    color: 'bg-indigo-50 border-indigo-100 text-indigo-700',
  },
  {
    title: 'Maternal Healing & Rest',
    desc: 'Prioritize physical rest, stay hydrated, and practice gentle pelvic floor recovery with provider clearance.',
    badge: 'Maternal Wellness',
    color: 'bg-purple-50 border-purple-100 text-purple-700',
  },
];

export const PostpartumPage = ({ onBack }) => {
  return (
    <WellnessPageShell
      icon={HeartHandshake}
      title="Mother & Baby — Postpartum Care Mode"
      subtitle="4th Trimester recovery guidance, newborn care basics, photo gallery & expandable warning signs"
      accentColor="rose"
      onBack={onBack}
    >
      <div className="space-y-8">

        {/* Postpartum Header Banner */}
        <div className="bg-gradient-to-r from-rose-500 via-purple-600 to-indigo-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-purple-200/50">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[11px] font-extrabold uppercase tracking-wider">
              Fourth Trimester Recovery Phase
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">Mother & Newborn Recovery Guide</h2>
          <p className="text-xs sm:text-sm text-rose-100 mt-1 max-w-xl leading-relaxed font-medium">
            Congratulations on welcoming your baby! Focus on physical healing, emotional support, gentle nutrition, and peaceful bonding.
          </p>
        </div>

        {/* Newborn Care Basics */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2 font-heading">
              <Baby className="w-5 h-5 text-purple-600" />
              Newborn Care & Lactation Basics
            </h3>
            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
              4th Trimester Evidence Guide
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {NEWBORN_BASICS.map((b, idx) => (
              <div key={idx} className="glass-card rounded-3xl p-5 border-purple-100/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-gray-900 font-heading">{b.title}</h4>
                  <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${b.color}`}>
                    {b.badge}
                  </span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Postpartum Warning Signs Accordion */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2 font-heading">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              Postpartum Warning Signs — Progressive Disclosure
            </h3>
          </div>

          <WarningSignsAccordion />
        </div>

        {/* Maternal & Newborn Serenity Photo Gallery */}
        <div className="space-y-4 pt-2 border-t border-rose-100/60">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2 font-heading">
                <ImageIcon className="w-5 h-5 text-rose-500" />
                Maternal Wellness & Newborn Serenity Gallery
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                High-resolution imagery for calm, inspiration, and postpartum recovery moments
              </p>
            </div>
          </div>

          <PhotoGallery />
        </div>

      </div>
    </WellnessPageShell>
  );
};
