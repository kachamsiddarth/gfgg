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
          hoverOffset: 20,
          weight: 2,
        };
      }

      if (chartType === 'line') {
        return {
          label: key.replace(/_/g, ' '),
          data: values,
          borderColor: CHART_BORDERS[colorIndex],
          backgroundColor: (context) => {
            const ctx = context.chart.ctx;
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, CHART_COLORS[colorIndex]);
            gradient.addColorStop(1, 'rgba(0,0,0,0)');
            return gradient;
          },
          fill: true,
          tension: 0.4,
          pointRadius: 6,
          pointBackgroundColor: CHART_BORDERS[colorIndex],
          pointBorderColor: '#0a0a0f',
          pointBorderWidth: 2,
          pointHoverRadius: 8,
          pointHoverBorderWidth: 4,
          borderWidth: 3,
        };
      }

      return {
        label: key.replace(/_/g, ' '),
        data: values,
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, CHART_COLORS[colorIndex]);
          gradient.addColorStop(1, CHART_COLORS[colorIndex].replace('0.8', '0.4'));
          return gradient;
        },
        borderColor: CHART_BORDERS[colorIndex],
        borderWidth: 1,
        borderRadius: 12,
        borderSkipped: false,
        hoverBackgroundColor: CHART_BORDERS[colorIndex],
        barThickness: 'flex',
        maxBarThickness: 50,
      };
    });

    return { labels, datasets };
  }, [data, chartType, xKey, yKeys]);

  if (!chartData) {
    return (
      <div className="flex items-center justify-center h-64 text-white/30 text-sm italic">
        Awaiting analytical data...
      </div>
    );
  }

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 20,
        bottom: 10,
        left: 10,
        right: 10
      }
    },
    animation: {
      duration: 1200,
      easing: 'easeOutQuart',
    },
    hover: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          color: 'rgba(255,255,255,0.7)',
          font: { family: 'Inter', size: 12, weight: '500' },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 15, 25, 0.9)',
        titleColor: '#FFD54F',
        titleFont: { family: 'Inter', size: 14, weight: '700' },
        bodyColor: '#fff',
        bodyFont: { family: 'Inter', size: 13 },
        borderColor: 'rgba(255, 165, 0, 0.3)',
        borderWidth: 1,
        cornerRadius: 12,
        padding: 14,
        displayColors: true,
        usePointStyle: true,
        callbacks: {
          label: (context) => {
            let label = context.dataset.label || '';
            if (label) label += ': ';
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('en-US').format(context.parsed.y);
            }
            return label;
          }
        }
      },
    },
    scales:
      chartType === 'pie' || chartType === 'doughnut'
        ? {}
        : {
          x: {
            grid: {
              display: false,
              drawBorder: false
            },
            ticks: {
              color: 'rgba(255,255,255,0.5)',
              font: { family: 'Inter', size: 11 },
              maxRotation: 45,
              minRotation: 0,
            },
          },
          y: {
            grid: {
              color: 'rgba(255,255,255,0.05)',
              drawBorder: false
            },
            ticks: {
              color: 'rgba(255,255,255,0.5)',
              font: { family: 'Inter', size: 11 },
              callback: (value) => {
                if (value >= 1000) return (value / 1000) + 'k';
                return value;
              }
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
