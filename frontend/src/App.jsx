import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import HomePage from './components/HomePage';
import UploadScreen from './components/UploadScreen';
import Dashboard from './components/Dashboard';
import ChatPanel from './components/ChatPanel';

const API_BASE = 'http://localhost:8000';

function App() {
  const [currentPage, setCurrentPage] = useState('home'); // 'home' | 'upload' | 'dashboard'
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
          // Data is already loaded — still show home page first
        }
      } catch (err) {
        console.error("Failed to sync with backend:", err);
      } finally {
        setIsInitializing(false);
      }
    };

    checkBackendStatus();
  }, []);

  const handleGetStarted = useCallback(() => {
    // If data is already loaded, go straight to dashboard
    if (stats && columns.length > 0) {
      setCurrentPage('dashboard');
    } else {
      setCurrentPage('upload');
    }
  }, [stats, columns]);

  const handleUploadSuccess = useCallback((result) => {
    setStats(result.stats);
    setColumns(result.columns);
    setCurrentPage('dashboard');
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
    setStats(null);
    setColumns([]);
    setLatestChart(null);
    setConversationHistory([]);
    setCurrentPage('upload');
  }, []);

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ background: '#121212' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-yellow/10 flex items-center justify-center text-yellow">
            <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-lemon/50 text-xs font-semibold uppercase tracking-widest animate-pulse">Syncing with BI Engine...</p>
          <p className="text-sage/25 text-[10px]">Connecting to {API_BASE}/health</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <AnimatePresence mode="wait">
        {currentPage === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4 }}
          >
            <HomePage onGetStarted={handleGetStarted} />
          </motion.div>
        )}

        {currentPage === 'upload' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <UploadScreen onUploadSuccess={handleUploadSuccess} apiBase={API_BASE} />
          </motion.div>
        )}

        {currentPage === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col h-screen"
          >
            {/* Top Bar */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-sage/8 sticky top-0 z-40" style={{ background: 'rgba(30, 18, 20, 0.85)', backdropFilter: 'blur(16px)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold text-mocha-darkest shadow-lg" style={{ background: 'linear-gradient(135deg, #FACC15, #723D46)', boxShadow: '0 4px 15px rgba(250, 204, 21, 0.2)' }}>
                  BI
                </div>
                <div>
                  <h1 className="text-sm font-bold text-lemon tracking-tight">Conversational BI</h1>
                  <p className="text-[10px] text-sage/40 uppercase font-black tracking-widest">Analytics Dashboard</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={handleResetData}
                  className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-plum/30 text-sage/70 hover:text-yellow border border-sage/10 hover:border-yellow/30 hover:bg-yellow/10 transition-all"
                >
                  Upload New File
                </button>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-sage/10 text-sage border border-sage/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage animate-pulse" />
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
              <div className="w-[440px] border-l border-sage/8 flex flex-col">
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
