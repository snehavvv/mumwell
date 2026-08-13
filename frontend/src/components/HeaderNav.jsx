import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../context/UserContext';
import {
  Heart, Settings, LayoutDashboard, Compass, BarChart2,
  Brain, BookOpen, Utensils, Droplets, Moon, Activity, ChevronDown, X, Menu,
  HeartPulse, Calendar, Pill, FolderLock, Users, Wind, Bot,
  HeartHandshake, AlertTriangle,
} from 'lucide-react';

const WELLNESS_ITEMS = [
  { key: 'wellness-mental',    label: 'Mental Check-In',    icon: Brain,    desc: 'Mood & emotional tracking' },
  { key: 'wellness-journal',   label: 'Wellness Journal',   icon: BookOpen, desc: 'Encrypted pregnancy diary' },
  { key: 'wellness-nutrition', label: 'Nutrition Tracker',  icon: Utensils, desc: 'Meal planner & vitamins' },
  { key: 'wellness-hydration', label: 'Hydration Tracker',  icon: Droplets, desc: 'Water glass & daily goals' },
  { key: 'wellness-sleep',     label: 'Sleep Tracker',      icon: Moon,     desc: 'Rest quality & night log' },
  { key: 'wellness-symptom',   label: 'Symptom Tracker',    icon: Activity, desc: 'Physical symptoms & severity' },
];

const CARE_ITEMS = [
  { key: 'care-wellness-check', label: 'Wellness Check (AI)', icon: HeartPulse,     desc: 'ML risk triage screening' },
  { key: 'care-appointments',   label: 'Appointments',        icon: Calendar,       desc: 'Schedule & reminders' },
  { key: 'care-medications',    label: 'Medications',         icon: Pill,           desc: 'Prenatal vitamins & dosage' },
  { key: 'care-vault',          label: 'Report Vault',        icon: FolderLock,     desc: 'Secure scan storage' },
  { key: 'care-partner',        label: 'Partner Mode',        icon: Users,          desc: 'Shared partner guidance' },
  { key: 'care-stress-relief',  label: 'Stress Relief',       icon: Wind,           desc: 'Breathing & calming audio' },
  { key: 'care-assistant',      label: 'AI Assistant',        icon: Bot,            desc: '24/7 maternal Q&A' },
  { key: 'care-knowledge',      label: 'Knowledge Hub',       icon: BookOpen,       desc: 'Evidence-based guides' },
  { key: 'care-postpartum',     label: 'Postpartum Care',     icon: HeartHandshake, desc: '4th Trimester recovery' },
  { key: 'care-account',        label: 'Account',             icon: Settings,       desc: 'Data export & privacy' },
];

export const HeaderNav = ({ activeTab, setActiveTab, onOpenSettings, isPostpartumMode, setIsPostpartumMode }) => {
  const { user } = useUser();
  const [wellnessOpen, setWellnessOpen] = useState(false);
  const [careOpen, setCareOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const wellnessRef = useRef(null);
  const careRef = useRef(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    const fn = (e) => {
      if (wellnessRef.current && !wellnessRef.current.contains(e.target)) setWellnessOpen(false);
      if (careRef.current && !careRef.current.contains(e.target)) setCareOpen(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const go = (key) => {
    setActiveTab(key);
    setWellnessOpen(false);
    setCareOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-3 z-[300] max-w-7xl mx-auto px-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl px-5 py-3 flex items-center justify-between gap-4 transition-all duration-300"
        style={{
          background: scrolled ? 'rgba(253, 251, 247, 0.95)' : 'rgba(253, 251, 247, 0.82)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(212, 196, 180, 0.35)',
          boxShadow: scrolled ? '0 8px 30px rgba(44, 34, 30, 0.08)' : '0 2px 12px rgba(44, 34, 30, 0.04)',
        }}
      >
        {/* Brand Logo */}
        <button onClick={() => go('dashboard')} className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl flex items-center justify-center shadow-sm"
            style={{ background: 'linear-gradient(135deg, var(--espresso), var(--mocha))' }}>
            <Heart className="w-4 h-4 text-white fill-white" />
          </div>
          <div className="text-left">
            <span className="font-semibold text-lg tracking-tight block leading-none"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--espresso)' }}>
              MumHealth
            </span>
            <span className="text-[10px] font-medium" style={{ color: 'var(--taupe)', letterSpacing: '0.06em' }}>
              {user.name ? `Hello, ${user.name.split(' ')[0]}` : 'Maternal Wellness'}
            </span>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-black/5 border border-black/5">
          <NavItem active={activeTab === 'dashboard'} onClick={() => go('dashboard')} label="Dashboard" />
          <NavItem active={activeTab === 'journey'} onClick={() => go('journey')} label="40-Week Journey" />
          <NavItem active={activeTab === 'analytics'} onClick={() => go('analytics')} label="Analytics" />

          {/* Wellness Dropdown */}
          <div ref={wellnessRef} className="relative">
            <NavItem
              active={WELLNESS_ITEMS.some((i) => i.key === activeTab)}
              onClick={() => { setWellnessOpen((o) => !o); setCareOpen(false); }}
              label="Wellness"
              chevron
              chevronOpen={wellnessOpen}
            />
            <AnimatePresence>
              {wellnessOpen && (
                <DropdownMenu items={WELLNESS_ITEMS} activeTab={activeTab} go={go} title="Daily Trackers" />
              )}
            </AnimatePresence>
          </div>

          {/* Care Dropdown */}
          <div ref={careRef} className="relative">
            <NavItem
              active={CARE_ITEMS.some((i) => i.key === activeTab)}
              onClick={() => { setCareOpen((o) => !o); setWellnessOpen(false); }}
              label="Care & Safety"
              chevron
              chevronOpen={careOpen}
            />
            <AnimatePresence>
              {careOpen && (
                <DropdownMenu items={CARE_ITEMS} activeTab={activeTab} go={go} title="Clinical Care" align="right" />
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => go('care-red-flag')}
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all"
            style={{
              background: activeTab === 'care-red-flag' ? 'var(--terracotta)' : 'rgba(196,113,90,0.10)',
              color: activeTab === 'care-red-flag' ? '#ffffff' : 'var(--terracotta)',
              border: '1px solid rgba(196,113,90,0.25)',
            }}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Safety Check
          </motion.button>

          <button
            onClick={() => setIsPostpartumMode(!isPostpartumMode)}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border"
            style={{ borderColor: 'rgba(212,196,180,0.40)', color: 'var(--mocha)' }}
          >
            <span className="text-[11px]">4th Trimester</span>
            <div className="w-7 h-4 rounded-full p-0.5 transition-colors"
              style={{ background: isPostpartumMode ? 'var(--lavender)' : 'var(--sand)' }}>
              <motion.div
                animate={{ x: isPostpartumMode ? 12 : 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="w-3 h-3 rounded-full bg-white shadow-xs"
              />
            </div>
          </button>

          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={onOpenSettings}
            className="w-9 h-9 rounded-xl flex items-center justify-center border transition-colors"
            style={{ background: 'var(--cream)', color: 'var(--mocha)', borderColor: 'rgba(212,196,180,0.40)' }}
            title="Profile & Settings"
          >
            <Settings className="w-4 h-4" />
          </motion.button>

          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center border"
            style={{ background: 'var(--sand)', color: 'var(--espresso)', borderColor: 'rgba(212,196,180,0.40)' }}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 lg:hidden z-[250] bg-black/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              className="fixed top-0 right-0 bottom-0 w-80 z-[260] bg-[#fdfbf7] border-l border-sand p-6 overflow-y-auto space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-espresso">
                    <Heart className="w-4 h-4 text-white fill-white" />
                  </div>
                  <span className="font-semibold text-base font-display" style={{ color: 'var(--espresso)' }}>MumHealth</span>
                </div>
                <button onClick={() => setMobileOpen(false)} className="w-8 h-8 rounded-full bg-sand flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                <div className="eyebrow-label mb-2">Navigation</div>
                {[
                  { key: 'dashboard', label: 'Home Dashboard', icon: LayoutDashboard },
                  { key: 'journey',   label: '40-Week Journey', icon: Compass },
                  { key: 'analytics', label: 'Wellness Analytics', icon: BarChart2 },
                ].map(({ key, label, icon: Icon }) => (
                  <button key={key} onClick={() => go(key)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-all"
                    style={{
                      background: activeTab === key ? 'rgba(201,159,126,0.15)' : 'transparent',
                      color: activeTab === key ? 'var(--espresso)' : 'var(--mocha)',
                    }}>
                    <Icon className="w-4 h-4" /> {label}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

const NavItem = ({ active, onClick, label, chevron, chevronOpen }) => (
  <button
    onClick={onClick}
    className="relative flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all"
    style={{ color: active ? 'var(--espresso)' : 'var(--mocha)' }}
  >
    {active && (
      <motion.div
        layoutId="activeNavTab"
        className="absolute inset-0 rounded-xl bg-white shadow-xs border border-black/5"
        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
      />
    )}
    <span className="relative z-10 flex items-center gap-1 text-[11px]">
      {label}
      {chevron && (
        <ChevronDown className="w-3 h-3 transition-transform duration-200" style={{ transform: chevronOpen ? 'rotate(180deg)' : 'none' }} />
      )}
    </span>
  </button>
);

const DropdownMenu = ({ items, activeTab, go, title, align = 'left' }) => (
  <motion.div
    initial={{ opacity: 0, y: 8, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: 4, scale: 0.98 }}
    transition={{ duration: 0.2 }}
    className="absolute top-full mt-2 w-60 rounded-2xl overflow-hidden bg-white/95 backdrop-blur-xl border border-sand shadow-lg p-2 z-50"
    style={{ left: align === 'left' ? 0 : 'auto', right: align === 'right' ? 0 : 'auto' }}
  >
    <div className="px-3 py-1.5 mb-1 border-b border-sand/60">
      <span className="eyebrow-label">{title}</span>
    </div>
    {items.map((item) => {
      const Icon = item.icon;
      return (
        <button
          key={item.key}
          onClick={() => go(item.key)}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors hover:bg-amber-50/60"
          style={{ background: activeTab === item.key ? 'rgba(201,159,126,0.12)' : 'transparent' }}
        >
          <div className="w-6 h-6 rounded-lg bg-amber-100/50 flex items-center justify-center flex-shrink-0">
            <Icon className="w-3.5 h-3.5 text-amber-900" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-espresso">{item.label}</div>
            <div className="text-[10px] text-taupe truncate">{item.desc}</div>
          </div>
        </button>
      );
    })}
  </motion.div>
);
