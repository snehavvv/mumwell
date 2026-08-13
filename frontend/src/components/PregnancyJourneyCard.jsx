import React from 'react';
import { useUser } from '../context/UserContext';
import { useApi } from '../hooks/useApi';
import { useAsyncData } from '../hooks/useAsyncData';
import { Sparkles, ArrowRight, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { ApiImage } from './ApiImage';
import { SkeletonJourneyHero } from './SkeletonLoader';

const FALLBACK = {
  week: 16, trimester: 2, babySize: 'Avocado',
  babyDevelopment: 'Baby can now flex arms and legs, and ears are moving into final position. Hearing is developing rapidly.',
  lengthCm: '11.6', weightG: '100', milestoneTag: 'First Flutters',
};

export const PregnancyJourneyCard = ({ onNavigateToJourney }) => {
  const { user } = useUser();
  const api = useApi();
  const currentWeek = user.computedWeek || 16;

  const { data: apiWeekData, loading } = useAsyncData(
    () => api.getPregnancyWeek(currentWeek),
    { fallback: FALLBACK, deps: [currentWeek], cacheKey: `mh_week_${currentWeek}` }
  );

  const weekData = apiWeekData || FALLBACK;
  const progressPct = Math.round((currentWeek / 40) * 100);
  const weeksLeft = 40 - currentWeek;
  const trimester = weekData.trimester || (currentWeek <= 12 ? 1 : currentWeek <= 27 ? 2 : 3);

  if (loading) return <SkeletonJourneyHero />;

  return (
    <div className="relative rounded-3xl overflow-hidden bg-[#2c221e] text-white p-6 sm:p-8 shadow-lg border border-amber-900/20">
      
      {/* Background Accent */}
      <div className="absolute inset-0 opacity-15 pointer-events-none z-0">
        <ApiImage query="serene baby background" alt="" className="w-full h-full object-cover" />
      </div>

      {/* Top Bar: Spaced Badges Slot (Bug 1 & Bug 5 Fix: Flex Container with Gap) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-white/15">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-200">PREGNANCY JOURNAL</span>
          <span className="text-white/40">·</span>
          <span className="text-xs font-semibold text-white/80">Week {currentWeek} of 40</span>
        </div>

        {/* Dedicated Icon/Badge Stack (Bug 1 Fix) */}
        <div className="flex items-center gap-2 z-10">
          <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-white border border-white/20">
            Trimester {trimester}
          </span>
          {weekData.milestoneTag && (
            <span className="px-3 py-1 bg-amber-500/20 backdrop-blur-md rounded-full text-xs font-semibold text-amber-200 border border-amber-300/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-300" />
              {weekData.milestoneTag}
            </span>
          )}
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

        {/* Left Column: Typography & Metrics */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <h2 className="text-2xl sm:text-4xl font-normal text-white display-title leading-tight">
              Baby is the size of an{' '}
              <em className="italic text-amber-200 font-serif">
                {weekData.babySize}
              </em>.
            </h2>
            <p className="text-xs sm:text-sm font-light text-white/90 leading-relaxed mt-2 max-w-lg">
              {weekData.babyDevelopment}
            </p>
          </div>

          {/* Metrics Row (Bug 2 Fix: Flexbox layout with flex-wrap) */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15 flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 mb-0.5">Length</span>
              <span className="text-base font-bold text-white truncate">{weekData.lengthCm} cm</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15 flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 mb-0.5">Weight</span>
              <span className="text-base font-bold text-white truncate">{weekData.weightG} g</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15 flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 mb-0.5">Remaining</span>
              <span className="text-base font-bold text-white truncate">{weeksLeft} wks</span>
            </div>
          </div>

          {/* Progress Bar (Bug 2 Fix: justify-between with flex-shrink-0) */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between gap-2 text-xs text-white/90">
              <span className="flex items-center gap-1.5 font-semibold min-w-0 truncate">
                <Activity className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                <span>Pregnancy Progress</span>
              </span>
              <span className="text-amber-200 font-bold flex-shrink-0 text-right">{progressPct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden p-0.5 border border-white/15">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-200 to-white"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={onNavigateToJourney}
              className="btn-peaceful-gold text-xs px-6 py-2.5"
            >
              Explore Week {currentWeek}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Image Preview */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-xs rounded-2xl overflow-hidden border border-white/20 shadow-xl bg-white/5 aspect-square">
            <ApiImage
              query={`pregnancy week ${currentWeek} baby`}
              alt={`Week ${currentWeek}`}
              className="w-full h-full object-cover"
              fallbackGradient="from-espresso to-mocha"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2c221e] via-transparent to-transparent opacity-85" />
            <div className="absolute bottom-3 left-3 right-3 text-center text-white">
              <p className="text-xs font-serif italic text-amber-200">{weekData.babySize}</p>
              <p className="text-[10px] text-white/80">Gestational Week {currentWeek}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
