// API integration functions for Flask backend

const API_BASE_URL = 'http://localhost:5000/api';

export interface EnvironmentalData {
  N: number;
  P: number;
  K: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
}

export interface CropRecommendation {
  crop: string;
  confidence: number;
  explanation: string;
}

export interface PredictionResponse {
  success: boolean;
  recommendations: CropRecommendation[];
  input_features: EnvironmentalData;
  error?: string;
}

export interface HealthResponse {
  status: string;
  message: string;
}

export interface CropsResponse {
  crops: string[];
  error?: string;
}

// API call functions
export async function getHealthStatus(): Promise<HealthResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Health check failed:', error);
    return {
      status: 'error',
      message: 'Unable to connect to backend service'
    };
  }
}

export async function getAvailableCrops(): Promise<CropsResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/crops`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch crops:', error);
    return {
      crops: [],
      error: 'Unable to fetch available crops'
    };
  }
}

export async function getCropRecommendations(data: EnvironmentalData): Promise<PredictionResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Prediction failed:', error);
    return {
      success: false,
      recommendations: [],
      input_features: data,
      error: error instanceof Error ? error.message : 'Prediction failed'
    };
  }
}

// Validation functions
export function validateEnvironmentalData(data: Partial<EnvironmentalData>): string[] {
  const errors: string[] = [];
  const requiredFields: (keyof EnvironmentalData)[] = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall'];

  // Check required fields
  for (const field of requiredFields) {
    if (data[field] === undefined || data[field] === null) {
      errors.push(`${field} is required`);
      continue;
    }

    const value = data[field]!;

    // Type validation
    if (typeof value !== 'number' || isNaN(value)) {
      errors.push(`${field} must be a valid number`);
      continue;
    }

    // Range validation
    switch (field) {
      case 'N':
      case 'P':
      case 'K':
        if (value < 0 || value > 200) {
          errors.push(`${field} must be between 0 and 200 kg/ha`);
        }
        break;
      case 'temperature':
        if (value < -50 || value > 60) {
          errors.push(`${field} must be between -50°C and 60°C`);
        }
        break;
      case 'humidity':
        if (value < 0 || value > 100) {
          errors.push(`${field} must be between 0% and 100%`);
        }
        break;
      case 'ph':
        if (value < 0 || value > 14) {
          errors.push(`${field} must be between 0 and 14`);
        }
        break;
      case 'rainfall':
        if (value < 0 || value > 500) {
          errors.push(`${field} must be between 0mm and 500mm`);
        }
        break;
    }
  }

  return errors;
}

// Demo data for testing - diverse crop examples
export const DEMO_DATA: Record<string, EnvironmentalData> = {
  rice: {
    N: 90,
    P: 42,
    K: 43,
    temperature: 20.9,
    humidity: 82.0,
    ph: 6.5,
    rainfall: 202.9
  },
  wheat: {
    N: 60,
    P: 35,
    K: 25,
    temperature: 15.5,
    humidity: 45.2,
    ph: 6.8,
    rainfall: 85.3
  },
  corn: {
    N: 85,
    P: 55,
    K: 45,
    temperature: 25.3,
    humidity: 58.9,
    ph: 6.0,
    rainfall: 120.5
  },
  soybeans: {
    N: 45,
    P: 65,
    K: 75,
    temperature: 22.1,
    humidity: 52.4,
    ph: 6.9,
    rainfall: 95.8
  },
  maize: {
    N: 77,
    P: 48,
    K: 42,
    temperature: 22.8,
    humidity: 65.7,
    ph: 6.2,
    rainfall: 67.7
  },
  chickpea: {
    N: 40,
    P: 59,
    K: 86,
    temperature: 18.9,
    humidity: 16.7,
    ph: 7.0,
    rainfall: 67.2
  },
  banana: {
    N: 100,
    P: 82,
    K: 50,
    temperature: 27.0,
    humidity: 80.6,
    ph: 5.9,
    rainfall: 104.6
  },
  mango: {
    N: 20,
    P: 27,
    K: 30,
    temperature: 31.2,
    humidity: 50.0,
    ph: 5.0,
    rainfall: 94.7
  },
  coffee: {
    N: 30,
    P: 25,
    K: 35,
    temperature: 23.5,
    humidity: 75.8,
    ph: 5.5,
    rainfall: 180.2
  },
  cotton: {
    N: 55,
    P: 40,
    K: 30,
    temperature: 28.7,
    humidity: 62.1,
    ph: 7.2,
    rainfall: 78.4
  }
};