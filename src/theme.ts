import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme, type ViewStyle } from 'react-native';

export type ThemeMode = 'system' | 'light' | 'dark';
export type ThemeScheme = 'light' | 'dark';

export type Theme = {
  isDark: boolean;
  colors: {
    background: string;
    surface: string;
    primary: string;
    accent: string;
    onAccent: string;
    accentText: string;
    accentLight: string;
    accentBorder: string;
    accentBorderStrong: string;
    success: string;
    successLight: string;
    successBorder: string;
    danger: string;
    dangerLight: string;
    dangerSurface: string;
    dangerBorder: string;
    muted: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    border: string;
    progressTrack: string;
    tabBar: string;
    white: string;
    gold: string;
    overlay: string;
    overlayMedium: string;
    overlayStrong: string;
    overlayHeavy: string;
    goldLight: string;
    goldDark: string;
    cardWarmSurface: string;
    cardWarmSurfaceSecondary: string;
    cardDarkSurface: string;
    cardDarkSurfaceSecondary: string;
    cardFrameBorder: string;
    cardFrameBorderGlow: string;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    full: number;
  };
  shadow: {
    card: ViewStyle;
    cardMedium: ViewStyle;
    hero: ViewStyle;
    gold: ViewStyle;
    tabBar: ViewStyle;
  };
};

export const DARK_THEME: Theme = {
  isDark: true,
  colors: {
    background: '#121212',
    surface: '#1E1E1E',
    primary: '#E0E0E0',
    accent: '#C9963C',
    onAccent: '#18181B',
    accentText: '#D4A54D',
    accentLight: 'rgba(201,150,60,0.1)',
    accentBorder: 'rgba(201,150,60,0.25)',
    accentBorderStrong: 'rgba(201,150,60,0.4)',
    success: '#10B981',
    successLight: 'rgba(16,185,129,0.15)',
    successBorder: 'rgba(16,185,129,0.45)',
    danger: '#EF4444',
    dangerLight: '#FEE2E2',
    dangerSurface: 'rgba(239,68,68,0.1)',
    dangerBorder: 'rgba(239,68,68,0.25)',
    muted: '#6B7280',
    textPrimary: '#FFFFFF',
    textSecondary: '#A1A1AA',
    textMuted: '#8E8E98',
    border: '#27272A',
    progressTrack: '#3F3F46',
    tabBar: '#18181B',
    white: '#FFFFFF',
    gold: '#FFD700',
    overlay: 'rgba(0,0,0,0.4)',
    overlayMedium: 'rgba(0,0,0,0.52)',
    overlayStrong: 'rgba(0,0,0,0.65)',
    overlayHeavy: 'rgba(0,0,0,0.75)',
    goldLight: '#F3D282',
    goldDark: '#9A6E18',
    cardWarmSurface: '#FFFDF9',
    cardWarmSurfaceSecondary: '#F8EED9',
    cardDarkSurface: '#0B0F19',
    cardDarkSurfaceSecondary: '#131B2E',
    cardFrameBorder: 'rgba(201,150,60,0.38)',
    cardFrameBorderGlow: 'rgba(201,150,60,0.18)',
  },
  radius: {
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
    full: 9999,
  },
  shadow: {
    card: {
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 3,
    },
    cardMedium: {
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 5,
    },
    hero: {
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
      elevation: 10,
    },
    gold: {
      shadowColor: '#C9963C',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 6,
    },
    tabBar: {
      shadowColor: '#C9963C',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 8,
    },
  },
};

export const LIGHT_THEME: Theme = {
  ...DARK_THEME,
  isDark: false,
  colors: {
    ...DARK_THEME.colors,
    background: '#F8FAFC',
    surface: '#FFFFFF',
    primary: '#0F172A',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    border: '#E2E8F0',
    progressTrack: '#CBD5E1',
    tabBar: '#FFFFFF',
    accentLight: 'rgba(201,150,60,0.14)',
    accentText: '#9A6E18',
    successBorder: '#BBF7D0',
  },
};

export function resolveThemeScheme(mode: ThemeMode, systemScheme: ThemeScheme): ThemeScheme {
  if (mode === 'light' || mode === 'dark') return mode;
  return systemScheme;
}

export function getNavigationThemeColors(mode: ThemeMode, systemScheme: ThemeScheme) {
  const isDark = resolveThemeScheme(mode, systemScheme) === 'dark';
  const themeColors = isDark ? DARK_THEME.colors : LIGHT_THEME.colors;
  
  return {
    primary: themeColors.accent,
    background: themeColors.background,
    card: themeColors.surface,
    text: themeColors.textPrimary,
    border: themeColors.border,
    notification: themeColors.accent,
  };
}

const ThemeContext = createContext<Theme>(DARK_THEME);

export function ThemeProvider({
  mode,
  children,
}: {
  mode: ThemeMode;
  children: React.ReactNode;
}) {
  const system = (useColorScheme() || 'dark') as ThemeScheme;
  const scheme = resolveThemeScheme(mode, system);

  const theme = useMemo(() => (scheme === 'dark' ? DARK_THEME : LIGHT_THEME), [scheme]);

  return React.createElement(ThemeContext.Provider, { value: theme }, children as any);
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

export const THEME = DARK_THEME;
