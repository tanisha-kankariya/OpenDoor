import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Loader2, Sparkles } from 'lucide-react';
import { api } from '../api';

const QUICK_PROMPTS = [
  'Explain the application steps in simple English',
  'What documents do I need for this opportunity?',
  'Help me draft a short application answer',
  'How can I make my application stronger?',
  'Check if a scholarship message asking for ₹199 registration fee is a scam',
];

export default function PathBridgeBuddy({ initialOppId = '', defaultLanguage = 'English' }) {
  const [opportunities, setOpportunities] = useState([]);
  const [selectedOppId, setSelectedOppId] = useState(initialOppId);
  const [language, setLanguage] = useState(defaultLanguage);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hi! I am OpenDoor Buddy. Pick an opportunity above (or ask a general question) and I will guide you step-by-step, explain documents, or help draft your answers!',
      ai_mode: 'ready',
    },
  ]);
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  useEffect(() => {
    if (defaultLanguage) setLanguage(defaultLanguage);
  }, [defaultLanguage]);

  useEffect(() => {
    if (initialOppId) setSelectedOppId(initialOppId);
  }, [initialOppId]);

  useEffect(() => {
    api
      .listOpportunities()
      .then((res) => setOpportunities(res.opportunities || []))
      .catch(() => {});
  }, []);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const nextHistory = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await api.buddyChat({
        message: trimmed,
        opportunity_id: selectedOppId || null,
        language,
        history: nextHistory.slice(-6).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply,
          ai_mode: res.ai_mode,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Sorry, I ran into an error: ${err.message}`,
          ai_mode: 'error',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-900 text-amber-400">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">OpenDoor Buddy</h1>
            <p className="text-xs text-slate-600">
              AI Application Assistant • Simple explanations, document help &amp; essay drafting
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={selectedOppId}
            onChange={(e) => setSelectedOppId(e.target.value)}
            className="max-w-xs rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">General Guidance (No specific opportunity)</option>
            {opportunities.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Tamil">Tamil</option>
            <option value="Telugu">Telugu</option>
            <option value="Bengali">Bengali</option>
            <option value="Marathi">Marathi</option>
            <option value="Kannada">Kannada</option>
          </select>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
          >
            <Sparkles className="h-3 w-3 text-amber-600" />
            {q}
          </button>
        ))}
      </div>

      {/* Chat Window */}
      <div className="flex h-[52vh] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
        <div className="space-y-4 overflow-y-auto pr-1">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-teal-900 text-[#FDFBF7]'
                    : 'border border-stone-200 bg-[#F7F4ED] text-zinc-800'
                }`}
              >
                {m.content}
                {m.role === 'assistant' && m.ai_mode === 'demo' && (
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                    Demo Mode (Add GEMINI_API_KEY in .env for live Gemini LLM)
                  </p>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              OpenDoor Buddy is thinking...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="mt-4 flex gap-2 border-t border-slate-100 pt-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about eligibility, documents, or drafting an answer..."
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-900 px-4 py-2.5 text-sm font-semibold text-[#FDFBF7] hover:bg-teal-950 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
