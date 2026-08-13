import React, { useState } from 'react';
import { Calendar, Clock, MapPin, User, Plus, Trash2, CheckCircle2, HelpCircle, FileText } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { useUser } from '../../context/UserContext';
import { useApi } from '../../hooks/useApi';
import { useAsyncData } from '../../hooks/useAsyncData';
import { SkeletonAppointmentCard } from '../../components/SkeletonLoader';
import { StaggerContainer, StaggerItem, SkeletonTransition } from '../../components/motion';

const DEFAULT_APPOINTMENT_FALLBACK = [
  {
    id: 'app-1',
    title: '20-Week Routine Checkup & Anatomy Scan',
    datetime: '2026-08-22T10:30',
    location: 'Maternal Care Clinic',
    doctor: 'Dr. Nair',
    type: 'Ultrasound Scan',
    notes: 'Bring hydration tracker notes and lab results.',
    questions: [
      'How is baby’s growth measurement matching gestational week?',
      'Are there any specific sleeping position recommendations for my stage?',
      'When should I schedule the glucose screening test?',
    ],
  },
];

export const AppointmentsPage = ({ onBack }) => {
  const { user } = useUser();
  const api = useApi();

  const { data: apiAppointments, loading, refetch } = useAsyncData(
    () => api.getAppointments(),
    { fallback: DEFAULT_APPOINTMENT_FALLBACK, cacheKey: 'mh_appointments' }
  );

  const appointments = apiAppointments || DEFAULT_APPOINTMENT_FALLBACK;

  const [form, setForm] = useState({
    title: '',
    datetime: '',
    location: user.clinicName || '',
    doctor: user.doctorName || '',
    type: 'Routine Visit',
    notes: '',
    newQuestion: '',
  });

  const [questionsList, setQuestionsList] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (form.newQuestion.trim()) {
      setQuestionsList([...questionsList, form.newQuestion.trim()]);
      setForm({ ...form, newQuestion: '' });
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    const newApp = {
      title: form.title,
      appointment_datetime: form.datetime ? new Date(form.datetime).toISOString() : new Date().toISOString(),
      location: form.location || 'Maternal Care Clinic',
      clinician_name: form.doctor || 'Healthcare Provider',
      appointment_type: form.type || 'Routine Visit',
      notes: form.notes || (questionsList.length ? `Questions: ${questionsList.join('; ')}` : ''),
    };

    await api.createAppointment(newApp);
    await refetch();

    setShowAddModal(false);
    setForm({ title: '', datetime: '', location: user.clinicName || '', doctor: user.doctorName || '', type: 'Routine Visit', notes: '', newQuestion: '' });
    setQuestionsList([]);
  };

  const handleDelete = async (id) => {
    await api.deleteAppointment(id);
    await refetch();
  };

  return (
    <WellnessPageShell
      icon={Calendar}
      title="Doctor Appointment Manager"
      subtitle="Organize your prenatal visits, practitioner notes, and questions for your doctor"
      accentColor="purple"
      onBack={onBack}
    >
      <div className="space-y-6">

        {/* Top Action Bar */}
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">Scheduled Prenatal Visits ({appointments.length})</h2>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" /> Add Appointment
          </button>
        </div>

        {/* Appointments List */}
        <SkeletonTransition
          loading={loading}
          skeleton={
            <div className="space-y-4">
              <SkeletonAppointmentCard />
              <SkeletonAppointmentCard />
            </div>
          }
        >
          {appointments.length === 0 ? (
            <div className="glass-card rounded-3xl p-8 text-center text-gray-500 space-y-2 border-purple-100">
              <Calendar className="w-8 h-8 text-purple-400 mx-auto opacity-50" />
              <p className="text-sm font-bold text-gray-800">No Upcoming Appointments</p>
              <p className="text-xs text-gray-500">Click "Add Appointment" to schedule your next prenatal checkup.</p>
            </div>
          ) : (
            <StaggerContainer className="space-y-4">
              {appointments.map((app) => {
                const appDate = app.datetime || app.appointment_datetime;
                const appDoctor = app.doctor || app.clinician_name || user.doctorName || 'Healthcare Provider';
                const appLocation = app.location || user.clinicName || 'Maternal Care Clinic';
                const appType = app.type || app.appointment_type || 'Prenatal Checkup';

                return (
                  <StaggerItem key={app.id}>
                    <div className="glass-card rounded-3xl p-6 border-purple-100/80 space-y-4 relative">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                            {appType}
                          </span>
                          <h3 className="text-base font-extrabold text-gray-900 mt-1">{app.title}</h3>
                          <p className="text-xs text-purple-700 font-semibold flex items-center gap-1 mt-0.5">
                            <User className="w-3.5 h-3.5" /> {appDoctor}
                          </p>
                        </div>

                        <button
                          onClick={() => handleDelete(app.id)}
                          className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-700 bg-purple-50/50 p-3.5 rounded-2xl border border-purple-100">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-purple-500" />
                          <span>
                            {appDate
                              ? new Date(appDate).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                              : 'Scheduled'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-purple-500" />
                          <span className="truncate">{appLocation}</span>
                        </div>
                      </div>

                      {/* Notes / Questions Section */}
                      {(app.notes || (app.questions && app.questions.length > 0)) && (
                        <div className="space-y-2 pt-2 border-t border-purple-100">
                          {app.notes && (
                            <p className="text-xs text-gray-600">
                              <strong className="text-gray-800">Notes:</strong> {app.notes}
                            </p>
                          )}
                          {app.questions && app.questions.length > 0 && (
                            <div>
                              <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5 mb-1.5">
                                <HelpCircle className="w-4 h-4 text-purple-600" /> Questions to Ask Your Doctor
                              </h4>
                              <ul className="space-y-1.5">
                                {app.questions.map((q, idx) => (
                                  <li key={idx} className="text-xs text-gray-700 flex items-start gap-2 bg-white p-2.5 rounded-xl border border-gray-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
                                    <span>{q}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          )}
        </SkeletonTransition>

        {/* Add Appointment Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4">
              <h3 className="text-lg font-bold text-gray-900">New Prenatal Appointment</h3>

              <form onSubmit={handleCreateAppointment} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Appointment Title</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. 24-Week Glucose Checkup"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-purple-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={form.datetime}
                      onChange={(e) => setForm({ ...form, datetime: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-purple-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Visit Type</label>
                    <input
                      type="text"
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                      placeholder="e.g. Routine / Scan"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-purple-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Questions to Ask Doctor</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={form.newQuestion}
                      onChange={(e) => setForm({ ...form, newQuestion: e.target.value })}
                      placeholder="Add a question..."
                      className="flex-1 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900"
                    />
                    <button type="button" onClick={handleAddQuestion} className="px-3 py-1.5 bg-purple-100 text-purple-700 font-bold text-xs rounded-xl">Add</button>
                  </div>
                  {questionsList.map((q, i) => (
                    <p key={i} className="text-xs text-purple-900 bg-purple-50 p-1.5 rounded-lg mb-1">✓ {q}</p>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-gray-100 text-gray-600 text-xs font-bold rounded-xl">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-purple-600 text-white font-bold text-xs rounded-xl">Save Appointment</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </WellnessPageShell>
  );
};
