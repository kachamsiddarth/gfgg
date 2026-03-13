import { useState, useCallback, useEffect } from 'react';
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
  const [isInitializing, setIsInitializing] = useState(true);

  // Sync with backend on mount
  useEffect(() => {
    const checkBackendStatus = async () => {
      try {
        const healthRes = await fetch(`${API_BASE}/health`);
        const healthData = await healthRes.json();

        if (healthData.status === 'ok' && healthData.data_loaded) {
          // Fetch stats and columns
          const [statsRes, colsRes] = await Promise.all([
            fetch(`${API_BASE}/stats`),
            fetch(`${API_BASE}/columns`)
          ]);

          const statsData = await statsRes.json();
          const colsData = await colsRes.json();

          setStats(statsData);
          setColumns(colsData.columns);
          setDataLoaded(true);
        }
      } catch (err) {
        console.error("Failed to sync with backend:", err);
      } finally {
        setIsInitializing(false);
      }
    };

    checkBackendStatus();
  }, []);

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

  const handleResetData = useCallback(async () => {
    try {
      await fetch(`${API_BASE}/reset-data`, { method: 'POST' });
    } catch (err) {
      console.error("Failed to reset backend data:", err);
    }
    setDataLoaded(false);
    setStats(null);
    setColumns([]);
    setLatestChart(null);
    setConversationHistory([]);
  }, []);

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0a0a0f]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
            <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-white/40 text-xs font-semibold uppercase tracking-widest animate-pulse">Syncing with BI Engine...</p>
          <p className="text-white/20 text-[10px]">Connecting to {API_BASE}/health</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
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
            <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-md sticky top-0 z-40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-lg font-bold text-dark-900 shadow-lg shadow-orange-500/10">
                  BI
                </div>
                <div>
                  <h1 className="text-sm font-bold text-white tracking-tight">Conversational BI</h1>
                  <p className="text-[10px] text-white/30 uppercase font-black tracking-widest">Analytics Dashboard</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={handleResetData}
                  className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/5 text-white/60 hover:text-orange-400 hover:bg-orange-500/10 border border-white/10 hover:border-orange-500/30 transition-all"
                >
                  Upload New File
                </button>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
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
                  onResetData={handleResetData}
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
