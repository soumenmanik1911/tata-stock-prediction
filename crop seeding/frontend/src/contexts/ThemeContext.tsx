'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CropTheme, getCropTheme, getRandomTheme } from '@/lib/theme';

interface ThemeContextType {
  currentTheme: CropTheme;
  setThemeByCrop: (cropName: string) => void;
  setRandomTheme: () => void;
  resetToDefault: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<CropTheme>(getCropTheme('default'));

  const setThemeByCrop = (cropName: string) => {
    const theme = getCropTheme(cropName);
    setCurrentTheme(theme);
  };

  const setRandomTheme = () => {
    const theme = getRandomTheme();
    setCurrentTheme(theme);
  };

  const resetToDefault = () => {
    setCurrentTheme(getCropTheme('default'));
  };

  // Apply theme to CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-primary', currentTheme.primary);
    root.style.setProperty('--theme-secondary', currentTheme.secondary);
    root.style.setProperty('--theme-accent', currentTheme.accent);
    root.style.setProperty('--theme-background', currentTheme.background);
    root.style.setProperty('--theme-text', currentTheme.text);
  }, [currentTheme]);

  return (
    <ThemeContext.Provider value={{
      currentTheme,
      setThemeByCrop,
      setRandomTheme,
      resetToDefault
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}