import React from 'react';
import { motion } from 'framer-motion';
import { StaggerContainer, StaggerItem } from '../components/motion';
import { WellnessWidget } from '../components/WellnessWidget';
import { QuickAccessCards } from '../components/QuickAccessCards';
import { AppointmentCard } from '../components/AppointmentCard';
import { ChecklistCard } from '../components/ChecklistCard';
import { PregnancyTimeline } from '../components/PregnancyTimeline';
import { UnsplashGallerySection } from '../components/UnsplashGallerySection';
import { useUser } from '../context/UserContext';
import { useApi } from '../hooks/useApi';
import { useAsyncData } from '../hooks/useAsyncData';
import { Heart, Baby, Sparkles, Activity } from 'lucide-react';
import { ApiImage } from '../components/ApiImage';

const getTimeContext = () => {
  const h = new Date().getHours();
  if (h < 6)  return { label: 'Good night' };
  if (h < 12) return { label: 'Good morning' };
  if (h < 17) return { label: 'Good afternoon' };
  return        { label: 'Good evening' };
};

const MARQUEE_ITEMS = [
  { text: 'Every breath nourishes you and your baby', accent: '❤' },
  { text: 'You are stronger than you know', accent: '✦' },
  { text: 'Trust your body — it knows the way', accent: '❤' },
  { text: 'Rest is sacred maternal care', accent: '✦' },
  { text: 'Growing life is the ultimate art form', accent: '❤' },
  { text: 'Your instincts are your greatest guide', accent: '✦' },
];

const FALLBACK_WEEK = {
  week: 16, trimester: 2, babySize: 'Avocado',
  babyDevelopment: 'Eyes can make slow movements behind closed eyelids. Muscles in back and neck strengthen.',
  lengthCm: '11.6', weightG: '100.0', milestoneTag: 'First Flutters',
};

export const HomeDashboard = ({ onNavigateToJourney, onNavigateTab }) => {
  const { user } = useUser();
  const api = useApi();
  const currentWeek = user.computedWeek || 16;
  const timeCtx = getTimeContext();
  const firstName = (user?.name || 'Amara').split(' ')[0];

  const { data: apiWeekData } = useAsyncData(
    () => api.getPregnancyWeek(currentWeek),
    { fallback: FALLBACK_WEEK, deps: [currentWeek], cacheKey: `mh_week_${currentWeek}` }
  );

  const weekData = apiWeekData || FALLBACK_WEEK;
  const progressPct = Math.round((currentWeek / 40) * 100);
  const weeksLeft = 40 - currentWeek;
  const trimester = weekData.trimester || (currentWeek <= 12 ? 1 : currentWeek <= 27 ? 2 : 3);

  return (
    <div className="space-y-8">

      {/* ══════════════════════════════════════════════════════════════════
          HERO BANNER (With strict 280px height bounds on right image box!)
          ══════════════════════════════════════════════════════════════════ */}
      <section className="hero-banner-container">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

          {/* Left Column: Greeting & Gestational Progress */}
          <div className="lg:col-span-7 space-y-5">

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-semibold text-white border border-white/20">
                Week {currentWeek} of 40
              </span>
              <span className="px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-semibold text-white border border-white/20">
                Trimester {trimester}
              </span>
              {weekData.milestoneTag && (
                <span className="px-3 py-1 bg-amber-500/20 backdrop-blur-md rounded-full text-xs font-semibold text-amber-200 border border-amber-300/30 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  {weekData.milestoneTag}
                </span>
              )}
            </div>

            {/* Title */}
            <div>
              <h1 className="display-title text-white text-3xl sm:text-5xl font-light leading-tight">
                {timeCtx.label},{' '}
                <em className="italic text-amber-200 font-serif">{firstName}</em>.
              </h1>
              <p className="text-sm font-light text-white/90 leading-relaxed max-w-xl mt-2">
                Baby is the size of an <strong className="text-amber-200 font-serif italic text-base">{weekData.babySize}</strong>. {weekData.babyDevelopment}
              </p>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-2xl bg-white/10 border border-white/15">
                <span className="text-[10px] uppercase tracking-widest font-bold text-amber-200 block mb-0.5">Length</span>
                <span className="text-base font-bold text-white">{weekData.lengthCm} cm</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 border border-white/15">
                <span className="text-[10px] uppercase tracking-widest font-bold text-amber-200 block mb-0.5">Weight</span>
                <span className="text-base font-bold text-white">{weekData.weightG} g</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 border border-white/15">
                <span className="text-[10px] uppercase tracking-widest font-bold text-amber-200 block mb-0.5">Remaining</span>
                <span className="text-base font-bold text-white">{weeksLeft} wks</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs text-white/90">
                <span className="flex items-center gap-1.5 font-semibold"><Activity className="w-3.5 h-3.5 text-amber-300" /> Pregnancy Progress</span>
                <span className="text-amber-200 font-bold">{progressPct}%</span>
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

            {/* Action CTAs */}
            <div className="flex items-center gap-3 pt-2 flex-wrap">
              <button onClick={onNavigateToJourney} className="btn-peaceful-gold">
                <Baby className="w-4 h-4" />
                Explore Week {currentWeek}
              </button>
              <button onClick={() => onNavigateTab?.('wellness-mental')} className="btn-peaceful-ghost">
                <Heart className="w-4 h-4" />
                Daily Reflection
              </button>
            </div>
          </div>

          {/* Right Column: Baby Image Preview Box (Fixed 280px height bounds!) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="hero-image-box">
              <ApiImage
                query={`pregnancy week ${currentWeek} baby feet`}
                alt={`Week ${currentWeek} illustration`}
                className="w-full h-full object-cover"
                fallbackGradient="from-espresso to-mocha"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1c1614] via-transparent to-transparent opacity-85 pointer-events-none" />
              <div className="absolute bottom-3 left-3 right-3 text-center text-white z-10">
                <p className="text-xs font-serif italic text-amber-200">{weekData.babySize}</p>
                <p className="text-[10px] text-white/80">Week {currentWeek} Illustration</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          AFFIRMATIONS MARQUEE STRIP
          ══════════════════════════════════════════════════════════════════ */}
      <div className="marquee-container shadow-sm">
        <div className="marquee-content">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <div key={i} className="flex items-center gap-3 text-xs font-light text-[#f9f5f0]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c99f7e]" />
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>{item.text}</span>
              <span className="text-amber-300">{item.accent}</span>
            </div>
          ))}
        </div>
      </div>

      <StaggerContainer staggerDelay={0.1} className="space-y-8">

        {/* ── Wellness & Vitality Scores ──────────────────────────────────── */}
        <StaggerItem>
          <WellnessWidget onNavigateTab={onNavigateTab} />
        </StaggerItem>

        {/* ── Daily Action Cards ──────────────────────────────────────────── */}
        <StaggerItem>
          <QuickAccessCards onNavigateTab={onNavigateTab} />
        </StaggerItem>

        {/* ── Appointments & Checklist Grid ───────────────────────────────── */}
        <StaggerItem className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AppointmentCard />
          <ChecklistCard />
        </StaggerItem>

        {/* ── Pregnancy Timeline ─────────────────────────────────────────── */}
        <StaggerItem>
          <PregnancyTimeline />
        </StaggerItem>

        {/* ── Curated Inspiration Gallery ─────────────────────────────────── */}
        <StaggerItem>
          <div className="peaceful-card p-6 sm:p-8">
            <div className="text-center max-w-md mx-auto mb-6">
              <span className="eyebrow-label">Curated Inspiration</span>
              <h2 className="section-heading text-2xl font-serif mt-1">Wellness Gallery</h2>
              <p className="text-xs text-taupe mt-1">Beautiful imagery for maternal care, self-nurturing and calm.</p>
            </div>
            <UnsplashGallerySection />
          </div>
        </StaggerItem>

      </StaggerContainer>
    </div>
  );
};
