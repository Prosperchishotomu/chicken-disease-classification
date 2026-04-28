import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Send, Sparkles, Loader } from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../services/api';

const AssistantPage = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your PoultryAI assistant. Ask me about chicken health, disease signs, treatment, or flock management.',
    },
  ]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!query.trim() || loading) return;

    const userMessage = { role: 'user', text: query.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await api.post('assistant/ask/', { query: query.trim() });
      const { answer } = response.data;

      const assistantMessage = { role: 'assistant', text: answer };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = {
        role: 'assistant',
        text: 'Sorry, I encountered an error processing your question. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      setQuery('');
    }
  };

  const suggestedTopics = useMemo(
    () => [
      'What is coccidiosis?',
      'How do I prevent chicken diseases?',
      'What does a healthy chicken look like?',
      'How should I quarantine sick birds?',
    ],
    []
  );

  return (
    <>
      <Navbar />
      <div className="w-full space-y-6 px-4 max-w-6xl mx-auto">
        <header className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h1 className="text-4xl font-black text-slate-900">Poultry Assistant</h1>
              <p className="text-slate-500 mt-2">Chat with the system for real-time poultry health guidance and recommendations.</p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700 shadow-sm">
              <Sparkles className="text-emerald-500" size={18} /> Smart chicken care assistant
            </div>
          </div>
        </header>

        <div className="grid lg:grid-cols-[1.4fr_0.8fr] gap-6">
          <section className="glass-card bg-white/90 p-6 space-y-6 shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-slate-700 font-semibold uppercase tracking-[0.2em] text-xs">
                <MessageCircle size={18} /> Live Chat
              </div>
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={
                      message.role === 'assistant'
                        ? 'rounded-3xl bg-slate-100 p-4 text-slate-800'
                        : 'self-end rounded-3xl bg-emerald-500 text-white p-4'
                    }
                  >
                    <p className="text-sm leading-relaxed">{message.text}</p>
                  </motion.div>
                ))}
                {loading && (
                  <div className="rounded-3xl bg-slate-100 p-4 flex items-center gap-2 text-slate-600">
                    <Loader className="animate-spin" size={18} />
                    <span className="text-sm">Thinking...</span>
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">Ask the assistant</label>
              <div className="relative">
                <input
                  aria-label="Ask assistant"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={loading}
                  placeholder="Type a question about chicken health..."
                  className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 pr-20 text-slate-900 shadow-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-2 top-2 bottom-2 inline-flex items-center gap-2 rounded-full bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 transition-all disabled:opacity-50"
                >
                  {loading ? <Loader className="animate-spin" size={16} /> : <Send size={16} />} {loading ? 'Asking' : 'Ask'}
                </button>
              </div>
            </form>
          </section>

          <aside className="space-y-6">
            <div className="glass-card bg-white/90 p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-900">Suggested topics</h2>
              <div className="mt-4 space-y-3">
                {suggestedTopics.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => setQuery(topic)}
                    disabled={loading}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card bg-white/90 p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-900">How it works</h2>
              <p className="text-slate-600 text-sm leading-relaxed mt-3">
                This assistant provides real-time poultry health guidance using an intelligent knowledge base for disease signs, treatment recommendations, and flock care. Ask questions in plain language and get an instant answer.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
};

export default AssistantPage;
