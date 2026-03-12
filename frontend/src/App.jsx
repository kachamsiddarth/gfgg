import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import UploadScreen from './components/UploadScreen';
import Dashboard from './components/Dashboard';
import ChatPanel from './components/ChatPanel';

const API_BASE = 'http://localhost:8000';

function App() {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [stats, setStats] = useState(null);
  const [columns, setColumns] = useState([]);
  const [latestChart, setLatestChart] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);

  const handleUploadSuccess = useCallback((result) => {
    setDataLoaded(true);
    setStats(result.stats);
    setColumns(result.columns);
  }, []);

  const handleNewChart = useCallback((chartData) => {
    setLatestChart(chartData);
  }, []);

  const handleConversationUpdate = useCallback((history) => {
    setConversationHistory(history);
  }, []);

  return (
    <div className="min-h-screen relative">
      {/* Background gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-orange-500/5 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-amber-500/5 blur-[100px]" />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full bg-yellow-500/3 blur-[80px]" />
      </div>

      <AnimatePresence mode="wait">
        {!dataLoaded ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <UploadScreen onUploadSuccess={handleUploadSuccess} apiBase={API_BASE} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col h-screen"
          >
            {/* Top Bar */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-lg font-bold text-dark-900">
                  BI
                </div>
                <div>
                  <h1 className="text-lg font-semibold gradient-text">Conversational Business Intelligence</h1>
                  <p className="text-xs text-white/40">Powered by AI • Ask anything about your data</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Data Connected
                </span>
              </div>
            </header>

            {/* Main Content */}
            <div className="flex flex-1 overflow-hidden">
              {/* Dashboard Section */}
              <div className="flex-1 overflow-y-auto p-6">
                <Dashboard
                  stats={stats}
                  latestChart={latestChart}
                  columns={columns}
                />
              </div>

              {/* Chat Panel  */}
              <div className="w-[440px] border-l border-white/5 flex flex-col">
                <ChatPanel
                  apiBase={API_BASE}
                  columns={columns}
                  onNewChart={handleNewChart}
                  conversationHistory={conversationHistory}
                  onConversationUpdate={handleConversationUpdate}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
