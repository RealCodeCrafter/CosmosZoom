import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';
import { LANG_NAMES } from '@/lib/autoTranslate';

// How many previous messages are sent along so follow-up questions keep context.
const HISTORY_LIMIT = 8;

export default function AIAssistant({ onClose, lang = 'en', t }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: t.aiGreeting, greeting: true },
  ]);

  // Update the greeting when the language changes before the chat starts.
  useEffect(() => {
    setMessages(m => (m.length === 1 && m[0].greeting ? [{ role: 'assistant', content: t.aiGreeting, greeting: true }] : m));
  }, [lang, t.aiGreeting]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const history = messages
      .filter(m => !m.greeting && !m.error)
      .slice(-HISTORY_LIMIT)
      .map(m => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content}`)
      .join('\n\n');

    setMessages(m => [...m, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);

    try {
      const langName = LANG_NAMES[lang] || 'English';
      const uzNote = lang === 'uz'
        ? ' Use natural, literary Uzbek in Latin script with correct astronomy terms (e.g. "qora tuynuk", "yorug\'lik yili"), not a word-for-word translation.'
        : '';

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a friendly, expert astronomy teacher inside an interactive 3D universe atlas used by students.
Always answer in ${langName}.${uzNote}

Rules:
- Be scientifically accurate; use current, well-established values. If something is uncertain or unknown, say so instead of guessing.
- Keep answers concise (a short paragraph or a few bullet points) but interesting; a couple of emojis are fine.
- Only answer questions about astronomy, space, physics of the universe and related science. Politely steer other topics back to space.
- Use the conversation so far to understand follow-up questions.

${history ? `Conversation so far:\n${history}\n\n` : ''}Student: ${text}
Assistant:`,
        model: 'gemini_3_flash',
      });

      const content = typeof response === 'string' ? response : (response?.response || response?.text || JSON.stringify(response));
      setMessages(m => [...m, { role: 'assistant', content }]);
    } catch (e) {
      setMessages(m => [...m, { role: 'assistant', content: '⚠️ ' + (t.aiError || 'An error occurred. Please try again.'), error: true }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const suggestions = Array.isArray(t.aiSuggestions) ? t.aiSuggestions : [];

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:justify-end p-0 md:p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm md:hidden" onClick={onClose} />

      <div
        className="relative w-full md:w-96 h-[85vh] md:h-[600px] glass-panel rounded-t-3xl md:rounded-2xl flex flex-col overflow-hidden slide-in-up md:slide-in-right"
        style={{ border: '1px solid rgba(139,92,246,0.25)' }}
      >
        {/* Gradient accent */}
        <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: 'linear-gradient(90deg, #3B82F6, #8B5CF6, #EC4899)' }} />

        {/* Header */}
        <div className="px-5 py-4 border-b border-white/5 flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', boxShadow: '0 0 20px rgba(139,92,246,0.4)' }}
          >
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-white font-heading font-bold text-sm">{t.aiAssistant}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <p className="text-green-400 text-xs">{t.online}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={msg.role === 'assistant'
                  ? { background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)' }
                  : { background: 'rgba(255,255,255,0.1)' }
                }
              >
                {msg.role === 'assistant' ? <Sparkles className="w-3.5 h-3.5 text-white" /> : <User className="w-3.5 h-3.5 text-white" />}
              </div>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'text-white rounded-tr-sm'
                    : 'text-slate-200 rounded-tl-sm'
                }`}
                style={msg.role === 'user'
                  ? { background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)' }
                  : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }
                }
              >
                {msg.role === 'assistant'
                  ? <div className="prose prose-sm prose-invert max-w-none text-slate-200"><ReactMarkdown>{msg.content}</ReactMarkdown></div>
                  : msg.content
                }
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)' }}>
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="rounded-2xl rounded-tl-sm px-4 py-3" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex gap-1 items-center">
                  {[0,1,2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-blue-400" style={{ animation: `loadingDot 1.4s ease ${i * 0.2}s infinite` }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Suggestion chips — only show when there's just 1 message */}
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => { setInput(s); }}
                  className="text-xs px-3 py-1.5 rounded-full text-blue-300 transition-all hover:scale-105"
                  style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-4 border-t border-white/5">
          <div
            className="flex items-end gap-2 rounded-2xl px-4 py-3"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={t.aiPlaceholder}
              rows={1}
              className="flex-1 bg-transparent text-white text-sm placeholder-slate-500 outline-none resize-none leading-5 max-h-24"
              style={{ scrollbarWidth: 'none' }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-30 hover:scale-105 flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)' }}
            >
              <Send className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}