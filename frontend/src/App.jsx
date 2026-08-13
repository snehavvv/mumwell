import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProvider, useUser } from './context/UserContext';
import { WellnessProvider } from './context/WellnessContext';
import { HeaderNav } from './components/HeaderNav';
import { OnboardingFlow } from './components/OnboardingFlow';
import { HomeDashboard } from './pages/HomeDashboard';
import { JourneyPage } from './pages/JourneyPage';
import { MentalCheckinPage } from './pages/wellness/MentalCheckinPage';
import { JournalPage } from './pages/wellness/JournalPage';
import { NutritionPage } from './pages/wellness/NutritionPage';
import { HydrationPage } from './pages/wellness/HydrationPage';
import { SleepPage } from './pages/wellness/SleepPage';
import { SymptomTrackerPage } from './pages/wellness/SymptomTrackerPage';
import { WellnessAnalyticsPage } from './pages/wellness/WellnessAnalyticsPage';
import { RedFlagPage } from './pages/care/RedFlagPage';
import { WellnessCheckPage } from './pages/care/WellnessCheckPage';
import { AppointmentsPage } from './pages/care/AppointmentsPage';
import { MedicationsPage } from './pages/care/MedicationsPage';
import { VaultPage } from './pages/care/VaultPage';
import { PartnerPage } from './pages/care/PartnerPage';
import { StressReliefPage } from './pages/care/StressReliefPage';
import { AIAssistantPage } from './pages/care/AIAssistantPage';
import { KnowledgeHubPage } from './pages/care/KnowledgeHubPage';
import { PostpartumPage } from './pages/care/PostpartumPage';
import { AccountSettingsPage } from './pages/care/AccountSettingsPage';
import { Heart, ShieldAlert } from 'lucide-react';
import "./App.css"

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

const pageTransition = {
  duration: 0.35,
  ease: [0.16, 1, 0.3, 1],
};

const MainLayout = () => {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPostpartumMode, setIsPostpartumMode] = useState(false);

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard': return <HomeDashboard onNavigateToJourney={() => setActiveTab('journey')} onNavigateTab={setActiveTab} />;
      case 'journey': return <JourneyPage />;
      case 'wellness-mental': return <MentalCheckinPage onBack={() => setActiveTab('dashboard')} />;
      case 'wellness-journal': return <JournalPage onBack={() => setActiveTab('dashboard')} />;
      case 'wellness-nutrition': return <NutritionPage onBack={() => setActiveTab('dashboard')} />;
      case 'wellness-hydration': return <HydrationPage onBack={() => setActiveTab('dashboard')} />;
      case 'wellness-sleep': return <SleepPage onBack={() => setActiveTab('dashboard')} />;
      case 'wellness-symptom': return <SymptomTrackerPage onBack={() => setActiveTab('dashboard')} />;
      case 'analytics': return <WellnessAnalyticsPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-red-flag': return <RedFlagPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-wellness-check': return <WellnessCheckPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-appointments': return <AppointmentsPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-medications': return <MedicationsPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-vault': return <VaultPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-partner': return <PartnerPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-stress-relief': return <StressReliefPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-assistant': return <AIAssistantPage onBack={() => setActiveTab('dashboard')} onNavigateToRedFlag={() => setActiveTab('care-red-flag')} />;
      case 'care-knowledge': return <KnowledgeHubPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-postpartum': return <PostpartumPage onBack={() => setActiveTab('dashboard')} />;
      case 'care-account': return <AccountSettingsPage onBack={() => setActiveTab('dashboard')} />;
      default: return <HomeDashboard onNavigateToJourney={() => setActiveTab('journey')} onNavigateTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-parchment-canvas flex flex-col antialiased relative">

      {/* Onboarding Flow */}
      <OnboardingFlow isOpen={!user.isOnboarded || isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      {/* Editorial Navigation */}
      <HeaderNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isPostpartumMode={isPostpartumMode}
        setIsPostpartumMode={setIsPostpartumMode}
      />

      {/* Main Content View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={pageTransition}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Kinfolk x Pentagram Style Publication Footer */}
      <footer className="mt-20 bg-[var(--espresso)] text-[var(--parchment)] relative z-10 border-t border-[var(--paper-border-dark)]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12">

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">

            {/* Brand Column */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--terracotta)] text-white flex items-center justify-center">
                  <Heart className="w-5 h-5 fill-white" />
                </div>
                <span className="font-serif text-2xl font-normal text-white">MumHealth</span>
              </div>
              <p className="text-xs text-white/70 font-light max-w-sm leading-relaxed">
                A human-centered maternal wellness journal combining ML clinical risk triage with daily emotional reflections and self-care tracking.
              </p>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3 space-y-2 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--terracotta)]">Publication</div>
              <ul className="space-y-1.5 text-white/70">
                <li><button onClick={() => setActiveTab('dashboard')} className="hover:text-white">Dashboard</button></li>
                <li><button onClick={() => setActiveTab('journey')} className="hover:text-white">40-Week Journey</button></li>
                <li><button onClick={() => setActiveTab('analytics')} className="hover:text-white">Analytics</button></li>
                <li><button onClick={() => setActiveTab('care-red-flag')} className="hover:text-white">Red-Flag Safety</button></li>
              </ul>
            </div>

            {/* Disclaimer Column */}
            <div className="md:col-span-4 space-y-3">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--terracotta)]">Clinical Notice</div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-2 text-xs text-white/70">
                <ShieldAlert className="w-4 h-4 text-[var(--terracotta)] flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  Educational decision support tool. Does not replace professional medical diagnosis or clinical consultation.
                </span>
              </div>
            </div>

          </div>

          {/* Bottom Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/40 gap-4">
            <div>MumHealth Journal · Issue 2026 · Machine Learning for Social Good</div>
            <div className="font-mono">v1.0 · Encryption at Rest Enabled</div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <UserProvider>
      <WellnessProvider>
        <MainLayout />
      </WellnessProvider>
    </UserProvider>
  );
}
