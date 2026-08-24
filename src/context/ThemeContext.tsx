import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeContextType {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemeMode) => Promise<void>;
  isSystem: boolean;
}

const THEME_STORAGE_KEY = 'feelfreak_theme_preference';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Helper to determine system preference safely
const getSystemTheme = (): ResolvedTheme => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const ThemeProvider: React.FC<{
  children: React.ReactNode;
  userThemePreference?: ThemeMode;
}> = ({ children, userThemePreference }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        return stored;
      }
    }
    return userThemePreference || 'light';
  });

  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => {
    if (theme === 'system') {
      return getSystemTheme();
    }
    return theme === 'dark' ? 'dark' : 'light';
  });

  // Apply data-theme attribute on documentElement
  const applyThemeToDOM = useCallback((targetTheme: ResolvedTheme) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-theme', targetTheme);
    if (targetTheme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, []);

  // Update resolved theme whenever theme or system preference changes
  useEffect(() => {
    let resolved: ResolvedTheme;
    if (theme === 'system') {
      resolved = getSystemTheme();
    } else {
      resolved = theme;
    }
    setResolvedTheme(resolved);
    applyThemeToDOM(resolved);
  }, [theme, applyThemeToDOM]);

  // Listen to OS prefers-color-scheme changes when in System mode
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (theme === 'system') {
        const nextResolved: ResolvedTheme = e.matches ? 'dark' : 'light';
        setResolvedTheme(nextResolved);
        applyThemeToDOM(nextResolved);
      }
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else if ((mediaQuery as any).addListener) {
      (mediaQuery as any).addListener(handleChange);
      return () => (mediaQuery as any).removeListener(handleChange);
    }
  }, [theme, applyThemeToDOM]);

  // Sync when user prop updates
  useEffect(() => {
    if (userThemePreference && userThemePreference !== theme) {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (!stored) {
        setThemeState(userThemePreference);
      }
    }
  }, [userThemePreference]);

  // User-facing theme setter
  const setTheme = async (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    }

    const nextResolved = newTheme === 'system' ? getSystemTheme() : newTheme;
    setResolvedTheme(nextResolved);
    applyThemeToDOM(nextResolved);

    // Sync to backend if authenticated
    try {
      await api.updateProfile({ themePreference: newTheme });
    } catch (err) {
      // Non-blocking background sync failure
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        setTheme,
        isSystem: theme === 'system',
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    // Safe fallback when rendered outside ThemeProvider (e.g. pre-auth screens or standalone portals)
    let fallbackTheme: ThemeMode = 'light';
    let fallbackResolved: ResolvedTheme = 'light';
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        fallbackTheme = stored;
      }
      const domAttr = document.documentElement.getAttribute('data-theme');
      if (domAttr === 'dark' || domAttr === 'light') {
        fallbackResolved = domAttr;
      } else if (fallbackTheme === 'system') {
        fallbackResolved = getSystemTheme();
      } else {
        fallbackResolved = fallbackTheme === 'dark' ? 'dark' : 'light';
      }
    }
    return {
      theme: fallbackTheme,
      resolvedTheme: fallbackResolved,
      setTheme: async (t: ThemeMode) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem(THEME_STORAGE_KEY, t);
          const resolved = t === 'system' ? getSystemTheme() : (t as ResolvedTheme);
          document.documentElement.setAttribute('data-theme', resolved);
          if (resolved === 'dark') {
            document.documentElement.classList.add('dark');
            document.documentElement.classList.remove('light');
          } else {
            document.documentElement.classList.add('light');
            document.documentElement.classList.remove('dark');
          }
        }
      },
      isSystem: fallbackTheme === 'system',
    };
  }
  return context;
};
