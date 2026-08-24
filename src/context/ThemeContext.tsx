import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ThemeColorPalette, User } from '../types';
import {
  THEME_PALETTES,
  PaletteConfig,
  getStoredTheme,
  setStoredTheme,
  applyThemeToDocument,
} from '../lib/theme';
import { api } from '../lib/api';

interface ThemeContextType {
  theme: ThemeColorPalette;
  palette: PaletteConfig;
  setTheme: (theme: ThemeColorPalette) => void;
  saveTheme: (theme: ThemeColorPalette) => Promise<boolean>;
  isSaving: boolean;
  palettes: PaletteConfig[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  user?: User | null;
  onUserThemeUpdated?: (updatedUser: User) => void;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  user,
  onUserThemeUpdated,
}) => {
  const [theme, setThemeState] = useState<ThemeColorPalette>(() => {
    if (user?.themeColor && THEME_PALETTES[user.themeColor]) {
      return user.themeColor;
    }
    return getStoredTheme();
  });

  const [isSaving, setIsSaving] = useState(false);

  // Sync state when user prop changes
  useEffect(() => {
    if (user?.themeColor && THEME_PALETTES[user.themeColor]) {
      setThemeState(user.themeColor);
      setStoredTheme(user.themeColor);
      applyThemeToDocument(user.themeColor);
    }
  }, [user?.themeColor]);

  // Initial apply to document
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const setTheme = (newTheme: ThemeColorPalette) => {
    if (THEME_PALETTES[newTheme]) {
      setThemeState(newTheme);
      setStoredTheme(newTheme);
      applyThemeToDocument(newTheme);
    }
  };

  const saveTheme = async (newTheme: ThemeColorPalette): Promise<boolean> => {
    if (!THEME_PALETTES[newTheme]) return false;
    setTheme(newTheme);
    setIsSaving(true);

    try {
      const res = await api.updateTheme(newTheme);
      if (res.user && onUserThemeUpdated) {
        onUserThemeUpdated(res.user);
      }
      return true;
    } catch (err) {
      console.warn('Failed to save theme to server, saved locally only:', err);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const palette = THEME_PALETTES[theme] || THEME_PALETTES.emerald;
  const palettes = Object.values(THEME_PALETTES);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        palette,
        setTheme,
        saveTheme,
        isSaving,
        palettes,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    // Fallback if rendered outside provider
    const defaultTheme = getStoredTheme();
    const palette = THEME_PALETTES[defaultTheme] || THEME_PALETTES.emerald;
    return {
      theme: defaultTheme,
      palette,
      setTheme: (t) => {
        setStoredTheme(t);
        applyThemeToDocument(t);
      },
      saveTheme: async () => true,
      isSaving: false,
      palettes: Object.values(THEME_PALETTES),
    };
  }
  return context;
}
