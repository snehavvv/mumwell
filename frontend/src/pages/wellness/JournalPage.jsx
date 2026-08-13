import React, { useState, useMemo } from 'react';
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { BookOpen, Lock, Plus, Search, Pencil, Trash2, Calendar, X, Check } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { useApi } from '../../hooks/useApi';

const MOOD_TAGS = [
  { emoji: '😌', label: 'Calm' },
  { emoji: '😊', label: 'Happy' },
  { emoji: '✨', label: 'Grateful' },
  { emoji: '😴', label: 'Tired' },
  { emoji: '🌧️', label: 'Heavy' },
  { emoji: '😔', label: 'Sad' },
];

const MOOD_COLORS = {
  '😌': 'bg-purple-100 border-purple-300',
  '😊': 'bg-rose-100 border-rose-300',
  '✨': 'bg-amber-100 border-amber-300',
  '😴': 'bg-blue-100 border-blue-300',
  '🌧️': 'bg-slate-100 border-slate-300',
  '😔': 'bg-gray-100 border-gray-300',
};

const HEATMAP_COLORS = {
  '😊': '#fda4af', '✨': '#fcd34d', '😌': '#c084fc',
  '😴': '#93c5fd', '🌧️': '#94a3b8', '😔': '#d1d5db', null: '#f3f4f6',
};

export const JournalPage = ({ onBack }) => {
  const { journalEntries, addJournalEntry, updateJournalEntry, deleteJournalEntry } = useWellness();
  const api = useApi();

  const [view, setView] = useState('list');   // 'list' | 'write' | 'edit'
  const [search, setSearch] = useState('');
  const [filterMood, setFilterMood] = useState(null);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ title: '', body: '', moodTag: '😊' });
  const [saved, setSaved] = useState(false);

  const today = new Date();
  const monthDays = eachDayOfInterval({ start: startOfMonth(today), end: endOfMonth(today) });
  const firstDayOfWeek = startOfMonth(today).getDay(); // 0 = Sunday

  const filteredEntries = useMemo(() => {
    return journalEntries.filter((e) => {
      if (filterMood && e.moodTag !== filterMood) return false;
      if (search) {
        const q = search.toLowerCase();
        return (e.title || '').toLowerCase().includes(q) || e.body.toLowerCase().includes(q);
      }
      return true;
    });
  }, [journalEntries, filterMood, search]);

  const openNew = () => { setForm({ title: '', body: '', moodTag: '😊' }); setEditId(null); setView('write'); };
  const openEdit = (entry) => { setForm({ title: entry.title || '', body: entry.body, moodTag: entry.moodTag }); setEditId(entry.id); setView('edit'); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.body.trim()) return;
    if (editId) {
      updateJournalEntry(editId, { ...form, date: journalEntries.find((e) => e.id === editId)?.date || format(today, 'yyyy-MM-dd') });
      await api.putJournal(editId, { title: form.title, body: form.body, mood_tag: form.moodTag, entry_date: new Date().toISOString() });
    } else {
      addJournalEntry({ ...form, date: format(today, 'yyyy-MM-dd') });
      await api.postJournal({ title: form.title, body: form.body, mood_tag: form.moodTag, entry_date: new Date().toISOString() });
    }
    setSaved(true);
    setTimeout(() => { setSaved(false); setView('list'); }, 1000);
  };

  const handleDelete = async (id) => {
    deleteJournalEntry(id);
    await api.deleteJournal(id);
  };

  return (
    <WellnessPageShell icon={BookOpen} title="Emotional Wellness Journal" subtitle="A private, encrypted space to reflect on your thoughts and feelings" onBack={onBack}>

      {/* Privacy Badge */}
      <div className="flex items-center gap-2 px-4 py-2 bg-[#f7eedf] border border-[rgba(201,159,126,0.3)] rounded-2xl w-fit mb-5">
        <Lock className="w-4 h-4 text-[var(--gold-dark)]" />
        <span className="text-xs font-bold text-[#8c5e38]">Encrypted & Private — Your journal entries are protected at rest</span>
      </div>

      {/* Write / Edit View */}
      {(view === 'write' || view === 'edit') && (
        <div className="peaceful-card p-6 space-y-5 max-w-2xl mx-auto">
          <div className="flex items-center justify-between pb-3 border-b border-[rgba(212,196,180,0.35)]">
            <h2 className="font-serif font-semibold text-lg text-[var(--espresso)]">{view === 'edit' ? 'Edit Entry' : 'New Journal Entry'}</h2>
            <button onClick={() => setView('list')} className="p-1.5 rounded-xl text-[var(--taupe)] hover:text-[var(--espresso)] hover:bg-[var(--cream)]">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Entry title (optional)..."
              className="w-full px-4 py-2.5 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl text-xs font-medium text-[var(--espresso)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] shadow-xs"
            />

            {/* Mood Tag Picker */}
            <div>
              <p className="text-xs font-bold text-[var(--espresso)] uppercase tracking-wider mb-2">How are you feeling right now?</p>
              <div className="flex flex-wrap gap-2">
                {MOOD_TAGS.map((m) => (
                  <button
                    key={m.emoji}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, moodTag: m.emoji }))}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                      form.moodTag === m.emoji ? 'bg-[#f7eedf] border-[var(--gold)] text-[#8c5e38] scale-105 shadow-xs' : 'bg-white border-[rgba(212,196,180,0.5)] text-[var(--mocha)] hover:bg-[var(--cream)]'
                    }`}
                  >
                    <span className="text-base">{m.emoji}</span> {m.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={8}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="Write freely... This is your safe, private space. Your thoughts, feelings, moments of gratitude, or anything on your heart today..."
              className="w-full p-4 bg-white border border-[rgba(212,196,180,0.5)] rounded-2xl text-xs font-medium text-[var(--espresso)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] resize-none leading-relaxed shadow-xs"
              required
            />

            <button
              type="submit"
              className="btn-peaceful-gold w-full justify-center py-3 text-xs shadow-md"
            >
              {saved ? <><Check className="w-4 h-4" /> Saved!</> : view === 'edit' ? 'Update Entry' : 'Save Entry 🔒'}
            </button>
          </form>
        </div>
      )}

      {/* List + Calendar View */}
      {view === 'list' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left: List of Entries */}
          <div className="lg:col-span-7 space-y-4">
            {/* Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-[var(--taupe)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search your journal..."
                  className="w-full pl-9 pr-4 py-2 bg-white border border-[rgba(212,196,180,0.5)] rounded-xl text-xs font-medium text-[var(--espresso)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] shadow-xs"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setFilterMood(null)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${!filterMood ? 'bg-[var(--espresso)] text-white' : 'bg-white border border-[rgba(212,196,180,0.5)] text-[var(--mocha)] hover:bg-[var(--cream)]'}`}
                >All</button>
                {MOOD_TAGS.map((m) => (
                  <button
                    key={m.emoji}
                    onClick={() => setFilterMood(filterMood === m.emoji ? null : m.emoji)}
                    className={`p-1.5 rounded-xl text-base transition-all ${filterMood === m.emoji ? 'bg-[#f7eedf] scale-110 border border-[var(--gold)]' : 'hover:bg-[var(--cream)]'}`}
                    title={m.label}
                  >{m.emoji}</button>
                ))}
              </div>
              <button
                onClick={openNew}
                className="btn-peaceful-gold text-xs px-4 py-2 flex-shrink-0"
              >
                <Plus className="w-4 h-4" /> New Entry
              </button>
            </div>

            {/* Entry List */}
            <div className="space-y-3">
              {filteredEntries.length === 0 && (
                <div className="peaceful-card p-12 text-center text-[var(--taupe)]">
                  <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-40 text-[var(--gold-dark)]" />
                  <p className="text-xs font-medium">No journal entries yet. Start writing! 🌸</p>
                </div>
              )}
              {filteredEntries.map((entry) => (
                <div key={entry.id} className="peaceful-card peaceful-card-interactive p-4 group">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span className="text-2xl flex-shrink-0 mt-0.5">{entry.moodTag}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-bold text-[var(--espresso)] truncate">
                            {entry.title || 'Untitled Entry'}
                          </h3>
                          <span className="text-[10px] text-[var(--taupe)] font-semibold flex-shrink-0">
                            {format(parseISO(entry.date), 'MMM d, yyyy')}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--mocha)] line-clamp-2 leading-relaxed font-medium">{entry.body}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <button onClick={() => openEdit(entry)} className="p-1.5 text-[var(--taupe)] hover:text-[var(--espresso)] hover:bg-[var(--cream)] rounded-lg">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(entry.id)} className="p-1.5 text-[var(--taupe)] hover:text-[var(--terracotta)] hover:bg-[#fbf0ec] rounded-lg">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Monthly Calendar Heatmap */}
          <div className="lg:col-span-5">
            <div className="peaceful-card p-5 sticky top-20">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[rgba(212,196,180,0.35)]">
                <Calendar className="w-4 h-4 text-[var(--gold-dark)]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--espresso)]">
                  {format(today, 'MMMM yyyy')} — Emotional Calendar
                </h3>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <div key={d} className="text-center text-[10px] font-bold text-[var(--taupe)]">{d}</div>
                ))}
              </div>

              {/* Empty cells for offset */}
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {monthDays.map((day) => {
                  const dayStr = format(day, 'yyyy-MM-dd');
                  const entry = journalEntries.find((e) => e.date === dayStr);
                  const bgColor = entry ? (HEATMAP_COLORS[entry.moodTag] || '#e8d0bd') : '#f9f5f0';
                  const isToday = isSameDay(day, today);
                  return (
                    <div
                      key={dayStr}
                      title={entry ? `${format(day, 'MMM d')}: ${entry.moodTag} ${entry.title || ''}` : format(day, 'MMM d')}
                      className={`aspect-square rounded-lg flex items-center justify-center cursor-default transition-transform hover:scale-110 ${isToday ? 'ring-2 ring-[var(--gold-dark)]' : ''}`}
                      style={{ backgroundColor: bgColor }}
                    >
                      <span className="text-[10px] font-bold text-[var(--espresso)]">
                        {format(day, 'd')}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-4 flex flex-wrap gap-2.5 pt-3 border-t border-[rgba(212,196,180,0.35)]">
                {MOOD_TAGS.map((m) => (
                  <div key={m.emoji} className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: HEATMAP_COLORS[m.emoji] }} />
                    <span className="text-[10px] text-[var(--mocha)] font-medium">{m.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </WellnessPageShell>
  );
};
