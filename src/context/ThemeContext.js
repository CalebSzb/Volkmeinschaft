import React, { createContext, useState, useEffect, useContext } from 'react';
import { StorageService } from '../services/StorageService';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [fontSize, setFontSize] = useState('medium');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const settings = await StorageService.getSettings();
    if (settings) {
      setIsDark(settings.isDark ?? false);
      setFontSize(settings.fontSize ?? 'medium');
    }
  };

  const toggleTheme = async () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    await StorageService.saveSettings({ isDark: newTheme, fontSize });
  };

  const changeFontSize = async (size) => {
    setFontSize(size);
    await StorageService.saveSettings({ isDark, fontSize: size });
  };

  const theme = {
    isDark,

    colors: {
      background: isDark ? '#0F172A' : '#FFFFFF',
      surface: isDark ? '#1E293B' : '#F8FAFC',
      primary: isDark ? '#3B82F6' : '#2563EB',
      text: isDark ? '#F1F5F9' : '#1E293B',
      textSecondary: isDark ? '#94A3B8' : '#64748B',
      border: isDark ? '#334155' : '#E2E8F0',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
    },

    fontSize: {
      small: {
        base: 12,
        body: 14,
        title: 20,
        display: 32,
      },
      medium: {
        base: 14,
        body: 16,
        title: 24,
        display: 36,
      },
      large: {
        base: 16,
        body: 18,
        title: 28,
        display: 40,
      },
    }[fontSize],

    shadows: {
      small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
      },
      medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
      },
      large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
      },
    },
  };

  return (
    <ThemeContext.Provider
      value={{ theme, toggleTheme, changeFontSize, fontSize }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
