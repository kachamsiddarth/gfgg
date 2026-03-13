import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiX, FiVolume2, FiVolumeX } from 'react-icons/fi';

export default function AssistantAvatar({ insights, onClose }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [displayText, setDisplayText] = useState('');
  const timersRef = useRef([]);
  const utteranceRef = useRef(null);

  useEffect(() => {
    if (insights) {
      speakInsights(insights);
    }
    return () => {
      window.speechSynthesis.cancel();
      timersRef.current.forEach(clearTimeout);
    };
  }, [insights]);

  const speakInsights = (text) => {
    if (!text || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;

    // Try to pick a good voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel')
    );
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    utteranceRef.current = utterance;

    // Animate text display
    setDisplayText('');
    const words = text.split(/\s+/);
    let currentText = '';

    words.forEach((word, i) => {
      const timer = setTimeout(() => {
        currentText = currentText ? currentText + ' ' + word : word;
        setDisplayText(currentText);
      }, i * 70);
      timersRef.current.push(timer);
    });

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-8"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="glass-card-strong p-8 max-w-lg w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white/80 transition-colors"
        >
          <FiX />
        </button>

        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <div
            className={`w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-3xl mb-4 ${isSpeaking ? 'avatar-speaking' : ''
              }`}
          >
            🤖
          </div>
          <h3 className="text-lg font-semibold gradient-text">AI Analyst</h3>
          <p className="text-xs text-white/40 mt-1">
            {isSpeaking ? 'Speaking...' : 'Ready to brief you'}
          </p>
        </div>

        {/* Narration text */}
        <div className="bg-black/20 rounded-xl p-4 mb-4 min-h-[100px] max-h-[200px] overflow-y-auto">
          <p className="text-sm text-white/70 leading-relaxed">
            {displayText || insights || (isSpeaking ? '' : 'I am ready to analyze your data. Please ask a question in the chat panel, and I will provide a detailed strategic briefing.')}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => speakInsights(insights)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20 text-sm hover:bg-orange-500/20 transition-all"
          >
            <FiVolume2 /> Replay
          </button>
          {isSpeaking && (
            <button
              onClick={stopSpeaking}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-sm hover:bg-red-500/20 transition-all"
            >
              <FiVolumeX /> Stop
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
