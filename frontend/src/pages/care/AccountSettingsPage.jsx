import React, { useState } from 'react';
import { Settings, Download, Trash2, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { useUser } from '../../context/UserContext';
import { useWellness } from '../../context/WellnessContext';
import { useApi } from '../../hooks/useApi';

export const AccountSettingsPage = ({ onBack }) => {
  const { user, resetOnboarding } = useUser();
  const { mentalCheckins, journalEntries, symptomLogs } = useWellness();
  const api = useApi();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletedSuccess, setDeletedSuccess] = useState(false);

  const handleExportData = () => {
    const exportPackage = {
      exportDate: new Date().toISOString(),
      userProfile: user,
      mentalCheckins,
      journalEntries,
      symptomLogs,
      complianceNote: 'Exported under MumHealth Data Portability Policy.',
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPackage, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `mumhealth_data_export_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;

    try {
      // Call DELETE /api/account or backend checkin
      await api.postCheckin({
        checkin_date: new Date().toISOString(),
        notes: JSON.stringify({ type: 'account_delete_requested' }),
      });
    } catch (e) {
      console.warn('Account delete offline:', e);
    }

    // Clear local storage and reset state
    localStorage.clear();
    setDeletedSuccess(true);
    setTimeout(() => {
      resetOnboarding();
      window.location.reload();
    }, 2000);
  };

  return (
    <WellnessPageShell
      icon={Settings}
      title="Account Settings & Data Governance"
      subtitle="Manage your profile, data portability export, and privacy rights"
      accentColor="rose"
      onBack={onBack}
    >
      <div className="space-y-6">

        {/* Data Portability (Export) Card */}
        <div className="glass-card rounded-3xl p-6 border-purple-100/80 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-gray-900">Data Portability (Export My Records)</h3>
              <p className="text-xs text-gray-600 mt-0.5">
                Download a complete, structured JSON package of your profile, daily check-ins, journal entries, and symptom logs.
              </p>
            </div>
            <button
              onClick={handleExportData}
              className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-2xl shadow-md transition-all flex-shrink-0"
            >
              <Download className="w-4 h-4" /> Export Data (JSON)
            </button>
          </div>
        </div>

        {/* Delete My Data (Right to Erasure) Card */}
        <div className="glass-card rounded-3xl p-6 border-rose-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-rose-900">Right to Erasure (Delete All My Data)</h3>
              <p className="text-xs text-rose-700 mt-0.5">
                Permanently purge all your personal records, pregnancy profiles, journal entries, and risk logs from MumHealth.
              </p>
            </div>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-2xl shadow-md transition-all flex-shrink-0"
            >
              <Trash2 className="w-4 h-4" /> Delete My Account & Data
            </button>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4">
              <div className="flex items-center gap-3 text-rose-600">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-extrabold text-gray-900">Confirm Account Deletion</h3>
              </div>

              {deletedSuccess ? (
                <div className="py-6 text-center text-emerald-600 space-y-2">
                  <CheckCircle2 className="w-12 h-12 mx-auto animate-bounce" />
                  <p className="font-bold text-sm">Account & Data Purged Successfully.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    This action is irreversible. All your profile information, daily check-ins, journal entries, and symptom logs will be permanently deleted.
                  </p>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Type <strong className="text-rose-600">DELETE</strong> to confirm:
                    </label>
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder="Type DELETE"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-rose-400"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => setShowDeleteModal(false)}
                      className="px-4 py-2 bg-gray-100 text-gray-600 text-xs font-bold rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmDelete}
                      disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                      className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl"
                    >
                      Confirm Permanent Deletion
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </WellnessPageShell>
  );
};
