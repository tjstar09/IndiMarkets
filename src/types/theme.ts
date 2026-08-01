/**
 * Theme Type Definitions
 * Types for theming, color schemes, and appearance customization
 */

// ============================================
// THEME TYPES
// ============================================

export type ThemeMode = 'dark' | 'light' | 'system';
export type ColorScheme = 'default' | 'green' | 'blue' | 'purple' | 'orange' | 'teal' | 'custom';

export interface ThemeColors {
  // Base colors
  background: string;
  surface: string;
  surfaceHover: string;
  surfaceActive: string;
  border: string;
  borderStrong: string;
  
  // Text colors
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  textDisabled: string;
  
  // Brand colors
  primary: string;
  primaryHover: string;
  primaryActive: string;
  primaryLight: string;
  primaryDark: string;
  
  // Semantic colors
  success: string;
  successHover: string;
  successLight: string;
  warning: string;
  warningHover: string;
  warningLight: string;
  danger: string;
  dangerHover: string;
  dangerLight: string;
  info: string;
  infoHover: string;
  infoLight: string;
  
  // Chart colors
  chartUp: string;
  chartDown: string;
  chartUnchanged: string;
  chartGrid: string;
  chartCrosshair: string;
  chartVolumeUp: string;
  chartVolumeDown: string;
  
  // Overlay colors
  overlay: string;
  modalBackdrop: string;
  tooltip: string;
  tooltipText: string;
}

export interface ThemeSpacing {
  xs: string;      // 4px
  sm: string;      // 8px
  md: string;      // 16px
  lg: string;      // 24px
  xl: string;      // 32px
  xxl: string;     // 48px
}

export interface ThemeBorderRadius {
  sm: string;      // 4px
  md: string;      // 8px
  lg: string;      // 12px
  xl: string;      // 16px
  full: string;    // 9999px
}

export interface ThemeShadows {
  sm: string;
  md: string;
  lg: string;
  xl: string;
  inner: string;
}

export interface ThemeTypography {
  fontFamily: {
    sans: string;
    mono: string;
    display: string;
  };
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
  };
  fontWeight: {
    normal: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  lineHeight: {
    tight: number;
    normal: number;
    relaxed: number;
  };
}

export interface ThemeBreakpoints {
  sm: string;      // 640px
  md: string;      // 768px
  lg: string;      // 1024px
  xl: string;      // 1280px
  '2xl': string;   // 1536px
}

export interface ThemeZIndex {
  hide: number;
  auto: string;
  base: number;
  dropdown: number;
  sticky: number;
  fixed: number;
  modalBackdrop: number;
  modal: number;
  popover: number;
  tooltip: number;
  toast: number;
}

export interface ThemeTransition {
  fast: string;
  normal: string;
  slow: string;
}

export interface ThemeConfig {
  mode: ThemeMode;
  colorScheme: ColorScheme;
  customColors?: Partial<ThemeColors>;
  compactMode: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  fontSize: 'small' | 'medium' | 'large';
  density: 'comfortable' | 'compact' | 'spacious';
}

export interface CompleteTheme {
  colors: ThemeColors;
  spacing: ThemeSpacing;
  borderRadius: ThemeBorderRadius;
  shadows: ThemeShadows;
  typography: ThemeTypography;
  breakpoints: ThemeBreakpoints;
  zIndex: ThemeZIndex;
  transitions: ThemeTransition;
}

// ============================================
// DEFAULT THEMES
// ============================================

export const DEFAULT_DARK_COLORS: ThemeColors = {
  background: '#0B0E11',
  surface: '#15191E',
  surfaceHover: '#1E252D',
  surfaceActive: '#2A2E36',
  border: '#2A2E36',
  borderStrong: '#3D4450',
  textPrimary: '#D1D4DC',
  textSecondary: '#A3A7B0',
  textMuted: '#8B919A',
  textInverse: '#0B0E11',
  textDisabled: '#5C616A',
  primary: '#007AFF',
  primaryHover: '#0066CC',
  primaryActive: '#0052A3',
  primaryLight: 'rgba(0, 122, 255, 0.15)',
  primaryDark: '#0047B3',
  success: '#00C853',
  successHover: '#00B24A',
  successLight: 'rgba(0, 200, 83, 0.15)',
  warning: '#FFC107',
  warningHover: '#E6AC00',
  warningLight: 'rgba(255, 193, 7, 0.15)',
  danger: '#FF3D00',
  dangerHover: '#E03500',
  dangerLight: 'rgba(255, 61, 0, 0.15)',
  info: '#2196F3',
  infoHover: '#1E88E5',
  infoLight: 'rgba(33, 150, 243, 0.15)',
  chartUp: '#00C853',
  chartDown: '#FF3D00',
  chartUnchanged: '#8B919A',
  chartGrid: 'rgba(139, 145, 154, 0.1)',
  chartCrosshair: 'rgba(139, 145, 154, 0.5)',
  chartVolumeUp: 'rgba(0, 200, 83, 0.5)',
  chartVolumeDown: 'rgba(255, 61, 0, 0.5)',
  overlay: 'rgba(11, 14, 17, 0.8)',
  modalBackdrop: 'rgba(0, 0, 0, 0.5)',
  tooltip: '#1E252D',
  tooltipText: '#D1D4DC',
};

export const DEFAULT_LIGHT_COLORS: ThemeColors = {
  background: '#FFFFFF',
  surface: '#F8F9FA',
  surfaceHover: '#EEF1F4',
  surfaceActive: '#E0E3E8',
  border: '#E0E3E8',
  borderStrong: '#D0D5DD',
  textPrimary: '#1A1A2E',
  textSecondary: '#475467',
  textMuted: '#6B7280',
  textInverse: '#FFFFFF',
  textDisabled: '#98A2B3',
  primary: '#007AFF',
  primaryHover: '#0066CC',
  primaryActive: '#0052A3',
  primaryLight: 'rgba(0, 122, 255, 0.1)',
  primaryDark: '#0047B3',
  success: '#00C853',
  successHover: '#00B24A',
  successLight: 'rgba(0, 200, 83, 0.1)',
  warning: '#FFC107',
  warningHover: '#E6AC00',
  warningLight: 'rgba(255, 193, 7, 0.1)',
  danger: '#FF3D00',
  dangerHover: '#E03500',
  dangerLight: 'rgba(255, 61, 0, 0.1)',
  info: '#2196F3',
  infoHover: '#1E88E5',
  infoLight: 'rgba(33, 150, 243, 0.1)',
  chartUp: '#00C853',
  chartDown: '#FF3D00',
  chartUnchanged: '#6B7280',
  chartGrid: 'rgba(107, 114, 128, 0.1)',
  chartCrosshair: 'rgba(107, 114, 128, 0.5)',
  chartVolumeUp: 'rgba(0, 200, 83, 0.4)',
  chartVolumeDown: 'rgba(255, 61, 0, 0.4)',
  overlay: 'rgba(255, 255, 255, 0.8)',
  modalBackdrop: 'rgba(0, 0, 0, 0.3)',
  tooltip: '#374151',
  tooltipText: '#FFFFFF',
};

export const DEFAULT_SPACING: ThemeSpacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
};

export const DEFAULT_BORDER_RADIUS: ThemeBorderRadius = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  full: '9999px',
};

export const DEFAULT_SHADOWS: ThemeShadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
};

export const DEFAULT_TYPOGRAPHY: ThemeTypography = {
  fontFamily: {
    sans: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", "Monaco", "Consolas", monospace',
    display: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem', // 36px
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const DEFAULT_BREAKPOINTS: ThemeBreakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

export const DEFAULT_Z_INDEX: ThemeZIndex = {
  hide: -1,
  auto: 'auto',
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  fixed: 1200,
  modalBackdrop: 1300,
  modal: 1400,
  popover: 1500,
  tooltip: 1600,
  toast: 1700,
};

export const DEFAULT_TRANSITIONS: ThemeTransition = {
  fast: '150ms ease',
  normal: '200ms ease',
  slow: '300ms ease',
};

// ============================================
// COLOR SCHEMES
// ============================================

export const COLOR_SCHEMES: Record<ColorScheme, Partial<ThemeColors>> = {
  default: {},
  green: {
    primary: '#00C853',
    primaryHover: '#00B24A',
    primaryActive: '#009E42',
    primaryLight: 'rgba(0, 200, 83, 0.15)',
    primaryDark: '#008E3A',
  },
  blue: {
    primary: '#007AFF',
    primaryHover: '#0066CC',
    primaryActive: '#0052A3',
    primaryLight: 'rgba(0, 122, 255, 0.15)',
    primaryDark: '#0047B3',
  },
  purple: {
    primary: '#8B5CF6',
    primaryHover: '#7C3AED',
    primaryActive: '#6D28D9',
    primaryLight: 'rgba(139, 92, 246, 0.15)',
    primaryDark: '#5B21B6',
  },
  orange: {
    primary: '#F97316',
    primaryHover: '#EA580C',
    primaryActive: '#C2410C',
    primaryLight: 'rgba(249, 115, 22, 0.15)',
    primaryDark: '#9A3412',
  },
  teal: {
    primary: '#14B8A6',
    primaryHover: '#0D9488',
    primaryActive: '#0F766E',
    primaryLight: 'rgba(20, 184, 166, 0.15)',
    primaryDark: '#115E59',
  },
  custom: {},
};

// ============================================
// THEME UTILITIES
// ============================================

export interface ThemeContextValue {
  theme: CompleteTheme;
  config: ThemeConfig;
  setMode: (mode: ThemeMode) => void;
  setColorScheme: (scheme: ColorScheme) => void;
  setCustomColors: (colors: Partial<ThemeColors>) => void;
  setCompactMode: (compact: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setHighContrast: (highContrast: boolean) => void;
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  setDensity: (density: 'comfortable' | 'compact' | 'spacious') => void;
  toggleMode: () => void;
  resolvedMode: 'dark' | 'light';
}

export interface CSSVariableMap {
  [key: string]: string;
}

export function generateCSSVariables(theme: CompleteTheme): CSSVariableMap {
  const vars: CSSVariableMap = {};
  
  // Colors
  Object.entries(theme.colors).forEach(([key, value]) => {
    vars[`--color-${kebabCase(key)}`] = value;
  });
  
  // Spacing
  Object.entries(theme.spacing).forEach(([key, value]) => {
    vars[`--spacing-${key}`] = value;
  });
  
  // Border Radius
  Object.entries(theme.borderRadius).forEach(([key, value]) => {
    vars[`--radius-${key}`] = value;
  });
  
  // Shadows
  Object.entries(theme.shadows).forEach(([key, value]) => {
    vars[`--shadow-${key}`] = value;
  });
  
  // Typography
  vars['--font-family-sans'] = theme.typography.fontFamily.sans;
  vars['--font-family-mono'] = theme.typography.fontFamily.mono;
  vars['--font-family-display'] = theme.typography.fontFamily.display;
  
  Object.entries(theme.typography.fontSize).forEach(([key, value]) => {
    vars[`--font-size-${key}`] = value;
  });
  
  // Breakpoints
  Object.entries(theme.breakpoints).forEach(([key, value]) => {
    vars[`--breakpoint-${key}`] = value;
  });
  
  // Z-Index
  Object.entries(theme.zIndex).forEach(([key, value]) => {
    vars[`--z-${key}`] = String(value);
  });
  
  // Transitions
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

export function applyThemeToDocument(theme: CompleteTheme): void {
  const root = document.documentElement;
  const vars = generateCSSVariables(theme);
  
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
  
  // Set data attribute for CSS selectors
  root.setAttribute('data-theme', theme.colors.background === DEFAULT_DARK_COLORS.background ? 'dark' : 'light');
}

export default {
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
};