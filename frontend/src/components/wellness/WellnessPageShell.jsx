import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { FadeIn } from '../motion';

export const WellnessPageShell = ({
  title,
  subtitle,
  icon: Icon,
  badgeText = 'Wellness Tracker',
  onBack,
  children,
  headerGradient = 'linear-gradient(135deg, #1c1614 0%, #2c221e 50%, #3d2b1f 100%)',
}) => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Navigation Back Action */}
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full border transition-all hover:bg-[var(--sand)] hover:scale-[1.02]"
          style={{ background: 'var(--cream)', color: 'var(--espresso)', borderColor: 'rgba(212,196,180,0.5)' }}
        >
          <ArrowLeft className="w-4 h-4 text-[var(--gold-dark)]" />
          Back to Dashboard
        </button>
      )}

      {/* Hero Shell Header */}
      <FadeIn>
        <div
          className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl border border-[rgba(255,255,255,0.15)]"
          style={{ background: headerGradient }}
        >
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider text-[var(--gold-light)] border border-white/20 shadow-xs">
                  {badgeText}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-light display-title text-white flex items-center gap-3">
                {Icon && <Icon className="w-8 h-8 text-[var(--gold-light)] inline-block" />}
                {title}
              </h1>
              {subtitle && (
                <p className="text-white/90 text-xs sm:text-sm font-light max-w-xl leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Main Page Content */}
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
};
