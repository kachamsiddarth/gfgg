import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const CHART_COLORS = [
  'rgba(255, 165, 0, 0.8)',
  'rgba(255, 193, 7, 0.8)',
  'rgba(255, 140, 0, 0.8)',
  'rgba(255, 213, 79, 0.8)',
  'rgba(255, 183, 77, 0.8)',
  'rgba(255, 152, 0, 0.8)',
  'rgba(255, 111, 0, 0.8)',
  'rgba(255, 224, 130, 0.8)',
];

const CHART_BORDERS = [
  'rgba(255, 165, 0, 1)',
  'rgba(255, 193, 7, 1)',
  'rgba(255, 140, 0, 1)',
  'rgba(255, 213, 79, 1)',
  'rgba(255, 183, 77, 1)',
  'rgba(255, 152, 0, 1)',
  'rgba(255, 111, 0, 1)',
  'rgba(255, 224, 130, 1)',
];

export default function ChartRenderer({ data, chartType = 'bar', xKey, yKeys }) {
  const chartData = useMemo(() => {
    if (!data || data.length === 0 || !xKey || !yKeys || yKeys.length === 0) {
      return null;
    }

    const labels = data.map((row) => String(row[xKey] ?? ''));

    const datasets = yKeys.map((key, i) => {
      const values = data.map((row) => {
        const v = row[key];
        return typeof v === 'number' ? v : parseFloat(v) || 0;
      });

      const colorIndex = i % CHART_COLORS.length;

      if (chartType === 'pie' || chartType === 'doughnut') {
        return {
          label: key.replace(/_/g, ' '),
          data: values,
          backgroundColor: CHART_COLORS.slice(0, values.length),
          borderColor: CHART_BORDERS.slice(0, values.length),
          borderWidth: 2,
        };
      }

      if (chartType === 'line') {
        return {
          label: key.replace(/_/g, ' '),
          data: values,
          borderColor: CHART_BORDERS[colorIndex],
          backgroundColor: CHART_COLORS[colorIndex].replace('0.8', '0.1'),
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: CHART_BORDERS[colorIndex],
          pointBorderColor: '#0a0a0f',
          pointBorderWidth: 2,
          pointHoverRadius: 6,
        };
      }

      return {
        label: key.replace(/_/g, ' '),
        data: values,
        backgroundColor: CHART_COLORS[colorIndex],
        borderColor: CHART_BORDERS[colorIndex],
        borderWidth: 1,
        borderRadius: 6,
        borderSkipped: false,
      };
    });

    return { labels, datasets };
  }, [data, chartType, xKey, yKeys]);

  if (!chartData) {
    return (
      <div className="flex items-center justify-center h-64 text-white/30 text-sm">
        No chart data available
      </div>
    );
  }

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 800,
      easing: 'easeOutQuart',
    },
    plugins: {
      legend: {
        display: yKeys.length > 1 || chartType === 'pie' || chartType === 'doughnut',
        position: 'top',
        labels: {
          color: 'rgba(255,255,255,0.6)',
          font: { family: 'Inter', size: 12 },
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 8,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(10, 10, 15, 0.95)',
        titleColor: '#FFA500',
        bodyColor: 'rgba(255,255,255,0.8)',
        borderColor: 'rgba(255, 165, 0, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        titleFont: { family: 'Inter', weight: '600' },
        bodyFont: { family: 'Inter' },
      },
    },
    scales:
      chartType === 'pie' || chartType === 'doughnut'
        ? {}
        : {
            x: {
              grid: { color: 'rgba(255,255,255,0.04)' },
              ticks: {
                color: 'rgba(255,255,255,0.4)',
                font: { family: 'Inter', size: 11 },
                maxRotation: 45,
              },
            },
            y: {
              grid: { color: 'rgba(255,255,255,0.04)' },
              ticks: {
                color: 'rgba(255,255,255,0.4)',
                font: { family: 'Inter', size: 11 },
              },
            },
          },
  };

  const chartStyle = { height: '320px' };

  switch (chartType) {
    case 'line':
      return (
        <div style={chartStyle}>
          <Line data={chartData} options={commonOptions} />
        </div>
      );
    case 'pie':
      return (
        <div style={chartStyle}>
          <Pie data={chartData} options={commonOptions} />
        </div>
      );
    case 'doughnut':
      return (
        <div style={chartStyle}>
          <Doughnut data={chartData} options={commonOptions} />
        </div>
      );
    default:
      return (
        <div style={chartStyle}>
          <Bar data={chartData} options={commonOptions} />
        </div>
      );
  }
}
