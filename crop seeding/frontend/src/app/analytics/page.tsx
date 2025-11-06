'use client';

import { useState, useEffect, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';

// Lazy load chart components for better performance
const Bar = lazy(() => import('react-chartjs-2').then(mod => ({ default: mod.Bar })));
const Line = lazy(() => import('react-chartjs-2').then(mod => ({ default: mod.Line })));
const Doughnut = lazy(() => import('react-chartjs-2').then(mod => ({ default: mod.Doughnut })));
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
} from 'chart.js';
import { TrendingUp, Users, Activity, BarChart3, Download, Filter, LogOut, RefreshCw } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { getCurrentUser, signOut, requireAdmin } from '@/lib/auth';
import { analyticsTracker, AnalyticsData } from '@/lib/analytics';
import AuthModal from '@/components/AuthModal';
import { useRouter } from 'next/navigation';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// Mock analytics data (fallback when no real data exists)
const mockAnalyticsData: AnalyticsData = {
  userStats: {
    totalUsers: 1,
    activeUsers: 1,
    newUsersToday: 0,
    averageSessionTime: '0m 0s'
  },
  performanceMetrics: {
    averageAccuracy: 94.2,
    averageResponseTime: 245,
    totalPredictions: 0,
    uptime: 99.8
  },
  cropPopularity: [],
  usageOverTime: [],
  environmentalDistribution: {
    temperature: { min: 0, max: 0, avg: 0 },
    humidity: { min: 0, max: 0, avg: 0 },
    ph: { min: 0, max: 0, avg: 0 },
    rainfall: { min: 0, max: 0, avg: 0 }
  },
  recentActivity: [],
  weatherData: null
};

export default function AnalyticsDashboard() {
  const { currentTheme } = useTheme();
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check authentication on mount
    const currentUser = getCurrentUser();
    if (!currentUser) {
      setShowAuthModal(true);
    } else {
      try {
        requireAdmin(); // Check if user has admin role
        setUser(currentUser);
        // Load real analytics data
        setAnalyticsData(analyticsTracker.getData());
        // Subscribe to data updates
        const unsubscribe = analyticsTracker.subscribe(setAnalyticsData);
        return unsubscribe;
      } catch (error) {
        // User is authenticated but not admin
        router.push('/');
        return;
      }
    }
  }, [router]);

  const handleAuthSuccess = () => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setShowAuthModal(false);
  };

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
    router.push('/');
  };

  // Show auth modal if not authenticated
  if (showAuthModal) {
    return (
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => router.push('/')}
        onSuccess={handleAuthSuccess}
      />
    );
  }

  // Show loading if user not set yet
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Use real analytics data if available, otherwise fallback to mock data
  const data = analyticsData || mockAnalyticsData;

  // Chart configurations
  const cropPopularityData = {
    labels: data.cropPopularity.map(item => item.crop),
    datasets: [{
      label: 'Predictions',
      data: data.cropPopularity.map(item => item.count),
      backgroundColor: [
        currentTheme.primary,
        currentTheme.secondary,
        '#f59e0b',
        '#8b5cf6',
        '#06b6d4',
        '#64748b'
      ],
      borderRadius: 8,
      borderSkipped: false,
    }]
  };

  const usageOverTimeData = {
    labels: data.usageOverTime.map(item =>
      new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Predictions',
        data: data.usageOverTime.map(item => item.predictions),
        borderColor: currentTheme.primary,
        backgroundColor: currentTheme.primary + '20',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Active Users',
        data: data.usageOverTime.map(item => item.users),
        borderColor: currentTheme.secondary,
        backgroundColor: currentTheme.secondary + '20',
        tension: 0.4,
        fill: true,
      }
    ]
  };

  const environmentalData = {
    labels: ['Temperature', 'Humidity', 'Soil pH', 'Rainfall'],
    datasets: [{
      label: 'Average Values',
      data: [
        data.environmentalDistribution.temperature.avg,
        data.environmentalDistribution.humidity.avg,
        data.environmentalDistribution.ph.avg,
        data.environmentalDistribution.rainfall.avg
      ],
      backgroundColor: [
        '#ef4444',
        '#3b82f6',
        '#10b981',
        '#8b5cf6'
      ],
      borderWidth: 2,
      borderColor: '#ffffff',
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        cornerRadius: 8,
        displayColors: true,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          font: {
            size: 12
          }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 12
          }
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            return `${context.label}: ${context.parsed}%`;
          }
        }
      }
    },
    cutout: '60%'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <BarChart3 className="h-8 w-8" style={{ color: currentTheme.primary }} />
                Analytics Dashboard
              </h1>
              <p className="text-gray-600 mt-2">Monitor system performance and user engagement</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>Welcome, {user.name}</span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                  {user.role}
                </span>
              </div>
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm"
              >
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Download className="h-4 w-4" />
                Export
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </motion.div>

        {/* Key Metrics Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Predictions</p>
                <p className="text-2xl font-bold text-gray-900">{data.performanceMetrics.totalPredictions.toLocaleString()}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600 font-medium">Live Data</span>
              <span className="text-gray-500 ml-1">Real-time updates</span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Model Accuracy</p>
                <p className="text-2xl font-bold text-gray-900">{data.performanceMetrics.averageAccuracy}%</p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-500" />
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600 font-medium">+2.1%</span>
              <span className="text-gray-500 ml-1"></span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
                <p className="text-2xl font-bold text-gray-900">{data.performanceMetrics.averageResponseTime}ms</p>
              </div>
              <Activity className="h-8 w-8 text-purple-500" />
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-red-500 mr-1 rotate-180" />
              <span className="text-red-600 font-medium">-5.3%</span>
              <span className="text-gray-500 ml-1"></span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">System Uptime</p>
                <p className="text-2xl font-bold text-gray-900">{data.performanceMetrics.uptime}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-500" />
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600 font-medium">99.9%</span>
              <span className="text-gray-500 ml-1">target uptime</span>
            </div>
          </div>
        </motion.div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Usage Over Time */}
          <motion.div
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage Trends</h3>
            <div className="h-80">
              <Suspense fallback={<div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>}>
                <Line data={usageOverTimeData} options={chartOptions} />
              </Suspense>
            </div>
          </motion.div>

          {/* Crop Popularity */}
          <motion.div
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Crop Popularity</h3>
            <div className="h-80">
              <Suspense fallback={<div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>}>
                <Bar data={cropPopularityData} options={chartOptions} />
              </Suspense>
            </div>
          </motion.div>
        </div>

        {/* Weather Analytics */}
        {data.weatherData && (
          <motion.div
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Weather Analytics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-900">Location</p>
                    <p className="text-lg font-bold text-blue-800">{data.weatherData.location}</p>
                  </div>
                  <div className="text-2xl">🌤️</div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-900">Temperature</p>
                    <p className="text-lg font-bold text-green-800">{data.weatherData.currentWeather.temperature}°C</p>
                  </div>
                  <div className="text-2xl">🌡️</div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-900">Humidity</p>
                    <p className="text-lg font-bold text-purple-800">{data.weatherData.currentWeather.humidity}%</p>
                  </div>
                  <div className="text-2xl">💧</div>
                </div>
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-600">
              Last updated: {new Date(data.weatherData.lastUpdated).toLocaleString()}
            </div>
          </motion.div>
        )}

        {/* Environmental Distribution */}
        <motion.div
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Environmental Parameters Distribution</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="h-80">
              <Suspense fallback={<div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>}>
                <Doughnut data={environmentalData} options={doughnutOptions} />
              </Suspense>
            </div>
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Parameter Ranges</h4>
              <div className="space-y-3">
                {Object.entries(data.environmentalDistribution).map(([param, values]) => (
                  <div key={param} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-700 capitalize">{param}</span>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">{values.avg.toFixed(1)}</div>
                      <div className="text-sm text-gray-500">
                        {values.min.toFixed(1)} - {values.max.toFixed(1)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Data Table */}
        <motion.div
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <button className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
              <Filter className="h-4 w-4" />
              Filter
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Crop</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Confidence</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Location</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentActivity.slice(0, 10).map((activity, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900">
                      {new Date(activity.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-3 px-4 text-gray-900">{activity.crop}</td>
                    <td className="py-3 px-4 text-gray-900">{activity.confidence}</td>
                    <td className="py-3 px-4 text-gray-600">{activity.location}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                        {activity.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {data.recentActivity.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 px-4 text-center text-gray-500">
                      No prediction data available yet. Start making predictions to see analytics here.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}