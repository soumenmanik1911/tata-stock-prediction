'use client';

import { useState } from 'react';
import { EnvironmentalData, validateEnvironmentalData, DEMO_DATA } from '@/lib/api';
import { useTheme } from '@/contexts/ThemeContext';

interface InputFormProps {
  onSubmit: (data: EnvironmentalData) => void;
  loading: boolean;
}

interface FormField {
  key: keyof EnvironmentalData;
  label: string;
  unit: string;
  placeholder: string;
  min: number;
  max: number;
}

const FORM_FIELDS: FormField[] = [
  { key: 'N', label: 'Nitrogen', unit: 'kg/ha', placeholder: '0-200', min: 0, max: 200 },
  { key: 'P', label: 'Phosphorus', unit: 'kg/ha', placeholder: '0-200', min: 0, max: 200 },
  { key: 'K', label: 'Potassium', unit: 'kg/ha', placeholder: '0-200', min: 0, max: 200 },
  { key: 'temperature', label: 'Temperature', unit: '°C', placeholder: '-50 to 60', min: -50, max: 60 },
  { key: 'humidity', label: 'Humidity', unit: '%', placeholder: '0-100', min: 0, max: 100 },
  { key: 'ph', label: 'Soil pH', unit: '', placeholder: '0-14', min: 0, max: 14 },
  { key: 'rainfall', label: 'Rainfall', unit: 'mm', placeholder: '0-500', min: 0, max: 500 },
];

export default function InputForm({ onSubmit, loading }: InputFormProps) {
  const { setThemeByCrop } = useTheme();
  const [formData, setFormData] = useState<Partial<EnvironmentalData>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [touched, setTouched] = useState<Set<keyof EnvironmentalData>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (key: keyof EnvironmentalData, value: string) => {
    const numValue = value === '' ? undefined : parseFloat(value);
    setFormData(prev => ({ ...prev, [key]: numValue }));

    // Clear errors when user starts typing
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const handleBlur = (key: keyof EnvironmentalData) => {
    setTouched(prev => new Set(prev).add(key));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors([]);

    try {
      const validationErrors = validateEnvironmentalData(formData);
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }

      // All fields are validated and present
      const completeData: EnvironmentalData = {
        N: formData.N!,
        P: formData.P!,
        K: formData.K!,
        temperature: formData.temperature!,
        humidity: formData.humidity!,
        ph: formData.ph!,
        rainfall: formData.rainfall!,
      };

      await onSubmit(completeData);
    } catch (error) {
      console.error('Form submission error:', error);
      setErrors(['An unexpected error occurred. Please try again.']);
    } finally {
      setIsSubmitting(false);
    }
  };

  const loadDemoData = (data: EnvironmentalData) => {
    setFormData(data);
    setErrors([]);
    setTouched(new Set());
  };

  const handleDemoSelect = (cropName: string) => {
    const demoData = DEMO_DATA[cropName];
    if (demoData) {
      loadDemoData(demoData);
      setThemeByCrop(cropName);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="gradient-card rounded-2xl p-8 card-shadow">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-black mb-2">Environmental Parameters</h2>
          <p className="text-gray-700">Enter the environmental conditions for crop recommendation</p>
        </div>

        {/* Demo Data Selector */}
        <div className="mb-6">
          <label htmlFor="demo-select" className="block text-sm font-semibold text-black mb-2">
            Load Demo Data (Optional)
          </label>
          <select
            id="demo-select"
            onChange={(e) => handleDemoSelect(e.target.value)}
            className="input-field"
            defaultValue=""
          >
            <option value="" disabled>Select a crop to load demo data...</option>
            {Object.keys(DEMO_DATA).map((cropName) => (
              <option key={cropName} value={cropName}>
                {cropName.charAt(0).toUpperCase() + cropName.slice(1)} - Sample Conditions
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-600 mt-1">
            Choose a crop to automatically fill the form with typical environmental conditions
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FORM_FIELDS.map((field) => (
              <div key={field.key} className="space-y-2">
                <label htmlFor={field.key} className="block text-sm font-semibold text-black">
                  {field.label} {field.unit && `(${field.unit})`}
                </label>
                <input
                  type="number"
                  id={field.key}
                  value={formData[field.key] ?? ''}
                  onChange={(e) => handleInputChange(field.key, e.target.value)}
                  onBlur={() => handleBlur(field.key)}
                  placeholder={field.placeholder}
                  min={field.min}
                  max={field.max}
                  step="0.1"
                  className="input-field"
                  disabled={loading}
                />
              </div>
            ))}
          </div>

          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="text-red-800 font-semibold mb-2">Please fix the following errors:</h3>
              <ul className="list-disc list-inside space-y-1">
                {errors.map((error, index) => (
                  <li key={index} className="text-red-700 text-sm">{error}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              type="submit"
              disabled={loading || isSubmitting}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading || isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Getting Recommendations...
                </div>
              ) : (
                'Get Crop Recommendations'
              )}
            </button>

            <button
              type="button"
              onClick={() => loadDemoData({
                N: 90, P: 42, K: 43, temperature: 20.9, humidity: 82.0, ph: 6.5, rainfall: 202.9
              })}
              className="btn-secondary"
              disabled={loading || isSubmitting}
            >
              Quick Demo (Rice)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}