import { motion } from 'framer-motion';
import { FiDollarSign, FiTarget, FiTrendingUp, FiBarChart2, FiAward } from 'react-icons/fi';
import ChartRenderer from './ChartRenderer';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: 'easeOut' },
  }),
};

function formatNumber(num) {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num?.toLocaleString?.() ?? num;
}

function MetricCard({ icon: Icon, label, value, color, index }) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="metric-card flex items-center gap-4"
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${color}15` }}
      >
        <Icon className="text-xl" style={{ color }} />
      </div>
      <div>
        <p className="text-white/40 text-xs font-medium uppercase tracking-wider">{label}</p>
        <p className="text-xl font-bold text-white/90 mt-0.5">{value}</p>
      </div>
    </motion.div>
  );
}

export default function Dashboard({ stats, latestChart, columns }) {
  const metrics = stats
    ? [
        {
          icon: FiDollarSign,
          label: 'Total Revenue',
          value: `$${formatNumber(stats.total_revenue)}`,
          color: '#FFA500',
        },
        {
          icon: FiTarget,
          label: 'Conversions',
          value: formatNumber(stats.total_conversions),
          color: '#4CAF50',
        },
        {
          icon: FiTrendingUp,
          label: 'Avg ROI',
          value: `${stats.avg_roi?.toFixed?.(2) ?? stats.avg_roi}`,
          color: '#2196F3',
        },
        {
          icon: FiBarChart2,
          label: 'Campaigns',
          value: formatNumber(stats.total_campaigns),
          color: '#E040FB',
        },
        {
          icon: FiAward,
          label: 'Top Channel',
          value: stats.top_channel || 'N/A',
          color: '#FFD54F',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      {metrics.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {metrics.map((m, i) => (
            <MetricCard key={m.label} {...m} index={i} />
          ))}
        </div>
      )}

      {/* Latest Chart */}
      {latestChart ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          <div className="chart-container">
            <ChartRenderer
              data={latestChart.data}
              chartType={latestChart.chart?.chart_type}
              xKey={latestChart.chart?.x_key}
              yKeys={latestChart.chart?.y_keys}
            />
          </div>

          {/* Insights */}
          {latestChart.insights && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-5"
            >
              <h3 className="text-sm font-semibold text-orange-400 mb-2 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                AI Insights
              </h3>
              <p className="text-white/70 text-sm leading-relaxed">{latestChart.insights}</p>
            </motion.div>
          )}

          {/* SQL */}
          {latestChart.sql && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <p className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2">Generated SQL</p>
              <div className="sql-block">{latestChart.sql}</div>
            </motion.div>
          )}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-12 text-center"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-orange-500/10 flex items-center justify-center mb-4">
            <FiBarChart2 className="text-orange-400 text-2xl" />
          </div>
          <h3 className="text-lg font-semibold text-white/80 mb-2">Ask a Question</h3>
          <p className="text-white/40 text-sm max-w-md mx-auto">
            Type or speak a question in the chat panel to generate charts and insights. Try:
            <span className="block mt-2 text-orange-400/70 italic">
              "Show revenue by marketing channel"
            </span>
          </p>
        </motion.div>
      )}
    </div>
  );
}
