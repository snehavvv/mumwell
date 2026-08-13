import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { format, subDays, parseISO } from 'date-fns';
import { Brain, CheckCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { SafetyDisclaimer } from '../../components/wellness/SafetyDisclaimer';
import { useApi } from '../../hooks/useApi';

const EMOJI_SCALE = [
  { value: 1, emoji: '😔', label: 'Very Low' },
  { value: 2, emoji: '😟', label: 'Low' },
  { value: 3, emoji: '😐', label: 'Neutral' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😊', label: 'Great' },
];

const QUESTIONS = [
  { key: 'mood',        label: 'Overall Mood',         hint: 'How would you describe how you feel right now?' },
  { key: 'stress',      label: 'Stress Level',          hint: 'How manageable does life feel today?', inverted: true },
  { key: 'anxiety',     label: 'Emotional Ease',        hint: 'How settled and calm do you feel?', inverted: false },
  { key: 'sleepQuality',label: 'Sleep Quality Last Night', hint: 'How restorative was last night\'s sleep?' },
  { key: 'support',     label: 'Feeling Supported',     hint: 'Do you feel connected and cared for by those around you?' },
  { key: 'energy',      label: 'Energy & Vitality',     hint: 'How energised does your body and mind feel?' },
];

const EmojiSlider = ({ label, hint, value, onChange }) => (
  <div className="space-y-2">
    <div>
      <p className="text-xs font-bold text-[var(--espresso)] uppercase tracking-wider">{label}</p>
      <p className="text-xs text-[var(--mocha)]">{hint}</p>
    </div>
    <div className="flex items-center gap-1.5 sm:gap-2">
      {EMOJI_SCALE.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => onChange(item.value)}
          className={`flex-1 flex flex-col items-center py-2.5 rounded-2xl border transition-all ${
            value === item.value
              ? 'bg-[#f7eedf] border-[var(--gold)] scale-105 shadow-xs'
              : 'bg-white border-[rgba(212,196,180,0.5)] hover:bg-[var(--cream)]'
          }`}
        >
          <span className="text-xl">{item.emoji}</span>
          <span className={`text-[10px] font-bold mt-1 ${value === item.value ? 'text-[var(--gold-dark)]' : 'text-[var(--taupe)]'}`}>
            {item.label}
          </span>
        </button>
      ))}
    </div>
  </div>
);

export const MentalCheckinPage = ({ onBack }) => {
  const { mentalCheckins, addMentalCheckin, mentalTrend } = useWellness();
  const api = useApi();
  const [form, setForm] = useState({ mood: 3, stress: 3, anxiety: 3, sleepQuality: 3, support: 3, energy: 3, note: '' });
  const [saved, setSaved] = useState(false);

  // Build chart data — last 30 days average score
  const chartData = mentalCheckins
    .slice(0, 30)
    .reverse()
    .map((c) => ({
      date: format(parseISO(c.date), 'MMM d'),
      score: Math.round(((c.mood + c.energy + c.support + c.sleepQuality) / 4) * 20),
    }));

  const trendColor = mentalTrend.startsWith('Improving') ? 'text-[#435b4b]' : mentalTrend.startsWith('Declining') ? 'text-[var(--terracotta)]' : 'text-[#8c5e38]';
  const TrendIcon = mentalTrend.startsWith('Improving') ? TrendingUp : mentalTrend.startsWith('Declining') ? TrendingDown : Minus;
  const isConsistentlyLow = mentalCheckins.slice(0, 7).filter((c) => c.mood <= 2 && c.energy <= 2).length >= 4;

  const handleSubmit = async (e) => {
    e.preventDefault();
    addMentalCheckin(form);
    await api.postCheckin({
      checkin_date: new Date().toISOString(),
      mood_score: form.mood,
      notes: JSON.stringify({ stress: form.stress, anxiety: form.anxiety, sleepQuality: form.sleepQuality, support: form.support, energy: form.energy, note: form.note }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <WellnessPageShell icon={Brain} title="Mental Wellness Check-In" subtitle="A gentle daily reflection on how you're feeling, inside and out" onBack={onBack}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left: Check-In Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="peaceful-card p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[rgba(212,196,180,0.35)]">
              <h2 className="text-base font-serif font-semibold text-[var(--espresso)]">Today's Reflection</h2>
              <span className="text-xs font-bold text-[var(--gold-dark)] bg-[#f7eedf] px-2.5 py-1 rounded-full border border-[rgba(201,159,126,0.3)]">
                {format(new Date(), 'EEEE, MMM d')}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {QUESTIONS.map((q) => (
                <EmojiSlider
                  key={q.key}
                  label={q.label}
                  hint={q.hint}
                  value={form[q.key]}
                  onChange={(v) => setForm((f) => ({ ...f, [q.key]: v }))}
                />
              ))}

              <div>
                <label className="block text-xs font-bold text-[var(--espresso)] uppercase tracking-wider mb-1.5">
                  Personal Reflection <span className="font-normal text-[var(--taupe)]">(optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={form.note}
                  onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                  placeholder="What's on your mind today? Any thoughts, moments of joy, or things that felt hard..."
                  className="w-full p-3.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-2xl text-xs text-[var(--espresso)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] resize-none font-medium shadow-xs"
                />
              </div>

              <button
                type="submit"
                className="btn-peaceful-gold w-full justify-center py-3 text-xs shadow-md"
              >
                {saved ? <><CheckCircle className="w-4 h-4" /> Saved! ✨</> : 'Save Today\'s Reflection'}
              </button>
            </form>
          </div>
          <SafetyDisclaimer variant="mental" />
        </div>

        {/* Right: Trend Chart & Summary */}
        <div className="lg:col-span-7 space-y-5">

          {/* Trend Summary Card */}
          <div className="peaceful-card p-6 flex items-center justify-between">
            <div>
              <p className="eyebrow-label mb-1">30-Day Mental Wellness Trend</p>
              <div className={`flex items-center gap-2 text-xl font-bold font-serif ${trendColor}`}>
                <TrendIcon className="w-5 h-5" />
                <span>{mentalTrend}</span>
              </div>
              <p className="text-xs text-[var(--mocha)] mt-1 font-medium">Based on your mood, energy & support scores</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-[#f7eedf] text-[var(--gold-dark)] border border-[rgba(201,159,126,0.3)] flex items-center justify-center shadow-xs">
              <Brain className="w-7 h-7" />
            </div>
          </div>

          {/* Compassionate prompt for consistently low trend */}
          {isConsistentlyLow && (
            <div className="bg-[#fbf0ec] border border-[rgba(196,113,90,0.3)] rounded-2xl p-4 flex items-start gap-3">
              <span className="text-2xl">💛</span>
              <div>
                <p className="text-sm font-bold text-[var(--espresso)]">It sounds like things have felt heavy lately.</p>
                <p className="text-xs text-[var(--terracotta)] mt-1 leading-relaxed font-medium">
                  Talking with your midwife, GP, or a counsellor can make a real difference. Pregnancy brings many emotions — you deserve compassionate support. You don't have to navigate this alone.
                </p>
              </div>
            </div>
          )}

          {/* Line Chart */}
          <div className="peaceful-card p-6">
            <h3 className="text-sm font-bold text-[var(--espresso)] mb-1">Wellness Score — Last 30 Days</h3>
            <p className="text-xs text-[var(--mocha)] mb-4">A personal wellness reflection trend — not a clinical measurement.</p>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,196,180,0.35)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8c7a70' }} tickLine={false} interval="preserveStartEnd" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#8c7a70' }} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#ffffff', border: '1px solid rgba(212,196,180,0.5)', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(v) => [`${v}`, 'Wellness Score']}
                />
                <ReferenceLine y={50} stroke="rgba(201,159,126,0.5)" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="score" stroke="var(--gold-dark)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: 'var(--gold-dark)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Check-Ins */}
          <div className="peaceful-card p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--espresso)] mb-3">Recent Reflections</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
              {mentalCheckins.slice(0, 7).map((c) => {
                const emoji = EMOJI_SCALE.find((e) => e.value === c.mood)?.emoji || '😐';
                return (
                  <div key={c.id} className="flex items-center justify-between p-3 bg-[var(--cream)] rounded-xl border border-[rgba(212,196,180,0.4)] text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{emoji}</span>
                      <span className="font-bold text-[var(--espresso)]">{format(parseISO(c.date), 'EEE, MMM d')}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[var(--mocha)] font-medium">
                      <span>Mood {c.mood}/5</span>
                      <span>Energy {c.energy}/5</span>
                      <span>Support {c.support}/5</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </WellnessPageShell>
  );
};
