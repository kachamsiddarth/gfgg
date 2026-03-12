import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFileText, FiDownload, FiX } from 'react-icons/fi';
import jsPDF from 'jspdf';

export default function SummaryExport({ apiBase, conversationHistory }) {
  const [showModal, setShowModal] = useState(false);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const generateSummary = async () => {
    if (!conversationHistory || conversationHistory.length === 0) return;

    setLoading(true);
    setShowModal(true);

    try {
      const response = await fetch(`${apiBase}/summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation_history: conversationHistory }),
      });

      if (!response.ok) throw new Error('Failed to generate summary');

      const result = await response.json();
      setSummary(result.summary);
    } catch (err) {
      setSummary('Failed to generate summary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(40);
    doc.text('Executive Summary - BI Dashboard', 20, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 28);
    doc.setFontSize(11);
    doc.setTextColor(40);

    const lines = doc.splitTextToSize(summary, 170);
    doc.text(lines, 20, 40);
    doc.save('bi-dashboard-summary.pdf');
  };

  const downloadText = () => {
    const blob = new Blob([`Executive Summary\nGenerated: ${new Date().toLocaleString()}\n\n${summary}`], {
      type: 'text/plain',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bi-dashboard-summary.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <button
        onClick={generateSummary}
        disabled={!conversationHistory || conversationHistory.length === 0}
        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 text-white/50 border border-white/8 hover:text-orange-400 hover:border-orange-500/20 transition-all disabled:opacity-30"
        title="Generate Session Summary"
      >
        <FiFileText />
      </button>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-8"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card-strong p-6 max-w-lg w-full max-h-[80vh] flex flex-col relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white/80 transition-colors"
              >
                <FiX />
              </button>

              <h3 className="text-lg font-semibold gradient-text mb-4">Executive Summary</h3>

              <div className="flex-1 overflow-y-auto bg-black/20 rounded-xl p-4 mb-4">
                {loading ? (
                  <div className="flex items-center gap-2 text-white/30 text-sm">
                    <div className="w-4 h-4 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
                    Generating summary...
                  </div>
                ) : (
                  <p className="text-sm text-white/70 leading-relaxed whitespace-pre-wrap">{summary}</p>
                )}
              </div>

              {!loading && summary && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={downloadPDF}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20 text-sm hover:bg-orange-500/20 transition-all"
                  >
                    <FiDownload /> PDF
                  </button>
                  <button
                    onClick={downloadText}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-white/50 border border-white/8 text-sm hover:text-orange-400 hover:border-orange-500/20 transition-all"
                  >
                    <FiDownload /> Text
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
