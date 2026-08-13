import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../context/UserContext';
import { Plus, Check, Trophy } from 'lucide-react';
import { AnimatedProgress } from './motion';

export const ChecklistCard = () => {
  const { checklist, toggleChecklistItem, addChecklistItem } = useUser();
  const [newTaskText, setNewTaskText] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [justCompleted, setJustCompleted] = useState(null);

  const done = checklist.filter((i) => i.completed).length;
  const pct = checklist.length > 0 ? Math.round((done / checklist.length) * 100) : 0;
  const allDone = checklist.length > 0 && done === checklist.length;

  const handleToggle = (id) => {
    const item = checklist.find((i) => i.id === id);
    if (item && !item.completed) {
      setJustCompleted(id);
      setTimeout(() => setJustCompleted(null), 600);
    }
    toggleChecklistItem(id);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      addChecklistItem(newTaskText, 'Self-Care');
      setNewTaskText('');
      setShowAdd(false);
    }
  };

  return (
    <div className="peaceful-card p-6 sm:p-8 flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[rgba(212,196,180,0.35)] mb-5">
          <div>
            <span className="eyebrow-label">Daily Journal</span>
            <h3 className="text-xl font-serif font-semibold text-[var(--espresso)] mt-0.5">
              Wellness Checklist
            </h3>
          </div>
          <div className="text-right flex-shrink-0">
            <span className="text-xs font-bold text-[var(--espresso)] font-mono">{done} / {checklist.length}</span>
            <div className="w-20 mt-1">
              <AnimatedProgress value={pct} color="from-[var(--gold-dark)] to-[var(--espresso)]" bgColor="bg-[var(--sand)]" height="h-1.5" />
            </div>
          </div>
        </div>

        {/* Celebration Banner */}
        <AnimatePresence>
          {allDone && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3.5 mb-4 rounded-2xl bg-[#edf3ef] border border-[rgba(124,144,130,0.3)] flex items-center gap-2.5 text-xs text-[#2c3d31] font-medium"
            >
              <Trophy className="w-4 h-4 text-[var(--sage)] flex-shrink-0" />
              <span>All maternal goals completed today! Excellent self-care for you and baby.</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Task Item Rows */}
        <div className="space-y-2.5">
          {checklist.map((item) => (
            <div
              key={item.id}
              onClick={() => handleToggle(item.id)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer select-none flex items-center gap-3 ${
                item.completed
                  ? 'bg-[var(--cream)]/60 border-[rgba(212,196,180,0.3)] opacity-70'
                  : 'bg-white border-[rgba(212,196,180,0.45)] hover:border-[var(--gold)] shadow-xs'
              }`}
            >
              {/* Checkbox */}
              <div
                className={`w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors border ${
                  item.completed
                    ? 'bg-[var(--espresso)] border-[var(--espresso)] text-white'
                    : 'border-[var(--taupe)] bg-white'
                }`}
              >
                {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>

              {/* Label */}
              <span className={`text-xs font-semibold flex-grow min-w-0 truncate ${item.completed ? 'line-through text-[var(--taupe)]' : 'text-[var(--espresso)]'}`}>
                {item.text}
              </span>

              {/* Category Tag */}
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#f7eedf] text-[#8c5e38] border border-[rgba(201,159,126,0.3)] flex-shrink-0">
                {item.category}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Task Input */}
      <div className="pt-4 mt-5 border-t border-[rgba(212,196,180,0.35)]">
        {showAdd ? (
          <form onSubmit={handleAdd} className="flex items-center gap-2">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add a daily wellness task…"
              className="w-full px-3.5 py-2 rounded-xl border border-[rgba(212,196,180,0.5)] bg-white text-xs text-[var(--espresso)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] flex-1 font-medium shadow-xs"
              autoFocus
            />
            <button type="submit" className="btn-peaceful-gold text-xs px-3.5 py-2">Add</button>
            <button type="button" onClick={() => setShowAdd(false)} className="text-xs text-[var(--mocha)] font-semibold px-2">Cancel</button>
          </form>
        ) : (
          <button
            onClick={() => setShowAdd(true)}
            className="w-full py-2.5 rounded-xl border border-[rgba(212,196,180,0.5)] bg-[var(--cream)]/60 text-xs text-[var(--mocha)] hover:bg-[var(--cream)] hover:text-[var(--espresso)] transition-colors flex items-center justify-center gap-1.5 font-bold uppercase tracking-wider text-[10px]"
          >
            <Plus className="w-3.5 h-3.5 text-[var(--gold-dark)]" /> Add Custom Task
          </button>
        )}
      </div>
    </div>
  );
};
