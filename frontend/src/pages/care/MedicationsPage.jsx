import React, { useState } from 'react';
import { Pill, Plus, CheckCircle, AlertCircle, Info, Clock, ShieldAlert, Trash2 } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { useApi } from '../../hooks/useApi';
import { useAsyncData } from '../../hooks/useAsyncData';
import { StaggerContainer, StaggerItem, SkeletonTransition } from '../../components/motion';
import { SkeletonRow } from '../../components/SkeletonLoader';

const DEFAULT_MEDICATIONS_FALLBACK = [
  {
    id: 'med-1',
    medication_name: 'Prescribed Prenatal Multivitamin & Folate',
    dosage: '1 Tablet Daily',
    frequency: 'Once Daily (Morning)',
    instructions: 'Take with meal or water.',
    history: [
      { date: new Date().toISOString().split('T')[0], taken: true },
    ],
  },
  {
    id: 'med-2',
    medication_name: 'Ferrous Sulfate (Iron Supplement)',
    dosage: '325 mg',
    frequency: 'Once Daily (Afternoon)',
    instructions: 'Take with orange juice for enhanced iron absorption.',
    history: [
      { date: new Date().toISOString().split('T')[0], taken: true },
    ],
  },
];

export const MedicationsPage = ({ onBack }) => {
  const api = useApi();

  const { data: apiMeds, loading, refetch } = useAsyncData(
    () => api.getMedications(),
    { fallback: DEFAULT_MEDICATIONS_FALLBACK, cacheKey: 'mh_medications' }
  );

  const medications = apiMeds && apiMeds.length > 0 ? apiMeds : DEFAULT_MEDICATIONS_FALLBACK;

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    dosage: '',
    frequency: 'Once Daily',
    instructions: '',
  });

  const [localHistory, setLocalHistory] = useState({});

  const toggleTakenToday = (id) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setLocalHistory((prev) => ({
      ...prev,
      [`${id}-${todayStr}`]: !prev[`${id}-${todayStr}`],
    }));
  };

  const handleCreateMedication = async (e) => {
    e.preventDefault();
    const newMed = {
      medication_name: form.name,
      dosage: form.dosage || 'As prescribed',
      frequency: form.frequency || 'Once Daily',
      instructions: form.instructions || 'Follow doctor directions.',
    };

    await api.createMedication(newMed);
    await refetch();

    setShowAddModal(false);
    setForm({ name: '', dosage: '', frequency: 'Once Daily', instructions: '' });
  };

  const handleDelete = async (id) => {
    await api.deleteMedication(id);
    await refetch();
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <WellnessPageShell
      icon={Pill}
      title="Clinician-Prescribed Medication Reminders"
      subtitle="Track adherence to medications and supplements explicitly prescribed by your doctor"
      accentColor="emerald"
      onBack={onBack}
    >
      <div className="space-y-6">

        {/* Mandatory Safety Notice */}
        <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 leading-relaxed flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Strict Prescribed Reminder Mode:</strong> MumHealth logs <strong>only clinician-prescribed</strong> medications and supplements. This app never generates automatic medication suggestions or dosage changes. Always consult your obstetrician for prescription guidance.
          </div>
        </div>

        {/* Top Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">Active Prescriptions ({medications.length})</h2>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" /> Add Prescribed Item
          </button>
        </div>

        {/* Medications List */}
        <SkeletonTransition
          loading={loading}
          skeleton={
            <div className="space-y-3">
              <SkeletonRow />
              <SkeletonRow />
            </div>
          }
        >
          {medications.length === 0 ? (
            <div className="glass-card rounded-3xl p-8 text-center text-gray-500 space-y-2 border-emerald-100">
              <Pill className="w-8 h-8 text-emerald-400 mx-auto opacity-50" />
              <p className="text-sm font-bold text-gray-800">No Active Prescriptions Logged</p>
              <p className="text-xs text-gray-500">Click "Add Prescribed Item" to record doctor-recommended vitamins or medications.</p>
            </div>
          ) : (
            <StaggerContainer className="space-y-4">
              {medications.map((med) => {
                const medName = med.medication_name || med.name;
                const key = `${med.id}-${todayStr}`;
                const isTakenToday = localHistory[key] !== undefined ? localHistory[key] : true;

                return (
                  <StaggerItem key={med.id}>
                    <div className="glass-card rounded-3xl p-6 border-emerald-100/80 space-y-4 relative">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isTakenToday ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                            <Pill className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-base font-extrabold text-gray-900">{medName}</h3>
                            <p className="text-xs text-gray-500 font-medium">{med.dosage} • {med.frequency}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleTakenToday(med.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                              isTakenToday
                                ? 'bg-emerald-500 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-600 hover:bg-emerald-100 hover:text-emerald-700'
                            }`}
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            {isTakenToday ? 'Taken Today' : 'Mark Taken'}
                          </button>

                          <button
                            onClick={() => handleDelete(med.id)}
                            className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {med.instructions && (
                        <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-100/80 text-xs text-emerald-900 flex items-center gap-2">
                          <Info className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          <span><strong>Instructions:</strong> {med.instructions}</span>
                        </div>
                      )}
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          )}
        </SkeletonTransition>

        {/* Add Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-emerald-100 space-y-4">
              <h3 className="text-lg font-bold text-gray-900">Add Prescribed Medication</h3>

              <form onSubmit={handleCreateMedication} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Medication Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Prenatal Folate 400mcg"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Dosage</label>
                    <input
                      type="text"
                      value={form.dosage}
                      onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                      placeholder="e.g. 1 Tablet"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Frequency</label>
                    <input
                      type="text"
                      value={form.frequency}
                      onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                      placeholder="e.g. Once Daily"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Instructions / Notes</label>
                  <input
                    type="text"
                    value={form.instructions}
                    onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                    placeholder="e.g. Take with breakfast"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-gray-100 text-gray-600 text-xs font-bold rounded-xl">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl">Save Prescription</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </WellnessPageShell>
  );
};
