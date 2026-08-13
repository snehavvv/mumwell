import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { Droplets, Plus, Minus, CheckCircle } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { useApi } from '../../hooks/useApi';

const QUICK_ADD = [
  { ml: 250, label: '+250 ml', sub: '1 small glass' },
  { ml: 330, label: '+330 ml', sub: '1 can' },
  { ml: 500, label: '+500 ml', sub: '½ litre bottle' },
  { ml: 750, label: '+750 ml', sub: 'Large glass' },
];

export const HydrationPage = ({ onBack }) => {
  const { hydrationLogs, hydrationMl, hydrationTarget, addHydration, updateHydrationTarget } = useWellness();
  const api = useApi();

  const [customMl, setCustomMl] = useState('');
  const [targetInput, setTargetInput] = useState(hydrationTarget);
  const [editingTarget, setEditingTarget] = useState(false);

  const pct = Math.min(100, Math.round((hydrationMl / hydrationTarget) * 100));
  const circumference = 2 * Math.PI * 70;
  const strokeDash = (pct / 100) * circumference;
  const remaining = Math.max(0, hydrationTarget - hydrationMl);

  const handleAdd = (ml) => {
    addHydration(ml);
    api.postCheckin({
      checkin_date: new Date().toISOString(),
      water_intake_glasses: Math.round((hydrationMl + ml) / 250),
    });
  };

  const handleCustomAdd = (e) => {
    e.preventDefault();
    const ml = parseInt(customMl, 10);
    if (ml > 0) { handleAdd(ml); setCustomMl(''); }
  };

  const handleTargetSave = () => {
    updateHydrationTarget(parseInt(targetInput, 10) || 2500);
    setEditingTarget(false);
  };

  // 7-day bar chart data
  const chartData = hydrationLogs.slice(0, 7).reverse().map((h) => ({
    date: format(parseISO(h.date), 'EEE'),
    ml: h.totalMl,
    targetMl: h.targetMl,
  }));

  return (
    <WellnessPageShell
      icon={Droplets}
      title="Hydration Tracker"
      subtitle="Log your daily water intake and track your personal hydration goal"
      onBack={onBack}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left: Progress Ring & Quick Add */}
        <div className="lg:col-span-5 space-y-5">

          {/* Progress Ring */}
          <div className="peaceful-card p-6 flex flex-col items-center text-center">
            <div className="relative w-48 h-48">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(212, 196, 180, 0.35)" strokeWidth="12" />
                <circle
                  cx="80" cy="80" r="70" fill="none"
                  stroke="url(#hydGrad)"
                  strokeWidth="12"
                  strokeDasharray={`${strokeDash} ${circumference - strokeDash}`}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="hydGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--sage)" />
                    <stop offset="100%" stopColor="#435b4b" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-normal font-serif text-[var(--espresso)]">
                  {(hydrationMl / 1000).toFixed(1)}L
                </span>
                <span className="text-xs font-bold text-[var(--sage)]">of {(hydrationTarget / 1000).toFixed(1)}L goal</span>
                <span className="text-[10px] text-[var(--taupe)] font-semibold mt-0.5">{pct}% complete</span>
              </div>
            </div>

            {/* Summary Text */}
            <div className="mt-4">
              <p className="text-base font-bold text-[var(--espresso)]">
                You've logged <span className="text-[var(--sage)]">{(hydrationMl / 1000).toFixed(2)} L</span> today
              </p>
              <p className="text-xs text-[var(--mocha)] mt-0.5 font-medium">
                {pct >= 100
                  ? '🎉 Personal hydration goal reached! Well done!'
                  : `${(remaining / 1000).toFixed(2)} L more to your personal goal`}
              </p>
              <p className="text-[10px] text-[var(--taupe)] mt-2 italic">
                This is your personal wellness target — not a fixed medical prescription. Adjust it any time.
              </p>
            </div>

            {/* Adjust Target */}
            <div className="mt-4 w-full">
              {editingTarget ? (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    step={250}
                    min={500}
                    max={5000}
                    className="flex-1 px-3 py-2 border border-[rgba(212,196,180,0.5)] rounded-xl text-xs text-[var(--espresso)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] font-medium shadow-xs"
                  />
                  <button onClick={handleTargetSave} className="btn-peaceful-gold text-xs px-3 py-2">Save</button>
                  <button onClick={() => setEditingTarget(false)} className="px-3 py-2 bg-white border border-[rgba(212,196,180,0.5)] text-[var(--mocha)] text-xs font-bold rounded-xl">Cancel</button>
                </div>
              ) : (
                <button
                  onClick={() => { setTargetInput(hydrationTarget); setEditingTarget(true); }}
                  className="w-full py-2 text-xs font-bold text-[var(--gold-dark)] bg-[#f7eedf] hover:bg-[#ede0ce] border border-[rgba(201,159,126,0.3)] rounded-xl transition-colors"
                >
                  Adjust Personal Goal (currently {hydrationTarget} ml)
                </button>
              )}
            </div>
          </div>

          {/* Quick-Add Buttons */}
          <div className="peaceful-card p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--espresso)]">Quick Add</h3>
            <div className="grid grid-cols-2 gap-3">
              {QUICK_ADD.map((item) => (
                <button
                  key={item.ml}
                  onClick={() => handleAdd(item.ml)}
                  className="flex flex-col items-center py-3 px-4 bg-[#edf3ef] hover:bg-[#dfebe3] border border-[rgba(124,144,130,0.3)] rounded-2xl transition-all active:scale-95 group shadow-xs"
                >
                  <span className="text-sm font-extrabold text-[var(--sage)] group-hover:text-[#435b4b]">{item.label}</span>
                  <span className="text-[10px] text-[var(--mocha)] font-medium">{item.sub}</span>
                </button>
              ))}
            </div>

            {/* Custom Amount */}
            <form onSubmit={handleCustomAdd} className="flex items-center gap-2 pt-1">
              <input
                type="number"
                value={customMl}
                onChange={(e) => setCustomMl(e.target.value)}
                placeholder="Custom ml..."
                min={1}
                className="flex-1 px-3.5 py-2 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl text-xs text-[var(--espresso)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] font-medium shadow-xs"
              />
              <button type="submit" className="btn-peaceful-gold text-xs px-4 py-2">Add</button>
            </form>
          </div>
        </div>

        {/* Right: 7-Day History Bar Chart */}
        <div className="lg:col-span-7 space-y-5">
          <div className="peaceful-card p-6">
            <h3 className="text-sm font-bold text-[var(--espresso)] mb-1">7-Day Hydration History</h3>
            <p className="text-xs text-[var(--mocha)] mb-5 font-medium">Your daily water intake over the past week.</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,196,180,0.35)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8c7a70' }} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#8c7a70' }} tickLine={false} tickFormatter={(v) => `${v / 1000}L`} />
                <Tooltip
                  contentStyle={{ background: '#ffffff', border: '1px solid rgba(212,196,180,0.5)', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(v, name) => name === 'ml' ? [`${(v / 1000).toFixed(2)} L`, 'Water Logged'] : [`${(v / 1000).toFixed(2)} L`, 'Goal']}
                />
                <Bar dataKey="targetMl" fill="rgba(212,196,180,0.25)" radius={[6, 6, 0, 0]} name="Goal" />
                <Bar dataKey="ml" radius={[8, 8, 0, 0]} name="ml">
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.ml >= entry.targetMl ? '#435b4b' : 'var(--sage)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Tips */}
          <div className="peaceful-card p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--espresso)] flex items-center gap-2">
              <Droplets className="w-4 h-4 text-[var(--sage)]" />
              Hydration Wellness Tips
            </h3>
            <ul className="space-y-2">
              {[
                'Sip water throughout the day rather than large amounts at once.',
                'Herbal teas, coconut water, and fruit-infused water all count toward your intake.',
                'Feeling thirsty is a signal — keep a water bottle within reach at all times.',
                'Your intake needs may naturally increase during warm weather or after activity.',
                'Speak with your midwife or doctor about personalised hydration advice.',
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-[var(--mocha)] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--sage)] flex-shrink-0 mt-1.5" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </WellnessPageShell>
  );
};
