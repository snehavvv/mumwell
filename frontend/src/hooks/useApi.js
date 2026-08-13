/**
 * useApi.js
 * =========
 * Thin wrapper around fetch for MumHealth backend API calls.
 * Attaches Bearer token from localStorage if present.
 * Falls back gracefully when backend is unavailable.
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function getToken() {
  return localStorage.getItem('mumhealth_token') || null;
}

async function request(method, path, body = null) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || `HTTP ${res.status}`);
    }
    return res.status === 204 ? null : await res.json();
  } catch (e) {
    // Network error / backend offline — return null so callers fall back to localStorage
    console.warn('[useApi] Request failed, operating in offline mode:', e.message);
    return null;
  }
}

export const useApi = () => ({
  // ─── Daily Check-In ─────────────────────────────────────────────
  postCheckin: (payload) => request('POST', '/api/checkin', payload),
  getCheckins: (limit = 30) => request('GET', `/api/checkin?limit=${limit}`),

  // ─── Journal ────────────────────────────────────────────────────
  getJournals: (limit = 50) => request('GET', `/api/journal?limit=${limit}`),
  postJournal: (payload) => request('POST', '/api/journal', payload),
  putJournal: (id, payload) => request('PUT', `/api/journal/${id}`, payload),
  deleteJournal: (id) => request('DELETE', `/api/journal/${id}`),

  // ─── Pregnancy Weeks ────────────────────────────────────────────
  getPregnancyWeeks: () => request('GET', '/api/pregnancy-weeks'),
  getPregnancyWeek: (week) => request('GET', `/api/pregnancy-weeks/${week}`),

  // ─── Appointments ───────────────────────────────────────────────
  getAppointments: () => request('GET', '/api/appointments'),
  createAppointment: (payload) => request('POST', '/api/appointments', payload),
  deleteAppointment: (id) => request('DELETE', `/api/appointments/${id}`),

  // ─── Medications ────────────────────────────────────────────────
  getMedications: () => request('GET', '/api/medications'),
  createMedication: (payload) => request('POST', '/api/medications', payload),
  deleteMedication: (id) => request('DELETE', `/api/medications/${id}`),

  // ─── Knowledge Hub ──────────────────────────────────────────────
  getKnowledgeArticles: (category) => {
    const params = category ? `?category=${encodeURIComponent(category)}` : '';
    return request('GET', `/api/knowledge${params}`);
  },
  getKnowledgeArticle: (id) => request('GET', `/api/knowledge/${id}`),

  // ─── Partner Tips ───────────────────────────────────────────────
  getPartnerTips: (userId) => {
    const params = userId ? `?user_id=${encodeURIComponent(userId)}` : '';
    return request('GET', `/api/partner-tips${params}`);
  },

  // ─── Profile ────────────────────────────────────────────────────
  getProfile: () => request('GET', '/api/profile'),
  updateProfile: (payload) => request('PUT', '/api/profile', payload),

  // ─── Risk ───────────────────────────────────────────────────────
  getRiskHistory: () => request('GET', '/api/risk/history'),
  postRiskPredict: (payload) => request('POST', '/api/risk/predict', payload),

  // ─── Documents / Vault ──────────────────────────────────────────
  getDocuments: () => request('GET', '/api/documents'),
  deleteDocument: (id) => request('DELETE', `/api/documents/${id}`),
});
