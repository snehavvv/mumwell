import React, { useState } from 'react';
import { Users, Share2, CheckCircle2, Heart, Sparkles, Copy, Check } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { useUser } from '../../context/UserContext';
import { useApi } from '../../hooks/useApi';
import { useAsyncData } from '../../hooks/useAsyncData';
import { StaggerContainer, StaggerItem, HoverCard, SkeletonTransition } from '../../components/motion';
import { SkeletonCard } from '../../components/SkeletonLoader';

const FALLBACK_TIPS = [
  {
    title: 'Hydration & Snack Check',
    desc: 'Keep her favorite water bottle refilled and have nutrient-dense snacks (nuts, fruit, whole grain crackers) close by.',
  },
  {
    title: 'Evening Lower Back & Foot Massage',
    desc: 'Offer a gentle 10-minute foot or lower back massage with warm lavender lotion to relieve muscle strain.',
  },
  {
    title: 'Take Over Heavy Household Chores',
    desc: 'Handle laundry carrying, vacuuming, and groceries so she can rest her feet.',
  },
  {
    title: 'Emotional Support Check-In',
    desc: 'Ask: "How are you feeling today, and what is one thing I can do to make your day easier?"',
  },
];

export const PartnerPage = ({ onBack }) => {
  const { user } = useUser();
  const api = useApi();
  const [copied, setCopied] = useState(false);
  const [inviteCode] = useState(() => `MUM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`);

  const { data: tipsResponse, loading } = useAsyncData(
    () => api.getPartnerTips(user.id),
    { fallback: { tips: FALLBACK_TIPS, personalized: false }, cacheKey: 'mh_partner_tips' }
  );

  const tips = tipsResponse?.tips || FALLBACK_TIPS;
  const isPersonalized = tipsResponse?.personalized;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <WellnessPageShell
      icon={Users}
      title="Partner & Family Support Mode"
      subtitle="Invite your partner or family member for a read-only wellness overview and daily support tips"
      accentColor="rose"
      onBack={onBack}
    >
      <div className="space-y-6">

        {/* Partner Invite Card */}
        <div className="glass-card rounded-3xl p-6 border-rose-100/80 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                Read-Only Access Code
              </span>
              <h3 className="text-base font-extrabold text-gray-900 mt-1">Invite Your Partner</h3>
            </div>
            <Share2 className="w-5 h-5 text-rose-500" />
          </div>

          <p className="text-xs text-gray-600 leading-relaxed">
            Your partner can view your active week status, upcoming appointment dates, and daily wellness support goals without accessing private journal notes.
          </p>

          <div className="flex items-center gap-3 bg-rose-50/70 p-3.5 rounded-2xl border border-rose-200">
            <span className="text-lg font-black tracking-widest text-rose-800 font-mono">{inviteCode}</span>
            <button
              onClick={handleCopyCode}
              className="ml-auto flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-colors"
            >
              {copied ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy Code</>}
            </button>
          </div>
        </div>

        {/* Daily "How Can I Support Her Today?" Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-rose-500" />
              How Can I Support Her Today?
            </h3>
            <span className="text-xs text-rose-600 font-bold bg-rose-50 px-3 py-1 rounded-full border border-rose-100">
              {isPersonalized ? '✨ Personalized Based on Recent Check-In' : 'Daily Partner Guide'}
            </span>
          </div>

          <SkeletonTransition
            loading={loading}
            skeleton={
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SkeletonCard />
                <SkeletonCard />
              </div>
            }
          >
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tips.map((tip, idx) => (
                <StaggerItem key={idx}>
                  <HoverCard>
                    <div className="glass-card rounded-3xl p-5 border-rose-100/80 space-y-2 h-full">
                      <div className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-rose-500 fill-rose-100" />
                        <h4 className="text-sm font-extrabold text-gray-900">{tip.title}</h4>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">{tip.desc}</p>
                    </div>
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </SkeletonTransition>
        </div>

      </div>
    </WellnessPageShell>
  );
};
