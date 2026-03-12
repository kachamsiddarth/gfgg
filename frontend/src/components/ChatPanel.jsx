import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiCpu, FiCode } from 'react-icons/fi';
import VoiceButton from './VoiceButton';
import AssistantAvatar from './AssistantAvatar';
import ChartRenderer from './ChartRenderer';
import SummaryExport from './SummaryExport';

export default function ChatPanel({ apiBase, columns, onNewChart, conversationHistory, onConversationUpdate }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [lastInsights, setLastInsights] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const buildConversationHistory = (msgs) => {
    return msgs.map(m => ({
      role: m.role,
      content: m.content,
      sql: m.sql || '',
    }));
  };

  const sendQuery = async (question) => {
    if (!question.trim()) return;

    const userMsg = { role: 'user', content: question, timestamp: Date.now() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const history = buildConversationHistory(newMessages);
      const response = await fetch(`${apiBase}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          conversation_history: history,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Query failed');
      }

      const result = await response.json();

      const aiMsg = {
        role: 'assistant',
        content: result.insights || result.message || 'Query processed.',
        sql: result.sql || '',
        data: result.data || [],
        chart: result.chart || null,
        is_relevant: result.is_relevant !== false,
        timestamp: Date.now(),
      };

      const updatedMessages = [...newMessages, aiMsg];
      setMessages(updatedMessages);
      setLastInsights(result.insights || '');

      if (result.is_relevant && result.data && result.data.length > 0) {
        onNewChart({
          data: result.data,
          chart: result.chart,
          sql: result.sql,
          insights: result.insights,
        });
      }

      onConversationUpdate(buildConversationHistory(updatedMessages));
    } catch (err) {
      const errorMsg = {
        role: 'assistant',
        content: `Sorry, something went wrong: ${err.message}. Please make sure the backend is running.`,
        timestamp: Date.now(),
      };
      const updatedMessages = [...newMessages, errorMsg];
      setMessages(updatedMessages);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(input);
  };

  const handleVoiceResult = (transcript) => {
    setInput(transcript);
    sendQuery(transcript);
  };

  const handleCallAssistant = () => {
    setShowAssistant(true);
    if (lastInsights) {
      // TTS will be handled by AssistantAvatar
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FiCpu className="text-orange-400" />
          <h2 className="text-sm font-semibold text-white/80">AI Analyst</h2>
        </div>
        <div className="flex items-center gap-2">
          <SummaryExport
            apiBase={apiBase}
            conversationHistory={buildConversationHistory(messages)}
          />
          <button
            onClick={handleCallAssistant}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20 hover:bg-orange-500/20 transition-all"
          >
            📞 Call Analyst
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-8"
          >
            <p className="text-white/30 text-sm mb-4">Start a conversation with your data</p>
            <div className="space-y-2">
              {[
                'Show revenue by marketing channel',
                'Compare ROI across campaign types',
                'Which customer segment has the highest revenue?',
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => sendQuery(q)}
                  className="block w-full text-left px-4 py-2.5 rounded-xl text-xs text-white/50 bg-white/3 border border-white/5 hover:border-orange-500/20 hover:text-orange-400/80 transition-all"
                >
                  "{q}"
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] px-4 py-3 ${
                  msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'
                }`}
              >
                <p className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                {/* Inline chart for AI messages */}
                {msg.role === 'assistant' && msg.is_relevant && msg.data && msg.data.length > 0 && msg.chart && (
                  <div className="mt-3 chart-container">
                    <ChartRenderer
                      data={msg.data}
                      chartType={msg.chart.chart_type}
                      xKey={msg.chart.x_key}
                      yKeys={msg.chart.y_keys}
                    />
                  </div>
                )}

                {/* SQL display */}
                {msg.sql && (
                  <details className="mt-2">
                    <summary className="text-xs text-orange-400/60 cursor-pointer flex items-center gap-1 hover:text-orange-400">
                      <FiCode className="text-[10px]" /> View SQL
                    </summary>
                    <div className="sql-block mt-1 text-[11px]">{msg.sql}</div>
                  </details>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading indicator */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="chat-bubble-ai px-4 py-3 flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-orange-400/60 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-orange-400/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-orange-400/60 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-xs text-white/30">Analyzing...</span>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="px-4 py-3 border-t border-white/5">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your data..."
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/8 text-sm text-white/90 placeholder-white/30 focus:outline-none focus:border-orange-500/30 focus:ring-1 focus:ring-orange-500/20 transition-all disabled:opacity-50"
            />
          </div>
          <VoiceButton onResult={handleVoiceResult} disabled={loading} />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-dark-900 hover:shadow-lg hover:shadow-orange-500/20 transition-all disabled:opacity-30 disabled:hover:shadow-none shrink-0"
          >
            <FiSend className="text-sm" />
          </button>
        </form>
      </div>

      {/* Assistant Avatar Overlay */}
      <AnimatePresence>
        {showAssistant && (
          <AssistantAvatar
            insights={lastInsights}
            onClose={() => setShowAssistant(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
