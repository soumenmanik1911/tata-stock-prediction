// Theme configuration for dynamic crop-based theming
export interface CropTheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  name: string;
}

export const CROP_THEMES: Record<string, CropTheme> = {
  rice: {
    primary: '#22c55e', // Green
    secondary: '#16a34a',
    accent: '#dcfce7',
    background: '#f0fdf4',
    text: '#166534',
    name: 'Rice'
  },
  wheat: {
    primary: '#eab308', // Yellow
    secondary: '#ca8a04',
    accent: '#fef3c7',
    background: '#fffbeb',
    text: '#92400e',
    name: 'Wheat'
  },
  corn: {
    primary: '#f59e0b', // Amber
    secondary: '#d97706',
    accent: '#fef3c7',
    background: '#fffbeb',
    text: '#92400e',
    name: 'Corn'
  },
  soybeans: {
    primary: '#8b5cf6', // Purple
    secondary: '#7c3aed',
    accent: '#ede9fe',
    background: '#faf5ff',
    text: '#581c87',
    name: 'Soybeans'
  },
  maize: {
    primary: '#f97316', // Orange
    secondary: '#ea580c',
    accent: '#fed7aa',
    background: '#fff7ed',
    text: '#9a3412',
    name: 'Maize'
  },
  chickpea: {
    primary: '#a3a3a3', // Gray
    secondary: '#737373',
    accent: '#f5f5f4',
    background: '#fafaf9',
    text: '#404040',
    name: 'Chickpea'
  },
  banana: {
    primary: '#eab308', // Yellow
    secondary: '#ca8a04',
    accent: '#fef3c7',
    background: '#fffbeb',
    text: '#92400e',
    name: 'Banana'
  },
  mango: {
    primary: '#f97316', // Orange
    secondary: '#ea580c',
    accent: '#fed7aa',
    background: '#fff7ed',
    text: '#9a3412',
    name: 'Mango'
  },
  coffee: {
    primary: '#92400e', // Brown
    secondary: '#78350f',
    accent: '#fed7aa',
    background: '#fef3c7',
    text: '#451a03',
    name: 'Coffee'
  },
  cotton: {
    primary: '#f5f5f4', // Light gray
    secondary: '#e5e5e5',
    accent: '#fafafa',
    background: '#ffffff',
    text: '#737373',
    name: 'Cotton'
  },
  default: {
    primary: '#22c55e', // Default green
    secondary: '#16a34a',
    accent: '#dcfce7',
    background: '#f0fdf4',
    text: '#166534',
    name: 'Default'
  }
};

export function getCropTheme(cropName: string): CropTheme {
  return CROP_THEMES[cropName.toLowerCase()] || CROP_THEMES.default;
}

export function getRandomTheme(): CropTheme {
  const themes = Object.values(CROP_THEMES).filter(theme => theme.name !== 'Default');
  return themes[Math.floor(Math.random() * themes.length)];
}