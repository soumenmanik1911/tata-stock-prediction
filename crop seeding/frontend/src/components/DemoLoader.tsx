'use client';

import { EnvironmentalData, DEMO_DATA } from '@/lib/api';

interface DemoLoaderProps {
  onLoadDemo: (data: EnvironmentalData) => void;
  disabled?: boolean;
}

const DEMO_PRESETS = [
  {
    name: 'Rice',
    emoji: '🌾',
    description: 'Tropical/Asian conditions',
    data: DEMO_DATA.rice
  },
  {
    name: 'Maize',
    emoji: '🌽',
    description: 'Temperate conditions',
    data: DEMO_DATA.maize
  },
  {
    name: 'Chickpea',
    emoji: '🫘',
    description: 'Mediterranean conditions',
    data: DEMO_DATA.chickpea
  },
  {
    name: 'Banana',
    emoji: '🍌',
    description: 'Tropical humid conditions',
    data: DEMO_DATA.banana
  },
  {
    name: 'Mango',
    emoji: '🥭',
    description: 'Tropical conditions',
    data: DEMO_DATA.mango
  }
];

export default function DemoLoader({ onLoadDemo, disabled = false }: DemoLoaderProps) {
  return (
    <div className="w-full max-w-4xl mx-auto mt-6">
      <div className="gradient-card rounded-2xl p-6 card-shadow">
        <div className="text-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">🚀 Quick Demo</h3>
          <p className="text-gray-600">Try these pre-configured environmental conditions for different crops</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEMO_PRESETS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => onLoadDemo(preset.data)}
              disabled={disabled}
              className="bg-white/80 hover:bg-white/90 rounded-xl p-4 transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none border border-gray-200"
            >
              <div className="text-center">
                <div className="text-3xl mb-2">{preset.emoji}</div>
                <div className="font-semibold text-gray-800">{preset.name}</div>
                <div className="text-sm text-gray-600 mt-1">{preset.description}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="text-center mt-4 text-sm text-gray-500">
          Click any preset to auto-fill the form with optimal conditions for that crop
        </div>
      </div>
    </div>
  );
}