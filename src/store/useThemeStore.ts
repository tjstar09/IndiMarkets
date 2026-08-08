/**
 * Theme Store
 * Manages theme configuration and color schemes
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CompleteTheme, ThemeConfig, ThemeMode, ColorScheme } from '../types/theme';
import { 
  DEFAULT_DARK_COLORS, 
  DEFAULT_LIGHT_COLORS, 
  DEFAULT_SPACING, 
  DEFAULT_BORDER_RADIUS, 
  DEFAULT_SHADOWS, 
  DEFAULT_TYPOGRAPHY, 
  DEFAULT_BREAKPOINTS, 
  DEFAULT_Z_INDEX, 
  DEFAULT_TRANSITIONS,
  COLOR_SCHEMES,
  getResolvedThemeMode,
  generateCSSVariables as buildCSSVariables,
} from '../types/theme';

interface ThemeState {
  // Config
  config: ThemeConfig;
  setConfig: (config: Partial<ThemeConfig>) => void;
  
  // Computed theme
  theme: CompleteTheme;
  resolvedMode: 'dark' | 'light';
  
  // Actions
  setMode: (mode: ThemeMode) => void;
  setColorScheme: (scheme: ColorScheme) => void;
  setCustomColors: (colors: Partial<CompleteTheme['colors']>) => void;
  setCompactMode: (compact: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setHighContrast: (highContrast: boolean) => void;
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  setDensity: (density: 'comfortable' | 'compact' | 'spacious') => void;
  toggleMode: () => void;
  
  // Apply theme to document
  applyTheme: () => void;
  
  // Reset
  reset: () => void;
}

const defaultConfig: ThemeConfig = {
  mode: 'dark',
  colorScheme: 'default',
  customColors: {},
  compactMode: false,
  reducedMotion: false,
  highContrast: false,
  fontSize: 'medium',
  density: 'comfortable',
};

function buildTheme(config: ThemeConfig): CompleteTheme {
  const isDark = getResolvedThemeMode(config.mode, config.colorScheme) === 'dark';
  const baseColors = isDark ? DEFAULT_DARK_COLORS : DEFAULT_LIGHT_COLORS;
  const schemeColors = COLOR_SCHEMES[config.colorScheme] || {};
  const customColors = config.customColors || {};
  
  const colors: CompleteTheme['colors'] = {
    ...baseColors,
    ...schemeColors,
    ...customColors,
  };
  
  // Adjust for high contrast
  if (config.highContrast) {
    colors.border = isDark ? '#FFFFFF' : '#000000';
    colors.borderStrong = isDark ? '#FFFFFF' : '#000000';
    colors.textMuted = isDark ? '#CCCCCC' : '#333333';
  }
  
  return {
    colors,
    spacing: DEFAULT_SPACING,
    borderRadius: DEFAULT_BORDER_RADIUS,
    shadows: DEFAULT_SHADOWS,
    typography: DEFAULT_TYPOGRAPHY,
    breakpoints: DEFAULT_BREAKPOINTS,
    zIndex: DEFAULT_Z_INDEX,
    transitions: DEFAULT_TRANSITIONS,
  };
}

function getResolvedMode(mode: ThemeMode, colorScheme: ColorScheme): 'dark' | 'light' {
  return getResolvedThemeMode(mode, colorScheme);
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      config: defaultConfig,
      theme: buildTheme(defaultConfig),
      resolvedMode: getResolvedMode(defaultConfig.mode, defaultConfig.colorScheme),
      
      setConfig: (config) => set((state) => {
        const newConfig = { ...state.config, ...config };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
          resolvedMode: getResolvedMode(newConfig.mode, newConfig.colorScheme),
        };
      }),
      
      setMode: (mode) => set((state) => {
        const newConfig = { ...state.config, mode };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
          resolvedMode: getResolvedMode(mode, newConfig.colorScheme),
        };
      }),
      
      setColorScheme: (colorScheme) => set((state) => {
        const newConfig = { ...state.config, colorScheme };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
          resolvedMode: getResolvedMode(newConfig.mode, colorScheme),
        };
      }),
      
      setCustomColors: (customColors) => set((state) => {
        const newConfig = { ...state.config, customColors: { ...state.config.customColors, ...customColors } };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
        };
      }),
      
      setCompactMode: (compactMode) => set((state) => {
        const newConfig = { ...state.config, compactMode };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
        };
      }),
      
      setReducedMotion: (reducedMotion) => set((state) => {
        const newConfig = { ...state.config, reducedMotion };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
        };
      }),
      
      setHighContrast: (highContrast) => set((state) => {
        const newConfig = { ...state.config, highContrast };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
        };
      }),
      
      setFontSize: (fontSize) => set((state) => {
        const newConfig = { ...state.config, fontSize };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
        };
      }),
      
      setDensity: (density) => set((state) => {
        const newConfig = { ...state.config, density };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
        };
      }),
      
      toggleMode: () => set((state) => {
        const modes: ThemeMode[] = ['dark', 'light', 'system'];
        const currentIndex = modes.indexOf(state.config.mode);
        const nextMode = modes[(currentIndex + 1) % modes.length];
        const newConfig = { ...state.config, mode: nextMode };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
          resolvedMode: getResolvedMode(nextMode, newConfig.colorScheme),
        };
      }),
      
      applyTheme: () => {
        const { config } = get();
        const theme = buildTheme(config);
        const resolvedMode = getResolvedMode(config.mode, config.colorScheme);
        if (get().theme !== theme || get().resolvedMode !== resolvedMode) {
          set({ theme, resolvedMode });
        }
        const root = document.documentElement;
        const vars = buildCSSVariables(theme);

        // Enable a smooth animated theme transition unless reduced motion
        const reduced = config.reducedMotion ||
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduced) {
          root.classList.add('theme-transitioning');
          window.setTimeout(() => root.classList.remove('theme-transitioning'), 420);
        }
        
        Object.entries(vars).forEach(([key, value]) => {
          root.style.setProperty(key, value);
        });
        
        root.setAttribute('data-theme', resolvedMode);
        root.setAttribute('data-color-scheme', config.colorScheme);
        root.style.colorScheme = resolvedMode;
        
        if (config.compactMode) {
          root.classList.add('compact-mode');
        } else {
          root.classList.remove('compact-mode');
        }
        
        if (config.reducedMotion) {
          root.classList.add('reduced-motion');
        } else {
          root.classList.remove('reduced-motion');
        }
        
        if (config.highContrast) {
          root.classList.add('high-contrast');
        } else {
          root.classList.remove('high-contrast');
        }
      },
      
      reset: () => set({
        config: defaultConfig,
        theme: buildTheme(defaultConfig),
        resolvedMode: getResolvedMode(defaultConfig.mode, defaultConfig.colorScheme),
      }),
    }),
    {
      name: 'indimarkets-theme',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        config: state.config,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.applyTheme();
        }
      },
    }
  )
);

export default useThemeStore;