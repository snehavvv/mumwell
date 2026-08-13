import React, { useState, useRef } from 'react';
import { format, parseISO } from 'date-fns';
import { Activity, Check, Printer, AlertTriangle, CheckCircle } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { SafetyDisclaimer } from '../../components/wellness/SafetyDisclaimer';
import { useApi } from '../../hooks/useApi';

const SYMPTOMS = [
  { key: 'nausea',       label: 'Nausea / Morning Sickness', emoji: '🤢' },
  { key: 'headache',     label: 'Headache',                  emoji: '🤕' },
  { key: 'backPain',     label: 'Back Pain',                 emoji: '🦴' },
  { key: 'fatigue',      label: 'Fatigue / Low Energy',      emoji: '😴' },
  { key: 'swelling',     label: 'Leg / Ankle Swelling',      emoji: '🦵' },
  { key: 'heartburn',    label: 'Heartburn / Indigestion',   emoji: '🔥' },
  { key: 'cramps',       label: 'Abdominal / Pelvic Cramps', emoji: '⚡' },
  { key: 'moodChanges',  label: 'Mood Changes',              emoji: '🌊' },
  { key: 'pelvicPress',  label: 'Pelvic Pressure',           emoji: '⬇️' },
  { key: 'dizziness',    label: 'Dizziness / Lightheadedness', emoji: '💫' },
];

const SEVERITY = ['Mild', 'Moderate', 'Strong'];
const SEVERITY_COLORS = { Mild: 'bg-emerald-100 border-emerald-400 text-emerald-800', Moderate: 'bg-amber-100 border-amber-400 text-amber-800', Strong: 'bg-rose-100 border-rose-400 text-rose-800' };

const PrintView = ({ logs, onClose }) => (
  <div className="fixed inset-0 z-50 bg-white overflow-y-auto p-8 print:p-4">
    <div className="max-w-2xl mx-auto">
      <button onClick={onClose} className="mb-6 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-bold rounded-xl print:hidden">← Back</button>
      <button onClick={() => window.print()} className="mb-6 ml-3 px-4 py-2 bg-rose-500 text-white text-sm font-bold rounded-xl flex items-center gap-2 print:hidden">
        <Printer className="w-4 h-4" /> Print / Save as PDF
      </button>

      <div className="border-b-2 border-gray-200 pb-4 mb-6">
        <h1 className="text-xl font-bold text-gray-900">Symptom Summary</h1>
        <p className="text-sm text-gray-600 mt-1">For discussion with your healthcare provider — prepared {format(new Date(), 'MMMM d, yyyy')}</p>
        <p className="text-xs text-gray-400 mt-2 italic bg-gray-50 p-2 rounded-lg border border-gray-200">
          This is a personal wellness log. It is not a medical report or diagnosis. Please share this with your healthcare provider to guide your conversation.
        </p>
      </div>

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-rose-50">
            <th className="text-left py-2 px-3 text-xs font-bold text-gray-700 border border-gray-200">Date</th>
            <th className="text-left py-2 px-3 text-xs font-bold text-gray-700 border border-gray-200">Symptoms Noted</th>
            <th className="text-left py-2 px-3 text-xs font-bold text-gray-700 border border-gray-200">Severity</th>
            <th className="text-left py-2 px-3 text-xs font-bold text-gray-700 border border-gray-200">Personal Notes</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="border-b border-gray-100">
              <td className="py-2 px-3 border border-gray-200 text-xs whitespace-nowrap">{format(parseISO(log.date), 'MMM d, yyyy')}</td>
              <td className="py-2 px-3 border border-gray-200 text-xs">{log.symptoms.join(', ')}</td>
              <td className="py-2 px-3 border border-gray-200 text-xs font-semibold">{log.severity}</td>
              <td className="py-2 px-3 border border-gray-200 text-xs text-gray-500">{log.notes || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
        <strong>Important:</strong> If any symptoms are severe, sudden, or feel unusual for you, contact your healthcare professional promptly. Do not rely solely on this log.
      </div>
    </div>
  </div>
);

export const SymptomTrackerPage = ({ onBack }) => {
  const { symptomLogs, addSymptomLog } = useWellness();
  const api = useApi();

  const [selected, setSelected] = useState([]);
  const [severity, setSeverity] = useState('Mild');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);
  const [showPrint, setShowPrint] = useState(false);

  const toggle = (key) => setSelected((prev) => prev.includes(key) ? prev.filter((s) => s !== key) : [...prev, key]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selected.length === 0) return;
    const symptomLabels = selected.map((k) => SYMPTOMS.find((s) => s.key === k)?.label || k);
    addSymptomLog({ symptoms: symptomLabels, severity, notes });
    await api.postCheckin({
      checkin_date: new Date().toISOString(),
      symptoms: symptomLabels.join(', '),
      notes,
    });
    setSaved(true);
    setTimeout(() => { setSaved(false); setSelected([]); setNotes(''); }, 2000);
  };

  return (
    <>
      {showPrint && <PrintView logs={symptomLogs} onClose={() => setShowPrint(false)} />}

      <WellnessPageShell icon={Activity} title="Symptom Tracker" subtitle="Log how you're feeling physically — for your awareness and to share with your provider" onBack={onBack}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left: Symptom Logger */}
          <div className="lg:col-span-6 space-y-5">
            <SafetyDisclaimer variant="symptom" />

            <div className="peaceful-card p-6 space-y-5">
              <h2 className="text-base font-serif font-semibold text-[var(--espresso)] pb-3 border-b border-[rgba(212,196,180,0.35)]">How are you feeling today?</h2>
              <p className="text-xs text-[var(--mocha)] font-medium">Select any symptoms you have noticed:</p>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Symptom Chips */}
                <div className="grid grid-cols-2 gap-2">
                  {SYMPTOMS.map((s) => {
                    const isOn = selected.includes(s.key);
                    return (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => toggle(s.key)}
                        className={`flex items-center gap-2 p-2.5 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          isOn ? 'bg-[#f7eedf] border-[var(--gold)] text-[#8c5e38] shadow-xs' : 'bg-white border-[rgba(212,196,180,0.5)] text-[var(--espresso)] hover:border-[var(--gold)] hover:bg-[var(--cream)]'
                        }`}
                      >
                        <span className="text-base flex-shrink-0">{s.emoji}</span>
                        <span className="leading-tight flex-1">{s.label}</span>
                        {isOn && <Check className="w-3.5 h-3.5 text-[var(--gold-dark)] ml-auto flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Severity Selector */}
                <div>
                  <p className="text-xs font-bold text-[var(--espresso)] uppercase tracking-wider mb-2">Overall Severity</p>
                  <div className="grid grid-cols-3 gap-2">
                    {SEVERITY.map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setSeverity(sev)}
                        className={`py-2.5 rounded-2xl border text-xs font-bold transition-all ${
                          severity === sev ? `${SEVERITY_COLORS[sev]} ring-2 ring-current` : 'bg-white border-[rgba(212,196,180,0.5)] text-[var(--mocha)] hover:bg-[var(--cream)]'
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-xs font-bold text-[var(--espresso)] uppercase tracking-wider mb-1.5">
                    Personal Notes <span className="font-normal text-[var(--taupe)]">(optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any context about when these started, triggers, or additional details..."
                    className="w-full p-3.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-2xl text-xs text-[var(--espresso)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] resize-none font-medium shadow-xs"
                  />
                </div>

                {selected.length === 0 && (
                  <p className="text-xs text-[var(--gold-dark)] bg-[#f7eedf] px-3.5 py-2 rounded-xl border border-[rgba(201,159,126,0.3)] font-medium">
                    Please select at least one symptom to log.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={selected.length === 0}
                  className="btn-peaceful-gold w-full justify-center py-3 text-xs shadow-md disabled:opacity-50"
                >
                  {saved ? <><CheckCircle className="w-4 h-4" /> Symptoms Logged!</> : `Log ${selected.length} Symptom${selected.length !== 1 ? 's' : ''}`}
                </button>
              </form>
            </div>
          </div>

          {/* Right: Symptom History */}
          <div className="lg:col-span-6 space-y-5">
            <div className="peaceful-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[rgba(212,196,180,0.35)]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--espresso)]">Symptom History</h3>
                <button
                  onClick={() => setShowPrint(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f7eedf] hover:bg-[#ede0ce] text-[#8c5e38] border border-[rgba(201,159,126,0.3)] text-xs font-bold rounded-xl transition-colors shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" /> Print for Doctor Visit
                </button>
              </div>

              {symptomLogs.length === 0 ? (
                <p className="text-xs text-[var(--taupe)] text-center py-8 font-medium">No symptoms logged yet.</p>
              ) : (
                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 scrollbar-thin">
                  {symptomLogs.map((log) => (
                    <div key={log.id} className="p-3.5 bg-[var(--cream)] rounded-2xl border border-[rgba(212,196,180,0.4)] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--espresso)]">
                          {format(parseISO(log.date), 'EEEE, MMM d, yyyy')}
                        </span>
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${SEVERITY_COLORS[log.severity]}`}>
                          {log.severity}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {log.symptoms.map((sym) => {
                          const s = SYMPTOMS.find((s) => s.label === sym);
                          return (
                            <span key={sym} className="px-2.5 py-0.5 bg-white border border-[rgba(212,196,180,0.4)] rounded-lg text-[11px] text-[var(--espresso)] font-semibold flex items-center gap-1 shadow-xs">
                              {s?.emoji} {sym}
                            </span>
                          );
                        })}
                      </div>
                      {log.notes && <p className="text-[11px] text-[var(--mocha)] italic font-medium">{log.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Standing Safety Notice */}
            <div className="bg-[#fbf0ec] border border-[rgba(196,113,90,0.3)] rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[var(--terracotta)] flex-shrink-0 mt-0.5" />
              <div className="text-xs text-[var(--espresso)] leading-relaxed font-medium">
                <strong>Please remember:</strong> These symptoms may have several causes. If any are severe, sudden, persistent, or feel unusual for you, <strong>contact your healthcare professional immediately.</strong> This tracker is not a diagnostic tool.
              </div>
            </div>
          </div>
        </div>
      </WellnessPageShell>
    </>
  );
};
