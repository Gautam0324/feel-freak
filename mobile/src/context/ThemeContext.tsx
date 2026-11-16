import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  mode: ThemeMode;
  bgPrimary: string;
  bgSecondary: string;
  surface: string;
  surfaceCard: string;
  surfaceHover: string;
  border: string;
  borderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryHover: string;
  inputBg: string;
  inputBorder: string;
  pillBg: string;
  badgeBg: string;
}

export const darkTheme: ThemeColors = {
  mode: 'dark',
  bgPrimary: '#050508',
  bgSecondary: '#09090b',
  surface: '#0a0a0d',
  surfaceCard: '#0e0e12',
  surfaceHover: '#18181f',
  border: '#1f1f28',
  borderSubtle: '#171720',
  textPrimary: '#fafafa',
  textSecondary: '#a1a1aa',
  textMuted: '#71717a',
  primary: '#00ADA5',
  primaryHover: '#028AC4',
  inputBg: '#09090c',
  inputBorder: '#27272a',
  pillBg: '#121216',
  badgeBg: 'rgba(0, 173, 165, 0.12)',
};

export const lightTheme: ThemeColors = {
  mode: 'light',
  bgPrimary: '#f8fafc',
  bgSecondary: '#ffffff',
  surface: '#ffffff',
  surfaceCard: '#ffffff',
  surfaceHover: '#f1f5f9',
  border: '#e2e8f0',
  borderSubtle: '#edf2f7',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#94a3b8',
  primary: '#00ADA5',
  primaryHover: '#028AC4',
  inputBg: '#ffffff',
  inputBorder: '#cbd5e1',
  pillBg: '#f1f5f9',
  badgeBg: 'rgba(0, 173, 165, 0.1)',
};

interface ThemeContextType {
  theme: ThemeColors;
  mode: ThemeMode;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: lightTheme,
  mode: 'light',
  toggleTheme: () => {},
  setMode: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('light');

  const toggleTheme = () => {
    // Locked to light mode
    setMode('light');
  };

  const theme = lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, mode: 'light', toggleTheme, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

