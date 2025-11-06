'use client';

import { motion } from 'framer-motion';
import { CropRecommendation, EnvironmentalData } from '@/lib/api';
import { useTheme } from '@/contexts/ThemeContext';

interface ResultsDisplayProps {
  recommendations: CropRecommendation[];
  inputData: EnvironmentalData;
  error?: string;
}

export default function ResultsDisplay({ recommendations, inputData, error }: ResultsDisplayProps) {
  const { currentTheme } = useTheme();

  if (error) {
    return (
      <motion.div
        className="w-full max-w-4xl mx-auto mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 card-shadow">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-red-800 mb-2">Error Occurred</h3>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      </motion.div>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <motion.div
      className="w-full max-w-4xl mx-auto mt-8 space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Input Summary */}
      <motion.div
        className="bg-white border border-gray-200 rounded-2xl p-6 card-shadow"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        style={{ borderColor: currentTheme.primary + '20' }}
      >
        <h3 className="text-xl font-semibold text-black mb-4">Input Parameters Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="bg-white/60 rounded-lg p-3">
            <div className="font-medium text-gray-700">Nitrogen</div>
            <div className="text-lg font-bold text-green-600">{inputData.N} kg/ha</div>
          </div>
          <div className="bg-white/60 rounded-lg p-3">
            <div className="font-medium text-gray-700">Phosphorus</div>
            <div className="text-lg font-bold text-blue-600">{inputData.P} kg/ha</div>
          </div>
          <div className="bg-white/60 rounded-lg p-3">
            <div className="font-medium text-gray-700">Potassium</div>
            <div className="text-lg font-bold text-purple-600">{inputData.K} kg/ha</div>
          </div>
          <div className="bg-white/60 rounded-lg p-3">
            <div className="font-medium text-gray-700">Temperature</div>
            <div className="text-lg font-bold text-orange-600">{inputData.temperature}°C</div>
          </div>
          <div className="bg-white/60 rounded-lg p-3">
            <div className="font-medium text-gray-700">Humidity</div>
            <div className="text-lg font-bold text-cyan-600">{inputData.humidity}%</div>
          </div>
          <div className="bg-white/60 rounded-lg p-3">
            <div className="font-medium text-gray-700">Soil pH</div>
            <div className="text-lg font-bold text-indigo-600">{inputData.ph}</div>
          </div>
          <div className="bg-white/60 rounded-lg p-3">
            <div className="font-medium text-gray-700">Rainfall</div>
            <div className="text-lg font-bold text-teal-600">{inputData.rainfall} mm</div>
          </div>
        </div>
      </motion.div>

      {/* Recommendations */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <motion.h3
          className="text-2xl font-bold text-black text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          🌱 Crop Recommendations
        </motion.h3>

        {recommendations.map((rec, index) => (
          <motion.div
            key={rec.crop}
            className={`bg-white border border-gray-200 rounded-2xl p-6 card-shadow transition-all duration-300 hover:scale-105 ${
              index === 0 ? 'ring-2 ring-green-400 ring-opacity-50' : ''
            }`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.5 + index * 0.1,
              type: "spring",
              stiffness: 100
            }}
            whileHover={{ scale: 1.02 }}
            style={{ borderColor: index === 0 ? currentTheme.primary + '40' : undefined }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className={`text-4xl ${index === 0 ? 'animate-bounce' : ''}`}>
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-gray-800 capitalize">{rec.crop}</h4>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="text-sm text-gray-600">Confidence:</div>
                    <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full font-semibold">
                      {rec.confidence.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/60 rounded-lg p-4">
              <h5 className="font-semibold text-gray-700 mb-2">Why this crop is recommended:</h5>
              <div className="text-sm text-gray-600 leading-relaxed">
                {rec.explanation.split(' | ').map((part, i) => (
                  <div key={i} className="mb-1">• {part}</div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Additional Info */}
      <motion.div
        className="text-center text-gray-600 text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 1.0 }}
      >
        <p>💡 These recommendations are based on optimal growing conditions for each crop.</p>
        <p>Consider local climate variations and consult agricultural experts for final decisions.</p>
      </motion.div>
    </motion.div>
  );
}