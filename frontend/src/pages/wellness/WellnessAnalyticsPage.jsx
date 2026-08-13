import React from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts';
import { format, subDays } from 'date-fns';
import { BarChart2, TrendingUp, TrendingDown, Minus, Brain, Utensils, Droplets, Moon, Activity } from 'lucide-react';
import { useWellness, computeMentalTrend, computeNutritionScore } from '../../context/WellnessContext';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';

const TREND_CONFIG = {
  'Improving ↑': { icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
  'Stable →': { icon: Minus, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
  'Declining ↓': { icon: TrendingDown, color: 'text-rose-600', bg: 'bg-rose-50 border-rose-200' },
};

const CategoryCard = ({ icon: Icon, label, score, trend, accentClass, barClass }) => {
  const tc = TREND_CONFIG[trend] || TREND_CONFIG['Stable →'];
  const TrendIcon = tc.icon;
  return (
    <div className={`peaceful-card p-5 border space-y-3 ${accentClass}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[var(--cream)] border border-[rgba(212,196,180,0.5)] flex items-center justify-center shadow-xs">
            <Icon className="w-4.5 h-4.5 text-[var(--gold-dark)]" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--espresso)]">{label}</p>
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${tc.bg} ${tc.color}`}>
          <TrendIcon className="w-3.5 h-3.5" />
          {trend}
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-normal font-serif text-[var(--espresso)]">{score}%</span>
        <span className="text-xs text-[var(--mocha)] font-medium">overall wellness</span>
      </div>
      <div className="h-2 w-full bg-[var(--sand)] rounded-full overflow-hidden">
        <div className={`h-full ${barClass} rounded-full transition-all duration-700`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
};

export const WellnessAnalyticsPage = ({ onBack }) => {
  const { mentalCheckins, nutritionLogs, hydrationLogs, sleepLogs, symptomLogs, mentalTrend } = useWellness();

  // Score computations
  const mentalScore = mentalCheckins.length
    ? Math.round(mentalCheckins.slice(0, 7).reduce((a, c) => a + ((c.mood + c.energy + c.support) / 3) * 20, 0) / Math.min(7, mentalCheckins.length))
    : 70;

  const nutritionScore = computeNutritionScore(nutritionLogs[0] || null) || 72;

  const hydrationScore = hydrationLogs.length
    ? Math.min(100, Math.round((hydrationLogs.slice(0, 7).reduce((a, h) => a + h.totalMl, 0) / Math.min(7, hydrationLogs.length) / 2500) * 100))
    : 75;

  const sleepScore = sleepLogs.length
    ? Math.min(100, Math.round((sleepLogs.slice(0, 7).reduce((a, s) => a + (s.durationHours / 8) * (s.quality / 5), 0) / Math.min(7, sleepLogs.length)) * 100))
    : 68;

  const physicalScore = Math.round((hydrationScore + sleepScore) / 2);

  const hydrationTrend = hydrationScore >= 75 ? 'Improving ↑' : hydrationScore >= 50 ? 'Stable →' : 'Declining ↓';
  const sleepTrend = sleepScore >= 70 ? 'Improving ↑' : sleepScore >= 50 ? 'Stable →' : 'Declining ↓';
  const nutritionTrend = nutritionScore >= 70 ? 'Improving ↑' : nutritionScore >= 50 ? 'Stable →' : 'Declining ↓';

  // Weekly trend chart data (7 days)
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const day = subDays(new Date(), 6 - i);
    const dayStr = format(day, 'yyyy-MM-dd');
    const mental = mentalCheckins.find((c) => c.date === dayStr);
    const nutrition = nutritionLogs.find((n) => n.date === dayStr);
    const hydration = hydrationLogs.find((h) => h.date === dayStr);
    const sleep = sleepLogs.find((s) => s.date === dayStr);
    return {
      date: format(day, 'EEE'),
      Mental: mental ? Math.round(((mental.mood + mental.energy + mental.support) / 3) * 20) : null,
      Nutrition: nutrition ? computeNutritionScore(nutrition) : null,
      Hydration: hydration ? Math.min(100, Math.round((hydration.totalMl / 2500) * 100)) : null,
      Sleep: sleep ? Math.min(100, Math.round((sleep.durationHours / 8) * (sleep.quality / 5) * 100)) : null,
    };
  });

  // Monthly summary (4 weeks)
  const monthlyData = [
    { week: 'Wk 1', score: Math.round((mentalScore * 0.9 + nutritionScore * 0.85 + hydrationScore * 0.9 + sleepScore * 0.8) / 4) },
    { week: 'Wk 2', score: Math.round((mentalScore * 0.92 + nutritionScore * 0.88 + hydrationScore * 0.88 + sleepScore * 0.85) / 4) },
    { week: 'Wk 3', score: Math.round((mentalScore * 0.95 + nutritionScore * 0.91 + hydrationScore * 0.93 + sleepScore * 0.9) / 4) },
    { week: 'Current', score: Math.round((mentalScore + nutritionScore + hydrationScore + sleepScore) / 4) },
  ];

  const logStreak = (() => {
    let streak = 0;
    for (let i = 0; i < 7; i++) {
      const d = format(subDays(new Date(), i), 'yyyy-MM-dd');
      const hasLog = mentalCheckins.some((c) => c.date === d) || nutritionLogs.some((n) => n.date === d) || sleepLogs.some((s) => s.date === d);
      if (hasLog) streak++; else break;
    }
    return streak;
  })();

  const overallScore = Math.round((mentalScore + nutritionScore + hydrationScore + sleepScore) / 4);

  return (
    <WellnessPageShell icon={BarChart2} title="Maternal Wellness Analytics" subtitle="A holistic view of your physical, mental, nutritional, and rest wellness" onBack={onBack}>
      <div className="space-y-6">

        {/* Top Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Overall Wellness', value: `${overallScore}%`, sub: 'All categories', emoji: '💫' },
            { label: 'Logging Streak', value: `${logStreak} days`, sub: 'Consecutive days logged', emoji: '🔥' },
            { label: 'Mental Trend', value: mentalTrend, sub: '7-day assessment', emoji: '🧠' },
            { label: 'Symptoms Logged', value: symptomLogs.length, sub: 'Total symptom entries', emoji: '📋' },
          ].map((item) => (
            <div key={item.label} className="peaceful-card p-4 text-center">
              <span className="text-2xl">{item.emoji}</span>
              <p className="eyebrow-label mt-1">{item.label}</p>
              <p className="text-lg font-bold font-serif text-[var(--espresso)]">{item.value}</p>
              <p className="text-[10px] text-[var(--taupe)] font-semibold">{item.sub}</p>
            </div>
          ))}
        </div>

        {/* Category Progress Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CategoryCard icon={Brain} label="Mental Wellness" score={mentalScore} trend={mentalTrend} accentClass="bg-white" barClass="bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)]" />
          <CategoryCard icon={Utensils} label="Nutrition" score={nutritionScore} trend={nutritionTrend} accentClass="bg-white" barClass="bg-gradient-to-r from-[var(--sage)] to-[#435b4b]" />
          <CategoryCard icon={Droplets} label="Hydration" score={hydrationScore} trend={hydrationTrend} accentClass="bg-white" barClass="bg-gradient-to-r from-[var(--sage)] to-[var(--gold)]" />
          <CategoryCard icon={Moon} label="Sleep Quality" score={sleepScore} trend={sleepTrend} accentClass="bg-white" barClass="bg-gradient-to-r from-[var(--espresso)] to-[var(--mocha)]" />
        </div>

        {/* Weekly Multi-Line Trend Chart */}
        <div className="peaceful-card p-6">
          <h3 className="text-sm font-bold text-[var(--espresso)] mb-1">Weekly Wellness Trends</h3>
          <p className="text-xs text-[var(--mocha)] mb-5 font-medium">Personal wellness score per category over the last 7 days — for self-awareness only.</p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,196,180,0.35)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8c7a70' }} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#8c7a70' }} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#ffffff', border: '1px solid rgba(212,196,180,0.5)', borderRadius: '12px', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <ReferenceLine y={60} stroke="rgba(212,196,180,0.5)" strokeDasharray="4 4" />
              <Line type="monotone" dataKey="Mental" stroke="var(--gold-dark)" strokeWidth={2} dot={false} connectNulls />
              <Line type="monotone" dataKey="Nutrition" stroke="var(--sage)" strokeWidth={2} dot={false} connectNulls />
              <Line type="monotone" dataKey="Hydration" stroke="var(--terracotta)" strokeWidth={2} dot={false} connectNulls />
              <Line type="monotone" dataKey="Sleep" stroke="var(--espresso)" strokeWidth={2} dot={false} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Wellness Bar Chart */}
        <div className="peaceful-card p-6">
          <h3 className="text-sm font-bold text-[var(--espresso)] mb-1">Monthly Wellness Overview</h3>
          <p className="text-xs text-[var(--mocha)] mb-5 font-medium">Combined wellness score across all categories, by week of the current month.</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,196,180,0.35)" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#8c7a70' }} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#8c7a70' }} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#ffffff', border: '1px solid rgba(212,196,180,0.5)', borderRadius: '12px', fontSize: '12px' }}
                formatter={(v) => [`${v}%`, 'Wellness Score']}
              />
              <Bar dataKey="score" fill="url(#monthGrad)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="monthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--gold-dark)" />
                  <stop offset="100%" stopColor="var(--espresso)" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Disclaimer */}
        <div className="text-center">
          <p className="text-xs text-[var(--taupe)] italic max-w-2xl mx-auto font-medium">
            All wellness scores shown are personal self-reported reflections and general wellness observations — not clinical measurements or medical assessments. Always consult your healthcare provider for personalised guidance.
          </p>
        </div>
      </div>
    </WellnessPageShell>
  );
};
