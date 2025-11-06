'use client';

import { useState, useEffect } from 'react';
import InputForm from '@/components/InputForm';
import ResultsDisplay from '@/components/ResultsDisplay';
import DemoLoader from '@/components/DemoLoader';
import WeatherWidget from '@/components/WeatherWidget';
import { EnvironmentalData, PredictionResponse, getHealthStatus } from '@/lib/api';
import { analyticsTracker } from '@/lib/analytics';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PredictionResponse | null>(null);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    // Check backend health on component mount
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      const health = await getHealthStatus();
      setBackendStatus(health.status === 'healthy' ? 'online' : 'offline');
    } catch (error) {
      setBackendStatus('offline');
    }
  };

  const handleFormSubmit = async (data: EnvironmentalData) => {
    setLoading(true);
    setResults(null);

    try {
      // Import the prediction function dynamically to avoid issues
      const { getCropRecommendations } = await import('@/lib/api');
      const response = await getCropRecommendations(data);

      setResults(response);

      // Track analytics for successful predictions
      if (response.success && response.recommendations.length > 0) {
        analyticsTracker.trackPrediction(data, response.recommendations);
      }

      // Re-check backend status after successful call
      if (response.success) {
        setBackendStatus('online');
      }
    } catch (error) {
      console.error('Prediction error:', error);
      const errorMessage = error instanceof Error
        ? error.message
        : 'Failed to get recommendations. Please check your connection and try again.';

      setResults({
        success: false,
        recommendations: [],
        input_features: data,
        error: errorMessage
      });
      setBackendStatus('offline');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLoad = (data: EnvironmentalData) => {
    // This will be handled by the InputForm component
    // We could potentially auto-submit here, but let's keep it manual for now
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <section id="home" className="text-center mb-16 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-green-100/50 via-blue-100/50 to-purple-100/50 rounded-3xl -z-10"></div>
          <div className="inline-flex items-center space-x-2 bg-white rounded-full px-6 py-3 mb-8 shadow-sm border border-gray-200">
            <div className="text-2xl">🌱</div>
            <div className={`w-3 h-3 rounded-full ${
              backendStatus === 'online' ? 'bg-green-500' :
              backendStatus === 'offline' ? 'bg-red-500' : 'bg-yellow-500 animate-pulse'
            }`}></div>
            <span className="text-sm font-medium text-gray-700">
              Backend: {backendStatus === 'online' ? 'Online' :
                        backendStatus === 'offline' ? 'Offline' : 'Checking...'}
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Crop Seeding
            <span className="block text-2xl md:text-3xl font-normal text-gray-600 mt-2">
              Recommendation System
            </span>
          </h1>

          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Discover the perfect crops for your environmental conditions using advanced machine learning.
            Get personalized recommendations with confidence scores and detailed explanations.
          </p>
        </section>

        {/* Weather Widget */}
        <section className="mb-12">
          <WeatherWidget
            compact={false}
            onWeatherData={(weather, insights) => {
              // Track weather data in analytics
              analyticsTracker.trackWeatherData(weather, 'Current Location');
            }}
          />
        </section>

        {/* Demo Loader */}
        <section className="mb-12">
          <DemoLoader onLoadDemo={handleDemoLoad} disabled={loading} />
        </section>

        {/* Main Form */}
        <section className="mb-16">
          <InputForm onSubmit={handleFormSubmit} loading={loading} />
        </section>

        {/* Results */}
        {results && (
          <section className="mb-16">
            <ResultsDisplay
              recommendations={results.recommendations}
              inputData={results.input_features}
              error={results.error}
            />
          </section>
        )}

        {/* About Section */}
        <section id="about" className="bg-gray-50 rounded-2xl p-8 mb-16 border border-gray-200">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-black mb-4">About Our System</h2>
            <p className="text-gray-700 max-w-2xl mx-auto leading-relaxed">
              Our AI-powered crop recommendation system analyzes environmental parameters including soil nutrients,
              temperature, humidity, pH levels, and rainfall to provide accurate crop suggestions. Built with
              machine learning algorithms and powered by Next.js and Flask.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
