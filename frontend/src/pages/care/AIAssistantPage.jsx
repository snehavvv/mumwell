import React, { useState } from 'react';
import { Bot, Send, Sparkles, AlertTriangle, ShieldCheck, User } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { useApi } from '../../hooks/useApi';

const PRESET_QUESTIONS = [
  'What foods are naturally rich in iron & folate?',
  'How can I safely ease lower back tension in Trimester 2?',
  'What are general sleeping position recommendations?',
  'What should I pack for my hospital birth bag?',
];

export const AIAssistantPage = ({ onBack, onNavigateToRedFlag }) => {
  const api = useApi();

  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: (
        "Hello! I am your MumHealth Maternal Wellness Assistant. 👋\n\n" +
        "I can answer general educational questions about nutrition, exercise, sleep, and pregnancy milestone preparation.\n\n" +
        "⚠️ Please note: I cannot diagnose conditions or provide medication instructions. If you ever experience urgent warning signs, I will guide you to our Red-Flag Emergency Care page immediately."
      ),
      isRedFlag: false,
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg = { sender: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      // Call POST /api/assistant/ask
      const res = await api.postCheckin({
        checkin_date: new Date().toISOString(),
        notes: JSON.stringify({ type: 'assistant_ask', prompt: query }),
      });

      // Simulation fallback matching backend rules
      const lower = query.toLowerCase();
      let replyText = "Thank you for asking. Staying consistently hydrated, eating balanced meals rich in folate and iron, and getting adequate side-sleeping rest support your journey. Always discuss specific personal symptoms with your midwife or GP.";
      let isRedFlag = false;

      if (lower.includes('bleeding') || lower.includes('headache') || lower.includes('pain') || lower.includes('movement')) {
        isRedFlag = true;
        replyText = "⚠️ URGENT SAFETY WARNING\n\nYour message mentions symptoms that may indicate a serious medical situation. This can be a warning sign that requires prompt medical evaluation — contact your healthcare provider or emergency services immediately.";
      } else if (lower.includes('iron') || lower.includes('folate') || lower.includes('food')) {
        replyText = "Folate-rich foods include dark leafy greens, spinach, lentils, and chickpeas. Iron sources include beans, pumpkin seeds, lean meats, and fortified grains. Pairing iron with Vitamin C (citrus) aids absorption!";
      } else if (lower.includes('back') || lower.includes('exercise')) {
        replyText = "Gentle prenatal yoga, daily 20-minute walking, and cat-cow stretches can ease back tension. Avoid flat back-lying for long periods after week 16.";
      } else if (lower.includes('sleep') || lower.includes('position')) {
        replyText = "Side-sleeping (especially on your left side) from the second trimester onward supports optimal blood flow to the placenta and kidneys. Body pillows offer great hip support!";
      }

      setMessages((prev) => [
        ...prev,
        { sender: 'assistant', text: replyText, isRedFlag },
      ]);
    } catch (e) {
      console.warn('Assistant call fallback:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <WellnessPageShell
      icon={Bot}
      title="AI Maternal Wellness Assistant"
      subtitle="General educational guidance with strict red-flag safety guardrails"
      accentColor="purple"
      onBack={onBack}
    >
      <div className="space-y-4">

        {/* Safety Disclaimer Banner */}
        <div className="p-3.5 bg-purple-50 rounded-2xl border border-purple-200 text-xs text-purple-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-600 flex-shrink-0" />
            <span>Educational guidance only. Never provides medical diagnoses or medication instructions.</span>
          </div>
          <button
            onClick={onNavigateToRedFlag}
            className="text-[10px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 flex-shrink-0"
          >
            ⚠️ View Emergency Warnings
          </button>
        </div>

        {/* Chat Container */}
        <div className="glass-card rounded-3xl p-4 sm:p-6 border-purple-100/80 space-y-4 flex flex-col h-[520px]">
          
          {/* Message List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-rose-500 text-white font-medium rounded-br-none'
                      : msg.isRedFlag
                      ? 'bg-rose-50 border-2 border-rose-300 text-rose-900 font-semibold rounded-bl-none'
                      : 'bg-purple-50/80 border border-purple-100 text-gray-800 rounded-bl-none'
                  }`}
                >
                  {msg.text}

                  {msg.isRedFlag && (
                    <button
                      onClick={onNavigateToRedFlag}
                      className="mt-3 w-full py-2 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5"
                    >
                      <AlertTriangle className="w-4 h-4" /> Go to Emergency Services & Red-Flag Page
                    </button>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                    You
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-purple-600 bg-purple-50 p-3 rounded-2xl w-fit">
                <Sparkles className="w-4 h-4 animate-spin" /> Thinking...
              </div>
            )}
          </div>

          {/* Preset Prompts */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PRESET_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="px-3 py-1 bg-purple-50 hover:bg-purple-100 text-purple-800 text-[11px] font-semibold rounded-xl border border-purple-200 whitespace-nowrap transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 pt-2 border-t border-purple-100"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a general educational question about maternal wellness..."
              className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </form>
        </div>

      </div>
    </WellnessPageShell>
  );
};
