import React, { useState } from 'react';
import { useUser, calculateGestationalAge } from '../context/UserContext';
import { Heart, Calendar, User, Hospital, ArrowRight, CheckCircle2, Baby } from 'lucide-react';

export const OnboardingFlow = ({ isOpen, onClose }) => {
  const { user, updateUserProfile } = useUser();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: user.name || '',
    age: user.age || 28,
    calcMethod: user.calcMethod || 'lmp', // 'lmp' | 'edd' | 'manual'
    lmpDate: user.lmpDate || '2026-04-08',
    eddDate: user.eddDate || '2027-01-13',
    manualWeek: user.manualWeek || 18,
    previousPregnancies: user.previousPregnancies || 0,
    clinicName: user.clinicName || 'St. Mary Maternal Care',
    doctorName: user.doctorName || 'Dr. Evelyn Reed',
  });

  if (!isOpen) return null;

  // Real-time calculation calculation
  const calculated = calculateGestationalAge(
    formData.lmpDate,
    formData.eddDate,
    formData.manualWeek,
    formData.calcMethod
  );

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else {
      updateUserProfile(formData);
      onClose();
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-[#fdfbf7] rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-[rgba(212,196,180,0.5)] overflow-hidden relative">
        {/* Decorative Top Accent */}
        <div className="absolute -top-16 -right-16 w-40 h-40 bg-gradient-to-br from-[#e8d0bd] to-[#f7eedf] rounded-full blur-2xl opacity-60 pointer-events-none"></div>
        <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-gradient-to-br from-[#edf3ef] to-[#e8d0bd] rounded-full blur-2xl opacity-60 pointer-events-none"></div>

        {/* Step Indicator Header */}
        <div className="relative z-10 flex items-center justify-between mb-6 pb-4 border-b border-[rgba(212,196,180,0.3)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[var(--terracotta)] to-[var(--gold-dark)] text-white flex items-center justify-center shadow-sm">
              <Heart className="w-5 h-5 fill-white text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[var(--espresso)] font-heading">Welcome to MumHealth</h2>
              <p className="text-xs text-[var(--taupe)] font-medium">Personalized Maternal Guidance & Wellness</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all duration-300 ${
                  s === step ? 'w-8 bg-[var(--terracotta)]' : s < step ? 'w-3 bg-[var(--gold)]' : 'w-3 bg-[var(--sand)]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Personal Info */}
        {step === 1 && (
          <div className="space-y-4 relative z-10">
            <div className="bg-[#fbf0ec] p-3.5 rounded-2xl border border-[rgba(196,113,90,0.2)] mb-2">
              <p className="text-xs text-[var(--terracotta)] font-medium leading-relaxed">
                🌸 Tell us a little about yourself so we can customize your daily wellness checklist and weekly care insights.
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--espresso)] uppercase tracking-wider mb-1.5">
                Your Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-[var(--terracotta)]" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Amara"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl focus:ring-2 focus:ring-[var(--terracotta)] focus:outline-none text-sm text-[var(--espresso)] font-medium shadow-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[var(--espresso)] uppercase tracking-wider mb-1.5">
                  Age (Years)
                </label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value, 10) || '' })}
                  className="w-full px-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl focus:ring-2 focus:ring-[var(--terracotta)] focus:outline-none text-sm text-[var(--espresso)] font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--espresso)] uppercase tracking-wider mb-1.5">
                  Previous Pregnancies
                </label>
                <input
                  type="number"
                  value={formData.previousPregnancies}
                  onChange={(e) =>
                    setFormData({ ...formData, previousPregnancies: parseInt(e.target.value, 10) || 0 })
                  }
                  className="w-full px-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl focus:ring-2 focus:ring-[var(--terracotta)] focus:outline-none text-sm text-[var(--espresso)] font-medium shadow-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Pregnancy Calculator */}
        {step === 2 && (
          <div className="space-y-4 relative z-10">
            <label className="block text-[11px] font-bold text-[var(--espresso)] uppercase tracking-wider mb-1">
              How would you like to calculate your pregnancy progress?
            </label>

            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'lmp', label: 'Last Period (LMP)' },
                { key: 'edd', label: 'Due Date (EDD)' },
                { key: 'manual', label: 'Direct Week' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFormData({ ...formData, calcMethod: item.key })}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all ${
                    formData.calcMethod === item.key
                      ? 'bg-[var(--espresso)] text-white border-[var(--espresso)] shadow-sm'
                      : 'bg-white text-[var(--espresso)] border-[rgba(212,196,180,0.5)] hover:bg-[var(--cream)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {formData.calcMethod === 'lmp' && (
              <div>
                <label className="block text-xs font-semibold text-[var(--mocha)] mb-1">
                  First day of Last Menstrual Period (LMP):
                </label>
                <input
                  type="date"
                  value={formData.lmpDate}
                  onChange={(e) => setFormData({ ...formData, lmpDate: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl focus:ring-2 focus:ring-[var(--terracotta)] focus:outline-none text-sm text-[var(--espresso)] font-medium shadow-xs"
                />
              </div>
            )}

            {formData.calcMethod === 'edd' && (
              <div>
                <label className="block text-xs font-semibold text-[var(--mocha)] mb-1">
                  Expected Delivery Date (EDD):
                </label>
                <input
                  type="date"
                  value={formData.eddDate}
                  onChange={(e) => setFormData({ ...formData, eddDate: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl focus:ring-2 focus:ring-[var(--terracotta)] focus:outline-none text-sm text-[var(--espresso)] font-medium shadow-xs"
                />
              </div>
            )}

            {formData.calcMethod === 'manual' && (
              <div>
                <label className="block text-xs font-semibold text-[var(--mocha)] mb-1">
                  Current Week of Pregnancy (1 - 40):
                </label>
                <input
                  type="number"
                  min="1"
                  max="40"
                  value={formData.manualWeek}
                  onChange={(e) => setFormData({ ...formData, manualWeek: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl focus:ring-2 focus:ring-[var(--terracotta)] focus:outline-none text-sm text-[var(--espresso)] font-medium shadow-xs"
                />
              </div>
            )}

            {/* Calculated Preview Box */}
            <div className="bg-gradient-to-r from-[#fbf0ec] to-[#f7eedf] p-4 rounded-2xl border border-[rgba(201,159,126,0.3)] flex items-center justify-between mt-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--terracotta)] text-white flex items-center justify-center font-extrabold text-sm shadow-xs">
                  W{calculated.week}
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--espresso)]">Computed Pregnancy Status</p>
                  <p className="text-xs text-[var(--terracotta)] font-semibold">
                    Week {calculated.week} • Trimester {calculated.trimester} ({calculated.trimester === 1 ? '1st' : calculated.trimester === 2 ? '2nd' : '3rd'})
                  </p>
                </div>
              </div>
              <span className="text-[10px] uppercase font-bold text-[var(--gold-dark)] bg-white px-2.5 py-1 rounded-full border border-[rgba(201,159,126,0.3)]">
                Auto-calculated
              </span>
            </div>
          </div>
        )}

        {/* Step 3: Healthcare Provider Info */}
        {step === 3 && (
          <div className="space-y-4 relative z-10">
            <div className="bg-[#edf3ef] p-3.5 rounded-2xl border border-[rgba(124,144,130,0.25)] mb-2">
              <p className="text-xs text-[var(--sage)] font-medium leading-relaxed">
                🏥 Keep your clinic details handy for quick access to upcoming prenatal appointments.
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--espresso)] uppercase tracking-wider mb-1.5">
                Primary Clinic / Hospital
              </label>
              <div className="relative">
                <Hospital className="absolute left-3.5 top-3 w-4 h-4 text-[var(--sage)]" />
                <input
                  type="text"
                  value={formData.clinicName}
                  onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
                  placeholder="e.g. City Maternal Health Center"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl focus:ring-2 focus:ring-[var(--sage)] focus:outline-none text-sm text-[var(--espresso)] font-medium shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--espresso)] uppercase tracking-wider mb-1.5">
                Doctor / Obstetrician / Midwife Name
              </label>
              <input
                type="text"
                value={formData.doctorName}
                onChange={(e) => setFormData({ ...formData, doctorName: e.target.value })}
                placeholder="e.g. Dr. Sarah Jenkins"
                className="w-full px-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl focus:ring-2 focus:ring-[var(--sage)] focus:outline-none text-sm text-[var(--espresso)] font-medium shadow-xs"
              />
            </div>

            {/* Summary Confirmation */}
            <div className="bg-[#edf3ef]/80 p-3.5 rounded-2xl border border-[rgba(124,144,130,0.3)] flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[var(--sage)] flex-shrink-0" />
              <div className="text-xs text-[#2c3d31]">
                <span className="font-semibold">Ready to start!</span> Profile will set you at{' '}
                <span className="font-bold">Week {calculated.week}</span> (Trimester {calculated.trimester}).
              </div>
            </div>
          </div>
        )}

        {/* Modal Action Footer */}
        <div className="mt-8 flex items-center justify-between relative z-10 pt-4 border-t border-[rgba(212,196,180,0.3)]">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-4 py-2 text-xs font-bold text-[var(--mocha)] hover:text-[var(--espresso)] transition-colors"
            >
              Back
            </button>
          ) : (
            <div></div>
          )}

          <button
            type="button"
            onClick={handleNext}
            className="btn-peaceful-gold"
          >
            {step === 3 ? 'Complete Setup' : 'Continue'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
