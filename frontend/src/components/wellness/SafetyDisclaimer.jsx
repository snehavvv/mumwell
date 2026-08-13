import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const SafetyDisclaimer = ({ variant = 'symptom' }) => {
  const messages = {
    symptom:
      'These symptoms may have several causes. If any are severe, sudden, persistent, or feel unusual for you, please contact your healthcare professional immediately.',
    mental:
      'This is a personal wellness reflection tool — not a clinical assessment. If you are feeling persistently low, overwhelmed, or distressed, please reach out to your midwife, GP, or a mental health professional. You deserve support. 💛',
    nutrition:
      'The information here is for general educational awareness only. For personalised dietary advice, supplement recommendations, or specific dosages, please consult your healthcare provider or a registered dietitian.',
    general:
      'MumHealth provides general wellness tracking and educational content. It is not a substitute for professional medical advice, diagnosis, or treatment.',
  };

  const colours = {
    symptom: 'bg-amber-50 border-amber-200 text-amber-900',
    mental: 'bg-purple-50 border-purple-200 text-purple-900',
    nutrition: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    general: 'bg-rose-50 border-rose-200 text-rose-900',
  };

  return (
    <div className={`flex items-start gap-3 p-3.5 rounded-2xl border ${colours[variant]}`}>
      <ShieldAlert className="w-4 h-4 mt-0.5 flex-shrink-0 opacity-70" />
      <p className="text-xs leading-relaxed">{messages[variant]}</p>
    </div>
  );
};
