import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import * as SecureStore from 'expo-secure-store';

const LIGHT = {
  primary: '#FF1351',
  primaryDark: '#D9103F',
  primaryLight: '#FF4D7A',
  secondary: '#2D2D2D',
  surface: '#FDF8F4',
  card: '#FFFFFF',
  dark: '#2D2D2D',
  text: '#2D2D2D',
  textSecondary: '#7A7A7A',
  muted: '#7A7A7A',
  border: '#E5E7EB',
  inputBg: '#FFFFFF',
  error: '#EF4444',
  success: '#22C55E',
  tabBar: '#FFFFFF',
  statusBar: 'dark',
  isDark: false,
};

const DARK = {
  primary: '#FF3366',
  primaryDark: '#E6174D',
  primaryLight: '#FF6B8A',
  secondary: '#E0E0E0',
  surface: '#0F0F14',
  card: '#1A1A24',
  dark: '#FFFFFF',
  text: '#F0F0F5',
  textSecondary: '#8E8E9A',
  muted: '#6B6B7B',
  border: '#2A2A38',
  inputBg: '#1A1A24',
  error: '#FF4D4D',
  success: '#34D399',
  tabBar: '#141420',
  statusBar: 'light',
  isDark: true,
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState('light');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync('theme_mode').then(v => {
      if (v === 'dark' || v === 'light') setMode(v);
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  const toggleTheme = async () => {
    const next = mode === 'light' ? 'dark' : 'light';
    setMode(next);
    await SecureStore.setItemAsync('theme_mode', next);
  };

  const setTheme = async (m) => {
    setMode(m);
    await SecureStore.setItemAsync('theme_mode', m);
  };

  const theme = useMemo(() => mode === 'dark' ? DARK : LIGHT, [mode]);

  const value = useMemo(() => ({ theme, mode, toggleTheme, setTheme, loaded }), [theme, mode, loaded]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

// Drop-in replacement for COLORS — screens can do: const COLORS = useColors();
export function useColors() {
  const { theme } = useContext(ThemeContext);
  return {
    ...theme,
    // map theme keys back to COLORS-compatible keys
    white: theme.isDark ? '#FFFFFF' : '#FFFFFF',
  };
}
