import React, { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, FileText, AlertCircle, X } from 'lucide-react';
import { useApi } from '../../hooks/useApi';

export const ConsentModal = ({ isOpen, onClose, onConsented }) => {
  const api = useApi();
  const [dataProcessing, setDataProcessing] = useState(true);
  const [mlPrediction, setMlPrediction] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleAccept = async () => {
    setSubmitting(true);
    try {
      // Record consent with version and timestamp to backend
      const res = await api.postCheckin({
        checkin_date: new Date().toISOString(),
        notes: JSON.stringify({ consent: "v1.0", data_processing: dataProcessing, ml_risk_prediction: mlPrediction }),
      });
      localStorage.setItem('mumhealth_consent_v1', 'true');
      if (onConsented) onConsented();
      onClose();
    } catch (e) {
      console.warn('Consent save offline:', e);
      localStorage.setItem('mumhealth_consent_v1', 'true');
      if (onConsented) onConsented();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-purple-100 relative space-y-5">
        
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold flex-shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">Informed Consent Gate</h2>
            <p className="text-xs text-purple-700 font-semibold">Required before using Risk Triage Screening</p>
          </div>
        </div>

        {/* Content explanation */}
        <div className="space-y-3 bg-purple-50/60 p-4 rounded-2xl border border-purple-100 text-xs text-gray-700 leading-relaxed">
          <div className="flex items-start gap-2">
            <Lock className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Data Privacy & Encryption:</strong> Your physiological readings (Age, BP, Blood Sugar, Heart Rate) are processed securely to evaluate triage risk screening indicators.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <FileText className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Non-Diagnostic Screening Aid:</strong> ML risk probability outputs are triage screening aids only and <strong>never replace professional medical evaluation</strong> by your clinician.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Right to Withdraw & Erasure:</strong> You retain full data portability and can export or permanently delete all your health records at any time in Account Settings.
            </p>
          </div>
        </div>

        {/* Checkboxes */}
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer text-xs font-semibold text-gray-800">
            <input
              type="checkbox"
              checked={dataProcessing}
              onChange={(e) => setDataProcessing(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600 focus:ring-purple-400"
            />
            <span>I consent to health data processing for wellness triage monitoring (v1.0)</span>
          </label>

          <label className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer text-xs font-semibold text-gray-800">
            <input
              type="checkbox"
              checked={mlPrediction}
              onChange={(e) => setMlPrediction(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600 focus:ring-purple-400"
            />
            <span>I consent to machine learning screening evaluation with SHAP factor breakdown</span>
          </label>
        </div>

        {/* Action Button */}
        <button
          onClick={handleAccept}
          disabled={!dataProcessing || !mlPrediction || submitting}
          className="w-full py-3 bg-gradient-to-r from-purple-600 to-rose-500 hover:from-purple-700 hover:to-rose-600 text-white font-bold text-xs rounded-2xl shadow-lg shadow-purple-200 disabled:opacity-50 transition-all"
        >
          {submitting ? 'Recording Consent...' : 'Accept Informed Consent & Continue'}
        </button>
      </div>
    </div>
  );
};
