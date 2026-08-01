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
  COLOR_SCHEMES 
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
  const isDark = config.mode === 'dark' || (config.mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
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

function getResolvedMode(mode: ThemeMode): 'dark' | 'light' {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return mode;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      config: defaultConfig,
      theme: buildTheme(defaultConfig),
      resolvedMode: getResolvedMode(defaultConfig.mode),
      
      setConfig: (config) => set((state) => {
        const newConfig = { ...state.config, ...config };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
          resolvedMode: getResolvedMode(newConfig.mode),
        };
      }),
      
      setMode: (mode) => set((state) => {
        const newConfig = { ...state.config, mode };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
          resolvedMode: getResolvedMode(mode),
        };
      }),
      
      setColorScheme: (colorScheme) => set((state) => {
        const newConfig = { ...state.config, colorScheme };
        return {
          config: newConfig,
          theme: buildTheme(newConfig),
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
          resolvedMode: getResolvedMode(nextMode),
        };
      }),
      
      applyTheme: () => {
        const { theme } = get();
        const root = document.documentElement;
        const vars = generateCSSVariables(theme);
        
        Object.entries(vars).forEach(([key, value]) => {
          root.style.setProperty(key, value);
        });
        
        root.setAttribute('data-theme', get().resolvedMode);
        root.setAttribute('data-color-scheme', get().config.colorScheme);
        
        if (get().config.compactMode) {
          root.classList.add('compact-mode');
        } else {
          root.classList.remove('compact-mode');
        }
        
        if (get().config.reducedMotion) {
          root.classList.add('reduced-motion');
        } else {
          root.classList.remove('reduced-motion');
        }
        
        if (get().config.highContrast) {
          root.classList.add('high-contrast');
        } else {
          root.classList.remove('high-contrast');
        }
      },
      
      reset: () => set({
        config: defaultConfig,
        theme: buildTheme(defaultConfig),
        resolvedMode: getResolvedMode(defaultConfig.mode),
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

function generateCSSVariables(theme: CompleteTheme): Record<string, string> {
  const vars: Record<string, string> = {};
  
  Object.entries(theme.colors).forEach(([key, value]) => {
    vars[`--color-${kebabCase(key)}`] = value;
  });
  
  Object.entries(theme.spacing).forEach(([key, value]) => {
    vars[`--spacing-${key}`] = value;
  });
  
  Object.entries(theme.borderRadius).forEach(([key, value]) => {
    vars[`--radius-${key}`] = value;
  });
  
  Object.entries(theme.shadows).forEach(([key, value]) => {
    vars[`--shadow-${key}`] = value;
  });
  
  vars['--font-family-sans'] = theme.typography.fontFamily.sans;
  vars['--font-family-mono'] = theme.typography.fontFamily.mono;
  vars['--font-family-display'] = theme.typography.fontFamily.display;
  
  Object.entries(theme.typography.fontSize).forEach(([key, value]) => {
    vars[`--font-size-${key}`] = value;
  });
  
  Object.entries(theme.breakpoints).forEach(([key, value]) => {
    vars[`--breakpoint-${key}`] = value;
  });
  
  Object.entries(theme.zIndex).forEach(([key, value]) => {
    vars[`--z-${key}`] = String(value);
  });
  
  Object.entries(theme.transitions).forEach(([key, value]) => {
    vars[`--transition-${key}`] = value;
  });
  
  return vars;
}

function kebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

export default useThemeStore;