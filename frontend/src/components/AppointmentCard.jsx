import React from 'react';
import { useUser } from '../context/UserContext';
import { useApi } from '../hooks/useApi';
import { useAsyncData } from '../hooks/useAsyncData';
import { Clock, MapPin, User, Bell, Stethoscope, ArrowRight } from 'lucide-react';
import { SkeletonAppointmentCard } from './SkeletonLoader';
import { SkeletonTransition } from './motion';

const DEFAULT = {
  title: '20-Week Routine Checkup & Anatomy Scan',
  date: '2026-08-22T10:30',
  doctor: 'Dr. Nair',
  clinic: 'Maternal Care Clinic',
  notes: 'Bring hydration tracker notes and lab results.',
};

export const AppointmentCard = () => {
  const { user } = useUser();
  const api = useApi();

  const { data: apiAppointments, loading } = useAsyncData(
    () => api.getAppointments(),
    { fallback: [DEFAULT], cacheKey: 'mh_appointments' }
  );

  const list = apiAppointments?.length > 0 ? apiAppointments : [DEFAULT];
  const appt = list[0] || DEFAULT;
  const dateStr = appt.datetime || appt.appointment_datetime || appt.date || DEFAULT.date;
  const apptDate = new Date(dateStr);
  const diffDays = Math.ceil((apptDate - new Date()) / (1000 * 60 * 60 * 24));

  const countdownText = isNaN(diffDays)
    ? 'Scheduled'
    : diffDays === 0 ? 'Today!'
    : diffDays === 1 ? 'Tomorrow'
    : diffDays > 1 ? `In ${diffDays} days`
    : 'Past';

  const doc = appt.clinician_name || appt.doctor || user.doctorName || 'Healthcare Provider';
  const clinic = appt.location || appt.clinic || user.clinicName || 'Maternal Care Clinic';

  return (
    <SkeletonTransition loading={loading} skeleton={<SkeletonAppointmentCard />}>
      <div className="peaceful-card peaceful-card-interactive p-6 sm:p-8 flex flex-col justify-between h-full group">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[rgba(212,196,180,0.35)] mb-5">
            <div>
              <span className="eyebrow-label">Clinical Visit</span>
              <h3 className="text-xl font-serif font-semibold text-[var(--espresso)] mt-0.5">
                Upcoming Appointment
              </h3>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#f7eedf] text-[#8c5e38] border border-[rgba(201,159,126,0.3)] shadow-xs">
              {countdownText}
            </span>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[var(--cream)] border border-[rgba(212,196,180,0.5)] flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                <Stethoscope className="w-5 h-5 text-[var(--gold-dark)]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-[var(--espresso)] group-hover:text-[var(--gold-dark)] transition-colors">
                  {appt.title}
                </h4>
                <p className="text-xs text-[var(--mocha)] flex items-center gap-1 mt-0.5">
                  <User className="w-3.5 h-3.5 text-[var(--taupe)] flex-shrink-0" /> <span className="truncate">{doc}</span>
                </p>
              </div>
            </div>

            {/* Date & Location Row */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[rgba(212,196,180,0.35)]">
              <div className="flex items-center gap-2 text-xs text-[var(--mocha)] min-w-0 font-medium">
                <Clock className="w-3.5 h-3.5 text-[var(--gold-dark)] flex-shrink-0" />
                <span className="truncate">{isNaN(apptDate.getTime()) ? 'Date TBD' :
                  apptDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--mocha)] min-w-0 font-medium">
                <MapPin className="w-3.5 h-3.5 text-[var(--gold-dark)] flex-shrink-0" />
                <span className="truncate">{clinic}</span>
              </div>
            </div>

            {appt.notes && (
              <div className="p-3.5 rounded-xl bg-[var(--cream)] border border-[rgba(212,196,180,0.4)] text-xs text-[var(--mocha)] leading-relaxed">
                <strong className="text-[var(--espresso)] font-semibold">Clinical Note: </strong>
                {appt.notes}
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-[rgba(212,196,180,0.35)] flex items-center justify-between text-xs font-bold text-[var(--espresso)]">
          <span className="flex items-center gap-1.5"><Bell className="w-3.5 h-3.5 text-[var(--gold-dark)]" /> View all schedule</span>
          <div className="w-7 h-7 rounded-full bg-[var(--cream)] border border-[rgba(212,196,180,0.5)] flex items-center justify-center transition-all group-hover:bg-[var(--gold-dark)] group-hover:text-white">
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </SkeletonTransition>
  );
};
