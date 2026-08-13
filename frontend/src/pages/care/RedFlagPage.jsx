import React from 'react';
import { ShieldAlert, PhoneCall, Hospital, AlertCircle, HeartHandshake, ExternalLink, Info, Stethoscope } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { WarningSignsAccordion } from '../../components/WarningSignsAccordion';
import { useUser } from '../../context/UserContext';

export const RedFlagPage = ({ onBack }) => {
  const { user } = useUser();

  return (
    <WellnessPageShell
      icon={ShieldAlert}
      title="Emergency Safety & Red-Flag Warnings"
      subtitle="Recognize key maternal warning signs — soft progressive disclosure & 24/7 care guidance"
      accentColor="rose"
      onBack={onBack}
    >
      <div className="space-y-6">

        {/* Emergency Action Banner */}
        <div className="bg-gradient-to-r from-rose-500 via-rose-600 to-purple-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-rose-200/50 relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <span className="px-3.5 py-1 bg-white/20 backdrop-blur-md rounded-full text-[11px] font-extrabold uppercase tracking-wider">
                🚨 Emergency Quick Response
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">When Should I Seek Immediate Care?</h2>
              <p className="text-xs sm:text-sm text-rose-100 max-w-xl leading-relaxed font-medium">
                If you experience any of the warning signs below, do not hesitate. Prompt evaluation protects both mother and baby.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 flex-shrink-0 w-full md:w-auto">
              <a
                href="tel:911"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-white text-rose-600 hover:bg-rose-50 font-extrabold text-xs rounded-2xl shadow-lg transition-transform hover:scale-105"
              >
                <PhoneCall className="w-4 h-4 text-rose-600" />
                Call Emergency (911 / 112)
              </a>

              <button
                onClick={() => alert(`Contacting Clinic: ${user.clinicName || 'City Maternity Clinic'} - Hotline: +1 (800) 555-CARE`)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-rose-900/40 hover:bg-rose-900/60 text-white font-extrabold text-xs rounded-2xl border border-white/30 backdrop-blur-md transition-transform hover:scale-105"
              >
                <Hospital className="w-4 h-4 text-rose-200" />
                Contact My Clinic
              </button>
            </div>
          </div>
        </div>

        {/* Warning Signs Interactive Accordion */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-gray-900 font-heading">
              Maternal & Postpartum Warning Signs
            </h3>
            <span className="text-xs text-rose-600 font-bold bg-rose-50 px-3 py-1 rounded-full border border-rose-100">
              Interactive Progressive Disclosure
            </span>
          </div>

          {/* Render Accordion */}
          <WarningSignsAccordion />
        </div>

        {/* Clinical Disclaimer Box */}
        <div className="bg-white/80 backdrop-blur-md border border-rose-100 rounded-3xl p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-extrabold text-gray-900">Clinical Support Note</h4>
            <p className="text-xs text-gray-600 leading-relaxed font-medium">
              This screening tool provides educational guidance only and is not a substitute for professional clinical judgment. Always contact your healthcare provider or visit emergency triage if you feel unwell or concerned.
            </p>
          </div>
        </div>

      </div>
    </WellnessPageShell>
  );
};
