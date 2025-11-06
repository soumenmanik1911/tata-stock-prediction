export const OPENWEATHER_API_KEY = '2057b15ba0277b5f8a82bc4b0162b217';

export interface WeatherData {
  temperature: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  weatherDescription: string;
  weatherIcon: string;
  visibility: number;
  uvIndex?: number;
  feelsLike: number;
  dewPoint?: number;
  precipitation?: {
    '1h': number;
    '3h': number;
  };
}

export interface WeatherForecast {
  date: string;
  temperature: {
    min: number;
    max: number;
    day: number;
    night: number;
  };
  humidity: number;
  weatherDescription: string;
  weatherIcon: string;
  precipitation: number;
  windSpeed: number;
  pressure: number;
}

export interface WeatherAlert {
  id: string;
  title: string;
  description: string;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  start: number;
  end: number;
  tags: string[];
}

export interface LocationData {
  lat: number;
  lon: number;
  city: string;
  country: string;
  state?: string;
}

// OpenWeather API endpoints
const WEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_BASE_URL = 'https://api.openweathermap.org/geo/1.0';

// Get current weather by coordinates
export async function getCurrentWeather(lat: number, lon: number): Promise<WeatherData> {
  try {
    const response = await fetch(
      `${WEATHER_BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`
    );

    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      temperature: Math.round(data.main.temp),
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: data.wind.speed,
      windDirection: data.wind.deg,
      weatherDescription: data.weather[0].description,
      weatherIcon: data.weather[0].icon,
      visibility: data.visibility / 1000, // Convert to km
      feelsLike: Math.round(data.main.feels_like),
      dewPoint: data.main.temp - ((100 - data.main.humidity) / 5), // Approximate calculation
    };
  } catch (error) {
    console.error('Error fetching current weather:', error);
    throw new Error('Failed to fetch current weather data');
  }
}

// Get 5-day weather forecast
export async function getWeatherForecast(lat: number, lon: number): Promise<WeatherForecast[]> {
  try {
    const response = await fetch(
      `${WEATHER_BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`
    );

    if (!response.ok) {
      throw new Error(`Forecast API error: ${response.status}`);
    }

    const data = await response.json();

    // Group by date and calculate daily aggregates
    const dailyData: { [key: string]: any[] } = {};

    data.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000).toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = [];
      }
      dailyData[date].push(item);
    });

    return Object.entries(dailyData).slice(0, 5).map(([date, items]) => {
      const temps = items.map(item => item.main.temp);
      const humidities = items.map(item => item.main.humidity);
      const precipitations = items.map(item => item.rain?.['3h'] || 0);
      const winds = items.map(item => item.wind.speed);

      return {
        date,
        temperature: {
          min: Math.round(Math.min(...temps)),
          max: Math.round(Math.max(...temps)),
          day: Math.round(items.find(item => item.sys.pod === 'd')?.main.temp || temps[0]),
          night: Math.round(items.find(item => item.sys.pod === 'n')?.main.temp || temps[temps.length - 1]),
        },
        humidity: Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length),
        weatherDescription: items[0].weather[0].description,
        weatherIcon: items[0].weather[0].icon,
        precipitation: Math.round(precipitations.reduce((a, b) => a + b, 0) * 100) / 100,
        windSpeed: Math.round(winds.reduce((a, b) => a + b, 0) / winds.length * 10) / 10,
        pressure: Math.round(items[0].main.pressure),
      };
    });
  } catch (error) {
    console.error('Error fetching weather forecast:', error);
    throw new Error('Failed to fetch weather forecast data');
  }
}

// Get weather alerts (if available)
export async function getWeatherAlerts(lat: number, lon: number): Promise<WeatherAlert[]> {
  try {
    // Note: Weather alerts are not available in all regions and require One Call API 3.0
    // This is a placeholder for future implementation
    const response = await fetch(
      `${WEATHER_BASE_URL}/onecall?lat=${lat}&lon=${lon}&exclude=current,minutely,hourly,daily&appid=${OPENWEATHER_API_KEY}`
    );

    if (!response.ok) {
      // Return empty array if alerts are not available
      return [];
    }

    const data = await response.json();
    return data.alerts || [];
  } catch (error) {
    console.error('Error fetching weather alerts:', error);
    return [];
  }
}

// Get location coordinates from city name
export async function getLocationCoordinates(cityName: string): Promise<LocationData[]> {
  try {
    const response = await fetch(
      `${GEO_BASE_URL}/direct?q=${encodeURIComponent(cityName)}&limit=5&appid=${OPENWEATHER_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`Geocoding API error: ${response.status}`);
    }

    const data = await response.json();

    return data.map((item: any) => ({
      lat: item.lat,
      lon: item.lon,
      city: item.name,
      country: item.country,
      state: item.state,
    }));
  } catch (error) {
    console.error('Error fetching location coordinates:', error);
    throw new Error('Failed to find location');
  }
}

// Get location name from coordinates (reverse geocoding)
export async function getLocationName(lat: number, lon: number): Promise<LocationData> {
  try {
    const response = await fetch(
      `${GEO_BASE_URL}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${OPENWEATHER_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`Reverse geocoding API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.length === 0) {
      throw new Error('Location not found');
    }

    const item = data[0];
    return {
      lat: item.lat,
      lon: item.lon,
      city: item.name,
      country: item.country,
      state: item.state,
    };
  } catch (error) {
    console.error('Error fetching location name:', error);
    throw new Error('Failed to get location name');
  }
}

// Get user's current location (browser geolocation)
export function getCurrentLocation(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      (error) => {
        reject(new Error(`Geolocation error: ${error.message}`));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  });
}

// Weather-based crop recommendations helper
export function getWeatherBasedInsights(
  currentWeather: WeatherData,
  forecast: WeatherForecast[],
  cropType?: string
): {
  suitability: 'excellent' | 'good' | 'fair' | 'poor';
  insights: string[];
  recommendations: string[];
} {
  const insights: string[] = [];
  const recommendations: string[] = [];

  // Temperature analysis
  if (currentWeather.temperature < 10) {
    insights.push('Low temperatures may affect crop growth');
    recommendations.push('Consider frost protection measures');
  } else if (currentWeather.temperature > 35) {
    insights.push('High temperatures may stress crops');
    recommendations.push('Ensure adequate irrigation and shade');
  } else {
    insights.push('Temperature conditions are favorable');
  }

  // Humidity analysis
  if (currentWeather.humidity < 30) {
    insights.push('Low humidity may increase water requirements');
    recommendations.push('Monitor soil moisture closely');
  } else if (currentWeather.humidity > 80) {
    insights.push('High humidity may promote fungal diseases');
    recommendations.push('Ensure good air circulation');
  }

  // Precipitation forecast
  const totalPrecipitation = forecast.reduce((sum, day) => sum + day.precipitation, 0);
  if (totalPrecipitation < 10) {
    insights.push('Low precipitation expected - irrigation may be needed');
    recommendations.push('Plan supplemental irrigation');
  } else if (totalPrecipitation > 50) {
    insights.push('Heavy rainfall expected');
    recommendations.push('Prepare for waterlogging prevention');
  }

  // Determine overall suitability
  let suitability: 'excellent' | 'good' | 'fair' | 'poor' = 'good';

  if (currentWeather.temperature >= 15 && currentWeather.temperature <= 30 &&
      currentWeather.humidity >= 40 && currentWeather.humidity <= 70 &&
      totalPrecipitation >= 20 && totalPrecipitation <= 40) {
    suitability = 'excellent';
  } else if (currentWeather.temperature < 10 || currentWeather.temperature > 35 ||
             currentWeather.humidity < 20 || currentWeather.humidity > 85 ||
             totalPrecipitation < 5 || totalPrecipitation > 60) {
    suitability = 'poor';
  } else if (currentWeather.temperature < 15 || currentWeather.temperature > 32 ||
             currentWeather.humidity < 30 || currentWeather.humidity > 75 ||
             totalPrecipitation < 10 || totalPrecipitation > 50) {
    suitability = 'fair';
  }

  return { suitability, insights, recommendations };
}