import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../context/UserContext';
import { useWellness } from '../context/WellnessContext';
import { Smile, Utensils, Droplets, ArrowRight, Zap, TrendingUp } from 'lucide-react';
import { AnimatedProgress, AnimatedRing, AnimatedCounter } from './motion';

export const WellnessWidget = ({ onNavigateTab }) => {
  const { wellnessScores } = useUser();
  const { nutritionScore, hydrationMl, hydrationTarget, addHydration } = useWellness();

  const mentalScore = wellnessScores.mentalScore || 88;
  const hydrationPct = Math.min(100, Math.round((hydrationMl / hydrationTarget) * 100));

  return (
    <div className="space-y-6">
      
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-3 border-b border-[rgba(212,196,180,0.4)] gap-2">
        <div>
          <span className="eyebrow-label">Clinical Vitality</span>
          <h2 className="section-heading text-2xl font-serif mt-0.5">
            Wellness <em>&amp; Vitality</em>
          </h2>
        </div>
        <button
          onClick={() => onNavigateTab?.('analytics')}
          className="text-xs font-bold uppercase tracking-wider text-[var(--gold-dark)] flex items-center gap-1 hover:text-[var(--espresso)] transition-colors"
        >
          Detailed Analytics <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2:1 Asymmetric Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Featured Left Card: Mental Wellness */}
        <div
          onClick={() => onNavigateTab?.('wellness-mental')}
          className="lg:col-span-7 peaceful-card peaceful-card-interactive p-6 sm:p-7 cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between pb-4 border-b border-[rgba(212,196,180,0.35)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#fbf0ec] text-[var(--terracotta)] flex items-center justify-center border border-[rgba(196,113,90,0.25)] shadow-xs">
                <Smile className="w-5 h-5" />
              </div>
              <div>
                <span className="eyebrow-label">Mental Index</span>
                <h3 className="text-lg font-serif font-semibold text-[var(--espresso)] group-hover:text-[var(--gold-dark)] transition-colors">Mental Wellness</h3>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#edf3ef] text-[#435b4b] border border-[rgba(124,144,130,0.3)] shadow-xs">
              Calm &amp; Balanced
            </span>
          </div>

          <div className="py-6 flex items-center gap-6">
            <AnimatedRing value={mentalScore} size={76} strokeWidth={6} trackColor="rgba(212, 196, 180, 0.35)" color="var(--terracotta)">
              <Smile className="w-6 h-6 text-[var(--terracotta)]" />
            </AnimatedRing>
            <div>
              <div className="flex items-baseline gap-2">
                <AnimatedCounter value={mentalScore} suffix="%" className="text-4xl font-normal font-serif text-[var(--espresso)]" />
                <span className="text-xs text-[var(--sage)] font-bold flex items-center gap-0.5">
                  <TrendingUp className="w-3.5 h-3.5" /> Optimal
                </span>
              </div>
              <p className="text-xs text-[var(--mocha)] mt-1 max-w-xs leading-relaxed">
                Mindfulness &amp; emotional reflection index optimal. Keep tracking daily self-care notes.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[rgba(212,196,180,0.35)] flex items-center justify-between text-xs font-bold text-[var(--espresso)]">
            <span>Log Daily Mood</span>
            <div className="w-7 h-7 rounded-full bg-[var(--cream)] border border-[rgba(212,196,180,0.5)] flex items-center justify-center transition-all group-hover:bg-[var(--gold-dark)] group-hover:text-white">
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Secondary Right Stack: Hydration & Nutrition */}
        <div className="lg:col-span-5 space-y-6">

          {/* Hydration Card */}
          <div
            onClick={() => onNavigateTab?.('wellness-hydration')}
            className="peaceful-card peaceful-card-interactive p-5 cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#edf3ef] text-[var(--sage)] flex items-center justify-center border border-[rgba(124,144,130,0.3)] shadow-xs">
                  <Droplets className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="eyebrow-label">Hydration</span>
                  <div className="text-sm font-bold text-[var(--espresso)]">
                    {(hydrationMl / 1000).toFixed(1)}L <span className="text-xs font-normal text-[var(--mocha)]">/ {(hydrationTarget / 1000).toFixed(1)}L</span>
                  </div>
                </div>
              </div>

              <button
                onClick={(e) => { e.stopPropagation(); addHydration(250); }}
                className="px-2.5 py-1 rounded-full text-xs font-bold bg-[var(--sage)] text-white hover:opacity-90 transition-opacity flex items-center gap-1 shadow-xs"
              >
                <Zap className="w-3 h-3" /> +250ml
              </button>
            </div>

            <AnimatedProgress value={hydrationPct} color="from-[var(--sage)] to-[#435b4b]" bgColor="bg-[var(--sand)]" height="h-2" />
            
            <p className="text-[11px] text-[var(--mocha)] mt-2.5 font-medium">
              {hydrationMl >= hydrationTarget
                ? '🎉 Daily hydration target reached!'
                : `${((hydrationTarget - hydrationMl) / 1000).toFixed(1)}L remaining for optimal maternal health.`}
            </p>
          </div>

          {/* Nutrition Card */}
          <div
            onClick={() => onNavigateTab?.('wellness-nutrition')}
            className="peaceful-card peaceful-card-interactive p-5 cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#f7eedf] text-[#8c5e38] flex items-center justify-center border border-[rgba(201,159,126,0.3)] shadow-xs">
                  <Utensils className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="eyebrow-label">Nutrition</span>
                  <div className="text-sm font-bold text-[var(--espresso)]">Folate &amp; Iron Balanced</div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-[#8c5e38] bg-[#f7eedf] px-2.5 py-0.5 rounded-full border border-[rgba(201,159,126,0.3)]">
                {nutritionScore}% Target
              </span>
            </div>

            <AnimatedProgress value={nutritionScore} color="from-[var(--gold-dark)] to-[var(--gold)]" bgColor="bg-[var(--sand)]" height="h-2" />
            <p className="text-[11px] text-[var(--mocha)] mt-2.5 font-medium">Essential greens, whole grains &amp; prenatal vitamins recorded.</p>
          </div>

        </div>
      </div>
    </div>
  );
};
