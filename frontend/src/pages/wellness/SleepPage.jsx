import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { Moon, Star, CheckCircle, Plus, Minus } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { useApi } from '../../hooks/useApi';

const SLEEP_TIPS = [
  { emoji: '🛌', tip: 'Sleeping on your left side from mid-pregnancy improves circulation to baby and kidneys.' },
  { emoji: '🧸', tip: 'A full-length body pillow or pregnancy pillow can ease hip and back discomfort.' },
  { emoji: '🌡️', tip: 'A cool, dark bedroom environment supports deeper, more restorative sleep.' },
  { emoji: '📵', tip: 'Dimming screens 30–60 minutes before bed can help your body wind down naturally.' },
  { emoji: '🍵', tip: 'A warm caffeine-free herbal tea (chamomile, ginger, rooibos) can support a calming bedtime routine.' },
];

const StarRating = ({ value, onChange }) => (
  <div className="flex items-center gap-2">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        onClick={() => onChange(star)}
        className={`w-8 h-8 transition-all ${star <= value ? 'text-[var(--gold-dark)] scale-110' : 'text-[var(--sand)] hover:text-[var(--gold)]'}`}
      >
        <Star className="w-full h-full" fill={star <= value ? 'var(--gold)' : 'none'} />
      </button>
    ))}
    <span className="text-xs text-[var(--mocha)] font-bold ml-1">
      {['', 'Very Restless', 'Restless', 'Fair', 'Good', 'Very Restful'][value]}
    </span>
  </div>
);

const computeDuration = (bedtime, wakeTime) => {
  if (!bedtime || !wakeTime) return null;
  const [bh, bm] = bedtime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  let mins = (wh * 60 + wm) - (bh * 60 + bm);
  if (mins < 0) mins += 1440; // crossed midnight
  return Math.round((mins / 60) * 10) / 10;
};

export const SleepPage = ({ onBack }) => {
  const { sleepLogs, addSleepLog } = useWellness();
  const api = useApi();

  const [form, setForm] = useState({ bedtime: '22:30', wakeTime: '06:30', quality: 4, awakenings: 0 });
  const [saved, setSaved] = useState(false);

  const duration = computeDuration(form.bedtime, form.wakeTime);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const log = { ...form, durationHours: duration };
    addSleepLog(log);
    await api.postCheckin({
      checkin_date: new Date().toISOString(),
      sleep_hours: duration,
      notes: JSON.stringify({ bedtime: form.bedtime, wakeTime: form.wakeTime, quality: form.quality, awakenings: form.awakenings }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const chartData = sleepLogs.slice(0, 7).reverse().map((s) => ({
    date: format(parseISO(s.date), 'EEE'),
    hours: s.durationHours,
    quality: s.quality,
  }));

  const avgSleep = sleepLogs.length
    ? Math.round((sleepLogs.slice(0, 7).reduce((a, b) => a + b.durationHours, 0) / Math.min(7, sleepLogs.length)) * 10) / 10
    : 0;

  return (
    <WellnessPageShell icon={Moon} title="Sleep Tracker" subtitle="Log your sleep and track your rest patterns over time" onBack={onBack}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left: Log Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="peaceful-card p-6 space-y-5">
            <h2 className="text-base font-serif font-semibold text-[var(--espresso)] flex items-center gap-2 pb-3 border-b border-[rgba(212,196,180,0.35)]">
              <Moon className="w-5 h-5 text-[var(--gold-dark)]" />
              Log Last Night's Sleep
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--espresso)] uppercase tracking-wider mb-1.5">Bedtime</label>
                  <input
                    type="time"
                    value={form.bedtime}
                    onChange={(e) => setForm((f) => ({ ...f, bedtime: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl text-xs text-[var(--espresso)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--gold)] shadow-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--espresso)] uppercase tracking-wider mb-1.5">Wake Time</label>
                  <input
                    type="time"
                    value={form.wakeTime}
                    onChange={(e) => setForm((f) => ({ ...f, wakeTime: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl text-xs text-[var(--espresso)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--gold)] shadow-xs"
                  />
                </div>
              </div>

              {/* Auto-computed Duration */}
              {duration !== null && (
                <div className="flex items-center gap-3 p-3.5 bg-[#f7eedf] rounded-2xl border border-[rgba(201,159,126,0.3)]">
                  <Moon className="w-5 h-5 text-[var(--gold-dark)]" />
                  <div>
                    <p className="text-xs text-[#8c5e38] font-bold uppercase tracking-wider">Computed Sleep Duration</p>
                    <p className="text-xl font-extrabold text-[var(--espresso)]">{duration} hours</p>
                  </div>
                </div>
              )}

              {/* Quality Rating */}
              <div>
                <label className="block text-xs font-bold text-[var(--espresso)] uppercase tracking-wider mb-2">Sleep Quality</label>
                <StarRating value={form.quality} onChange={(v) => setForm((f) => ({ ...f, quality: v }))} />
              </div>

              {/* Awakenings Counter */}
              <div>
                <label className="block text-xs font-bold text-[var(--espresso)] uppercase tracking-wider mb-2">
                  Times Woken During the Night
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, awakenings: Math.max(0, f.awakenings - 1) }))}
                    className="w-9 h-9 rounded-xl bg-[var(--cream)] border border-[rgba(212,196,180,0.5)] hover:bg-[var(--sand)] flex items-center justify-center"
                  ><Minus className="w-4 h-4 text-[var(--mocha)]" /></button>
                  <span className="text-2xl font-extrabold text-[var(--espresso)] w-8 text-center">{form.awakenings}</span>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, awakenings: f.awakenings + 1 }))}
                    className="w-9 h-9 rounded-xl bg-[#f7eedf] border border-[rgba(201,159,126,0.3)] hover:bg-[#ede0ce] flex items-center justify-center"
                  ><Plus className="w-4 h-4 text-[var(--gold-dark)]" /></button>
                  <span className="text-xs text-[var(--mocha)] font-medium">awakenings</span>
                </div>
              </div>

              <button type="submit" className="btn-peaceful-gold w-full justify-center py-3 text-xs shadow-md">
                {saved ? <><CheckCircle className="w-4 h-4" /> Sleep Logged!</> : 'Save Sleep Log'}
              </button>
            </form>
          </div>

          {/* Average Summary */}
          <div className="peaceful-card p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#f7eedf] text-[var(--gold-dark)] border border-[rgba(201,159,126,0.3)] flex items-center justify-center shadow-xs">
              <Moon className="w-6 h-6" />
            </div>
            <div>
              <p className="eyebrow-label">7-Day Average Sleep</p>
              <p className="text-2xl font-bold font-serif text-[var(--espresso)]">{avgSleep} hrs</p>
            </div>
          </div>
        </div>

        {/* Right: Chart & Tips */}
        <div className="lg:col-span-7 space-y-5">
          {/* Weekly Bar Chart */}
          <div className="peaceful-card p-6">
            <h3 className="text-sm font-bold text-[var(--espresso)] mb-1">Sleep Duration — Last 7 Days</h3>
            <p className="text-xs text-[var(--mocha)] mb-5 font-medium">Hours of sleep logged per night. General wellness context only.</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,196,180,0.35)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8c7a70' }} tickLine={false} />
                <YAxis domain={[0, 12]} tick={{ fontSize: 10, fill: '#8c7a70' }} tickLine={false} tickFormatter={(v) => `${v}h`} />
                <Tooltip
                  contentStyle={{ background: '#ffffff', border: '1px solid rgba(212,196,180,0.5)', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(v) => [`${v} hours`, 'Sleep Duration']}
                />
                <ReferenceLine y={7} stroke="var(--gold-dark)" strokeDasharray="4 4" label={{ value: '7h', fill: 'var(--gold-dark)', fontSize: 10 }} />
                <Bar dataKey="hours" fill="var(--gold-dark)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sleep Tips */}
          <div className="peaceful-card p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--espresso)] pb-2 border-b border-[rgba(212,196,180,0.35)]">Rest & Comfort Guidance</h3>
            <p className="text-xs text-[var(--mocha)] font-medium">General comfort suggestions — speak to your midwife for personalised advice.</p>
            <div className="space-y-2.5">
              {SLEEP_TIPS.map((t, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-[var(--cream)] rounded-2xl border border-[rgba(212,196,180,0.4)]">
                  <span className="text-xl flex-shrink-0">{t.emoji}</span>
                  <p className="text-xs text-[var(--mocha)] leading-relaxed font-medium">{t.tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </WellnessPageShell>
  );
};
