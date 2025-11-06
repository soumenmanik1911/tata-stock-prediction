'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  Wind,
  Droplets,
  Eye,
  Thermometer,
  MapPin,
  RefreshCw,
  AlertTriangle,
  Snowflake,
  Zap
} from 'lucide-react';
import {
  getCurrentWeather,
  getWeatherForecast,
  getCurrentLocation,
  getLocationName,
  WeatherData,
  WeatherForecast,
  getWeatherBasedInsights
} from '@/lib/weather';

interface WeatherWidgetProps {
  onWeatherData?: (weather: WeatherData, insights: any) => void;
  compact?: boolean;
}

interface WeatherTheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  icon: string;
}

export default function WeatherWidget({ onWeatherData, compact = false }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<WeatherForecast[]>([]);
  const [location, setLocation] = useState<string>('Loading...');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [insights, setInsights] = useState<any>(null);
  const [weatherTheme, setWeatherTheme] = useState<WeatherTheme>({
    primary: '#3b82f6',
    secondary: '#1d4ed8',
    accent: '#dbeafe',
    background: '#eff6ff',
    text: '#1e40af',
    icon: 'sun'
  });

  const getWeatherTheme = (weatherData: WeatherData): WeatherTheme => {
    const description = weatherData.weatherDescription.toLowerCase();
    const temp = weatherData.temperature;

    // Sunny/Clear weather
    if (description.includes('clear') || description.includes('sun')) {
      return {
        primary: '#f59e0b', // Bright orange
        secondary: '#d97706',
        accent: '#fef3c7', // Light yellow
        background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
        text: '#92400e',
        icon: 'sun'
      };
    }

    // Rainy weather
    if (description.includes('rain') || description.includes('shower') || description.includes('drizzle')) {
      return {
        primary: '#3b82f6', // Blue
        secondary: '#1d4ed8',
        accent: '#dbeafe', // Light blue
        background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
        text: '#1e40af',
        icon: 'rain'
      };
    }

    // Snowy weather
    if (description.includes('snow') || description.includes('ice')) {
      return {
        primary: '#e5e7eb', // Light gray
        secondary: '#9ca3af',
        accent: '#f9fafb', // Very light gray
        background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
        text: '#374151',
        icon: 'snow'
      };
    }

    // Cloudy/Overcast
    if (description.includes('cloud') || description.includes('overcast')) {
      return {
        primary: '#6b7280', // Gray
        secondary: '#4b5563',
        accent: '#f3f4f6', // Light gray
        background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
        text: '#374151',
        icon: 'cloud'
      };
    }

    // Thunderstorm
    if (description.includes('thunder') || description.includes('storm')) {
      return {
        primary: '#7c3aed', // Purple
        secondary: '#5b21b6',
        accent: '#ede9fe', // Light purple
        background: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
        text: '#581c87',
        icon: 'storm'
      };
    }

    // Misty/Foggy
    if (description.includes('mist') || description.includes('fog') || description.includes('haze')) {
      return {
        primary: '#64748b', // Slate
        secondary: '#475569',
        accent: '#f1f5f9', // Light slate
        background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
        text: '#334155',
        icon: 'mist'
      };
    }

    // Default theme based on temperature
    if (temp >= 25) {
      return {
        primary: '#f59e0b',
        secondary: '#d97706',
        accent: '#fef3c7',
        background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
        text: '#92400e',
        icon: 'warm'
      };
    } else if (temp <= 10) {
      return {
        primary: '#3b82f6',
        secondary: '#1d4ed8',
        accent: '#dbeafe',
        background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
        text: '#1e40af',
        icon: 'cool'
      };
    }

    // Moderate weather
    return {
      primary: '#10b981', // Green
      secondary: '#059669',
      accent: '#d1fae5', // Light green
      background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
      text: '#065f46',
      icon: 'moderate'
    };
  };

  const getWeatherIcon = (iconCode: string, size: number = 24) => {
    const iconMap: { [key: string]: any } = {
      '01d': Sun, // clear sky day
      '01n': Sun,
      '02d': Cloud, // few clouds day
      '02n': Cloud,
      '03d': Cloud, // scattered clouds
      '03n': Cloud,
      '04d': Cloud, // broken clouds
      '04n': Cloud,
      '09d': CloudRain, // shower rain
      '09n': CloudRain,
      '10d': CloudRain, // rain
      '10n': CloudRain,
      '11d': Zap, // thunderstorm
      '11n': Zap,
      '13d': Snowflake, // snow
      '13n': Snowflake,
      '50d': Cloud, // mist
      '50n': Cloud,
    };

    const IconComponent = iconMap[iconCode] || Sun;
    return <IconComponent size={size} />;
  };

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user's location
      const coords = await getCurrentLocation();

      // Get location name
      const locationData = await getLocationName(coords.lat, coords.lon);
      setLocation(`${locationData.city}, ${locationData.country}`);

      // Get current weather
      const currentWeather = await getCurrentWeather(coords.lat, coords.lon);
      setWeather(currentWeather);

      // Set dynamic theme based on weather
      const theme = getWeatherTheme(currentWeather);
      setWeatherTheme(theme);

      // Get forecast
      const weatherForecast = await getWeatherForecast(coords.lat, coords.lon);
      setForecast(weatherForecast);

      // Generate insights
      const weatherInsights = getWeatherBasedInsights(currentWeather, weatherForecast);
      setInsights(weatherInsights);

      // Notify parent component
      if (onWeatherData) {
        onWeatherData(currentWeather, weatherInsights);
      }

    } catch (err) {
      console.error('Weather fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load weather data');
      setLocation('Location unavailable');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData();
  }, []);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
      >
        <div className="flex items-center justify-center py-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <RefreshCw className="h-6 w-6 text-gray-400" />
          </motion.div>
          <motion.span
            className="ml-2 text-gray-600"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            Loading weather...
          </motion.span>
        </div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
      >
        <div className="flex items-center justify-center py-8 text-center">
          <AlertTriangle className="h-6 w-6 text-red-500 mb-2" />
          <p className="text-red-600 text-sm">{error}</p>
          <button
            onClick={fetchWeatherData}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            Try Again
          </button>
        </div>
      </motion.div>
    );
  }

  if (!weather) return null;

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-lg p-4 shadow-sm border border-gray-200"
        style={{
          background: weatherTheme.background,
          borderColor: weatherTheme.primary + '30'
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{
                rotate: weatherTheme.icon === 'sun' ? [0, 360] : 0,
                scale: weatherTheme.icon === 'rain' ? [1, 1.1, 1] : 1
              }}
              transition={{
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
              }}
            >
              {getWeatherIcon(weather.weatherIcon, 20)}
            </motion.div>
            <div>
              <p className="font-semibold" style={{ color: weatherTheme.text }}>{weather.temperature}°C</p>
              <p className="text-xs" style={{ color: weatherTheme.secondary }}>{weather.weatherDescription}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs" style={{ color: weatherTheme.secondary }}>{location}</p>
            <div className="flex items-center text-xs" style={{ color: weatherTheme.text }}>
              <Droplets size={12} className="mr-1" />
              {weather.humidity}%
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl p-6 shadow-sm border"
      style={{
        background: weatherTheme.background,
        borderColor: weatherTheme.primary + '30',
        boxShadow: `0 4px 6px -1px ${weatherTheme.primary}20, 0 2px 4px -1px ${weatherTheme.primary}10`
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <MapPin className="h-5 w-5" style={{ color: weatherTheme.secondary }} />
          <div>
            <h3 className="font-semibold" style={{ color: weatherTheme.text }}>{location}</h3>
            <p className="text-sm" style={{ color: weatherTheme.secondary }}>Current Weather</p>
          </div>
        </div>
        <motion.button
          onClick={fetchWeatherData}
          className="p-2 rounded-lg transition-colors"
          style={{ backgroundColor: weatherTheme.accent }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title="Refresh weather data"
        >
          <RefreshCw className="h-4 w-4" style={{ color: weatherTheme.primary }} />
        </motion.button>
      </div>

      {/* Current Weather */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <motion.div
            animate={{
              rotate: weatherTheme.icon === 'sun' ? [0, 360] : 0,
              scale: weatherTheme.icon === 'rain' ? [1, 1.1, 1] : 1,
              y: weatherTheme.icon === 'snow' ? [0, -2, 0] : 0
            }}
            transition={{
              rotate: { duration: 20, repeat: Infinity, ease: "linear" },
              scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 3, repeat: Infinity, ease: "easeInOut" }
            }}
          >
            {getWeatherIcon(weather.weatherIcon, 48)}
          </motion.div>
          <div>
            <motion.p
              className="text-3xl font-bold"
              style={{ color: weatherTheme.text }}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              {weather.temperature}°C
            </motion.p>
            <p style={{ color: weatherTheme.secondary }} className="capitalize">{weather.weatherDescription}</p>
            <p className="text-sm" style={{ color: weatherTheme.primary }}>Feels like {weather.feelsLike}°C</p>
          </div>
        </div>
        <div className="text-right space-y-2">
          <motion.div
            className="flex items-center"
            style={{ color: weatherTheme.secondary }}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Droplets className="h-4 w-4 mr-2" />
            <span className="text-sm">{weather.humidity}% humidity</span>
          </motion.div>
          <motion.div
            className="flex items-center"
            style={{ color: weatherTheme.secondary }}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Wind className="h-4 w-4 mr-2" />
            <span className="text-sm">{weather.windSpeed} m/s</span>
          </motion.div>
          <motion.div
            className="flex items-center"
            style={{ color: weatherTheme.secondary }}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Eye className="h-4 w-4 mr-2" />
            <span className="text-sm">{weather.visibility} km visibility</span>
          </motion.div>
        </div>
      </div>

      {/* Weather Insights */}
      <AnimatePresence>
        {insights && (
          <motion.div
            className="mb-6 p-4 rounded-lg border"
            style={{
              backgroundColor: weatherTheme.accent,
              borderColor: weatherTheme.primary + '30'
            }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center space-x-2 mb-2">
              <Thermometer className="h-4 w-4" style={{ color: weatherTheme.primary }} />
              <span className="font-medium" style={{ color: weatherTheme.text }}>Crop Suitability</span>
              <motion.span
                className="px-2 py-1 text-xs rounded-full"
                style={{
                  backgroundColor: weatherTheme.primary + '20',
                  color: weatherTheme.primary
                }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                {insights.suitability}
              </motion.span>
            </div>
            {insights.insights.length > 0 && (
              <ul className="text-sm space-y-1" style={{ color: weatherTheme.secondary }}>
                {insights.insights.map((insight: string, index: number) => (
                  <motion.li
                    key={index}
                    className="flex items-start"
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <span className="mr-2">•</span>
                    {insight}
                  </motion.li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5-Day Forecast */}
      <div>
        <h4 className="font-semibold mb-3" style={{ color: weatherTheme.text }}>5-Day Forecast</h4>
        <div className="grid grid-cols-5 gap-2">
          {forecast.map((day, index) => (
            <motion.div
              key={index}
              className="text-center p-3 rounded-lg"
              style={{
                backgroundColor: weatherTheme.accent,
                border: `1px solid ${weatherTheme.primary}20`
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
            >
              <p className="text-xs mb-1" style={{ color: weatherTheme.secondary }}>
                {index === 0 ? 'Today' : new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
              </p>
              <motion.div
                animate={{
                  rotate: day.weatherDescription.toLowerCase().includes('clear') ? [0, 360] : 0,
                  scale: day.weatherDescription.toLowerCase().includes('rain') ? [1, 1.1, 1] : 1
                }}
                transition={{
                  rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                  scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                {getWeatherIcon(day.weatherIcon, 24)}
              </motion.div>
              <p className="text-sm font-semibold mt-1" style={{ color: weatherTheme.text }}>
                {day.temperature.max}°/{day.temperature.min}°
              </p>
              <p className="text-xs" style={{ color: weatherTheme.secondary }}>{day.precipitation}mm</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}