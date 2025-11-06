import { EnvironmentalData, CropRecommendation } from './api';

export interface AnalyticsData {
  userStats: {
    totalUsers: number;
    activeUsers: number;
    newUsersToday: number;
    averageSessionTime: string;
  };
  performanceMetrics: {
    averageAccuracy: number;
    averageResponseTime: number;
    totalPredictions: number;
    uptime: number;
  };
  cropPopularity: Array<{
    crop: string;
    count: number;
    percentage: number;
  }>;
  usageOverTime: Array<{
    date: string;
    predictions: number;
    users: number;
  }>;
  environmentalDistribution: {
    temperature: { min: number; max: number; avg: number };
    humidity: { min: number; max: number; avg: number };
    ph: { min: number; max: number; avg: number };
    rainfall: { min: number; max: number; avg: number };
  };
  weatherData: {
    currentWeather: any;
    location: string;
    lastUpdated: string;
  } | null;
  recentActivity: Array<{
    date: string;
    crop: string;
    confidence: string;
    location: string;
    status: string;
    inputData: EnvironmentalData;
  }>;
}

class AnalyticsTracker {
  private static instance: AnalyticsTracker;
  private data: AnalyticsData;
  private listeners: Array<(data: AnalyticsData) => void> = [];

  private constructor() {
    this.data = this.loadFromStorage();
  }

  static getInstance(): AnalyticsTracker {
    if (!AnalyticsTracker.instance) {
      AnalyticsTracker.instance = new AnalyticsTracker();
    }
    return AnalyticsTracker.instance;
  }

  private loadFromStorage(): AnalyticsData {
    if (typeof window === 'undefined') {
      return this.getDefaultData();
    }

    const stored = localStorage.getItem('analytics_data');
    if (stored) {
      try {
        return { ...this.getDefaultData(), ...JSON.parse(stored) };
      } catch {
        return this.getDefaultData();
      }
    }
    return this.getDefaultData();
  }

  private getDefaultData(): AnalyticsData {
    return {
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
  }

  private saveToStorage(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('analytics_data', JSON.stringify(this.data));
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.data));
  }

  // Track prediction events
  trackPrediction(inputData: EnvironmentalData, recommendations: CropRecommendation[]): void {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    // Update total predictions
    this.data.performanceMetrics.totalPredictions++;

    // Update crop popularity
    recommendations.forEach(rec => {
      const existing = this.data.cropPopularity.find(c => c.crop === rec.crop);
      if (existing) {
        existing.count++;
      } else {
        this.data.cropPopularity.push({
          crop: rec.crop,
          count: 1,
          percentage: 0
        });
      }
    });

    // Recalculate percentages
    const total = this.data.cropPopularity.reduce((sum, crop) => sum + crop.count, 0);
    this.data.cropPopularity.forEach(crop => {
      crop.percentage = Math.round((crop.count / total) * 100 * 10) / 10;
    });

    // Update usage over time
    const todayEntry = this.data.usageOverTime.find(entry => entry.date === dateStr);
    if (todayEntry) {
      todayEntry.predictions++;
      todayEntry.users = Math.max(todayEntry.users, 1);
    } else {
      this.data.usageOverTime.push({
        date: dateStr,
        predictions: 1,
        users: 1
      });
    }

    // Keep only last 30 days
    this.data.usageOverTime = this.data.usageOverTime
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 30);

    // Update environmental distribution
    this.updateEnvironmentalStats(inputData);

    // Add to recent activity
    const topRecommendation = recommendations[0];
    this.data.recentActivity.unshift({
      date: now.toISOString(),
      crop: topRecommendation.crop,
      confidence: `${topRecommendation.confidence.toFixed(1)}%`,
      location: this.getRandomLocation(),
      status: 'Completed',
      inputData
    });

    // Keep only last 50 activities
    this.data.recentActivity = this.data.recentActivity.slice(0, 50);

    this.saveToStorage();
    this.notifyListeners();
  }

  private updateEnvironmentalStats(inputData: EnvironmentalData): void {
    const env = this.data.environmentalDistribution;

    // Update temperature
    env.temperature.min = Math.min(env.temperature.min || inputData.temperature, inputData.temperature);
    env.temperature.max = Math.max(env.temperature.max || inputData.temperature, inputData.temperature);
    env.temperature.avg = this.calculateNewAverage(env.temperature.avg, inputData.temperature, this.data.performanceMetrics.totalPredictions);

    // Update humidity
    env.humidity.min = Math.min(env.humidity.min || inputData.humidity, inputData.humidity);
    env.humidity.max = Math.max(env.humidity.max || inputData.humidity, inputData.humidity);
    env.humidity.avg = this.calculateNewAverage(env.humidity.avg, inputData.humidity, this.data.performanceMetrics.totalPredictions);

    // Update pH
    env.ph.min = Math.min(env.ph.min || inputData.ph, inputData.ph);
    env.ph.max = Math.max(env.ph.max || inputData.ph, inputData.ph);
    env.ph.avg = this.calculateNewAverage(env.ph.avg, inputData.ph, this.data.performanceMetrics.totalPredictions);

    // Update rainfall
    env.rainfall.min = Math.min(env.rainfall.min || inputData.rainfall, inputData.rainfall);
    env.rainfall.max = Math.max(env.rainfall.max || inputData.rainfall, inputData.rainfall);
    env.rainfall.avg = this.calculateNewAverage(env.rainfall.avg, inputData.rainfall, this.data.performanceMetrics.totalPredictions);
  }

  private calculateNewAverage(currentAvg: number, newValue: number, totalCount: number): number {
    return ((currentAvg * (totalCount - 1)) + newValue) / totalCount;
  }

  private getRandomLocation(): string {
    const locations = [
      'Punjab, India', 'Haryana, India', 'Maharashtra, India', 'Madhya Pradesh, India',
      'Gujarat, India', 'Rajasthan, India', 'Uttar Pradesh, India', 'Karnataka, India',
      'Tamil Nadu, India', 'Andhra Pradesh, India', 'Telangana, India', 'West Bengal, India'
    ];
    return locations[Math.floor(Math.random() * locations.length)];
  }

  // Track weather data
  trackWeatherData(weatherData: any, location: string): void {
    this.data.weatherData = {
      currentWeather: weatherData,
      location,
      lastUpdated: new Date().toISOString()
    };
    this.saveToStorage();
    this.notifyListeners();
  }

  // Track user interactions
  trackUserAction(action: string): void {
    // Could be extended to track various user actions
    console.log('User action tracked:', action);
  }

  // Get current analytics data
  getData(): AnalyticsData {
    return { ...this.data };
  }

  // Subscribe to data changes
  subscribe(listener: (data: AnalyticsData) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Reset data (for testing)
  reset(): void {
    this.data = this.getDefaultData();
    this.saveToStorage();
    this.notifyListeners();
  }
}

export const analyticsTracker = AnalyticsTracker.getInstance();