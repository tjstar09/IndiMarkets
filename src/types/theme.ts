/**
 * Theme Type Definitions
 * Types for theming, color schemes, and appearance customization
 */

// ============================================
// THEME TYPES
// ============================================

export type ThemeMode = 'dark' | 'light' | 'system';
export type ColorScheme =
  | 'default'
  | 'green'
  | 'blue'
  | 'purple'
  | 'orange'
  | 'teal'
  | 'custom'
  | 'minimal'
  | 'ocean'
  | 'galaxy';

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
  background: '#09090B',
  surface: '#18181B',
  surfaceHover: '#27272A',
  surfaceActive: '#3F3F46',
  border: '#27272A',
  borderStrong: '#3F3F46',
  textPrimary: '#FAFAFA',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  textInverse: '#FFFFFF',
  textDisabled: '#52525B',
  primary: '#6366F1',
  primaryHover: '#818CF8',
  primaryActive: '#4F46E5',
  primaryLight: 'rgba(99, 102, 241, 0.15)',
  primaryDark: '#4338CA',
  success: '#10B981',
  successHover: '#059669',
  successLight: 'rgba(16, 185, 129, 0.15)',
  warning: '#F59E0B',
  warningHover: '#D97706',
  warningLight: 'rgba(245, 158, 11, 0.15)',
  danger: '#EF4444',
  dangerHover: '#DC2626',
  dangerLight: 'rgba(239, 68, 68, 0.15)',
  info: '#06B6D4',
  infoHover: '#0891B2',
  infoLight: 'rgba(6, 182, 212, 0.15)',
  chartUp: '#10B981',
  chartDown: '#EF4444',
  chartUnchanged: '#A1A1AA',
  chartGrid: 'rgba(161, 161, 170, 0.08)',
  chartCrosshair: 'rgba(161, 161, 170, 0.4)',
  chartVolumeUp: 'rgba(16, 185, 129, 0.4)',
  chartVolumeDown: 'rgba(239, 68, 68, 0.4)',
  overlay: 'rgba(9, 9, 11, 0.85)',
  modalBackdrop: 'rgba(0, 0, 0, 0.55)',
  tooltip: '#27272A',
  tooltipText: '#FAFAFA',
};

export const DEFAULT_LIGHT_COLORS: ThemeColors = {
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceHover: '#F4F4F5',
  surfaceActive: '#E8E8EA',
  border: '#E8E8EA',
  borderStrong: '#D4D4D8',
  textPrimary: '#18181B',
  textSecondary: '#52525B',
  textMuted: '#71717A',
  textInverse: '#FFFFFF',
  textDisabled: '#A1A1AA',
  primary: '#6366F1',
  primaryHover: '#4F46E5',
  primaryActive: '#4338CA',
  primaryLight: 'rgba(99, 102, 241, 0.1)',
  primaryDark: '#3730A3',
  success: '#059669',
  successHover: '#047857',
  successLight: 'rgba(16, 185, 129, 0.1)',
  warning: '#D97706',
  warningHover: '#B45309',
  warningLight: 'rgba(245, 158, 11, 0.1)',
  danger: '#DC2626',
  dangerHover: '#B91C1C',
  dangerLight: 'rgba(239, 68, 68, 0.1)',
  info: '#0891B2',
  infoHover: '#0E7490',
  infoLight: 'rgba(6, 182, 212, 0.1)',
  chartUp: '#059669',
  chartDown: '#DC2626',
  chartUnchanged: '#71717A',
  chartGrid: 'rgba(0, 0, 0, 0.04)',
  chartCrosshair: 'rgba(0, 0, 0, 0.25)',
  chartVolumeUp: 'rgba(16, 185, 129, 0.35)',
  chartVolumeDown: 'rgba(239, 68, 68, 0.35)',
  overlay: 'rgba(250, 250, 250, 0.9)',
  modalBackdrop: 'rgba(0, 0, 0, 0.3)',
  tooltip: '#27272A',
  tooltipText: '#FAFAFA',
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
  sm: '6px',
  md: '10px',
  lg: '14px',
  xl: '20px',
  full: '9999px',
};

export const DEFAULT_SHADOWS: ThemeShadows = {
  sm: '0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px 0 rgba(0, 0, 0, 0.04)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.04)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.12), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
};

export const DEFAULT_TYPOGRAPHY: ThemeTypography = {
  fontFamily: {
    sans: '"DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", "Monaco", "Consolas", monospace',
    display: '"DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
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
  fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
  normal: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
  slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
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
  // ---------------------------------------------------------------
  // Theme-factory inspired presets. Unlike the accent schemes above,
  // these override the whole color identity (backgrounds, surfaces,
  // text, borders and charts) for a distinct, modern look.
  // ---------------------------------------------------------------
  minimal: {
    // "Modern Minimalist" - clean, contemporary grayscale
    background: '#FFFFFF',
    surface: '#F8F9FA',
    surfaceHover: '#EFF1F4',
    surfaceActive: '#E2E6EB',
    border: '#E3E6EB',
    borderStrong: '#CED3DA',
    textPrimary: '#1F2428',
    textSecondary: '#4A5158',
    textMuted: '#7A828B',
    textInverse: '#FFFFFF',
    textDisabled: '#A6ADB4',
    primary: '#36454F',
    primaryHover: '#2A363E',
    primaryActive: '#1F292F',
    primaryLight: 'rgba(54, 69, 79, 0.12)',
    primaryDark: '#161D22',
    success: '#22A06B',
    successHover: '#1B8A5C',
    successLight: 'rgba(34, 160, 107, 0.12)',
    danger: '#D03E2F',
    dangerHover: '#B83528',
    dangerLight: 'rgba(208, 62, 47, 0.12)',
    chartUp: '#22A06B',
    chartDown: '#D03E2F',
    chartUnchanged: '#7A828B',
    chartGrid: 'rgba(28, 36, 40, 0.08)',
    chartCrosshair: 'rgba(28, 36, 40, 0.4)',
    chartVolumeUp: 'rgba(34, 160, 107, 0.4)',
    chartVolumeDown: 'rgba(208, 62, 47, 0.4)',
    overlay: 'rgba(255, 255, 255, 0.9)',
    modalBackdrop: 'rgba(28, 36, 40, 0.4)',
    tooltip: '#1C2428',
    tooltipText: '#FFFFFF',
  },
  ocean: {
    // "Ocean Depths" - professional, calming deep navy + teal/seafoam
    background: '#10202C',
    surface: '#162838',
    surfaceHover: '#1E3447',
    surfaceActive: '#28455C',
    border: '#2C4A63',
    borderStrong: '#3D627F',
    textPrimary: '#E8F1F6',
    textSecondary: '#B9CBD8',
    textMuted: '#8AA3B4',
    textInverse: '#0B1720',
    textDisabled: '#5F7A8C',
    primary: '#2D8B8B',
    primaryHover: '#26797A',
    primaryActive: '#1F6668',
    primaryLight: 'rgba(168, 218, 220, 0.15)',
    primaryDark: '#163F44',
    success: '#4AD06B',
    successHover: '#3CB35A',
    successLight: 'rgba(74, 208, 107, 0.14)',
    danger: '#FF6B5B',
    dangerHover: '#E5533F',
    dangerLight: 'rgba(255, 107, 91, 0.14)',
    chartUp: '#4AD06B',
    chartDown: '#FF6B5B',
    chartUnchanged: '#8AA3B4',
    chartGrid: 'rgba(232, 241, 246, 0.1)',
    chartCrosshair: 'rgba(232, 241, 246, 0.45)',
    chartVolumeUp: 'rgba(74, 208, 107, 0.45)',
    chartVolumeDown: 'rgba(255, 107, 91, 0.45)',
    overlay: 'rgba(16, 32, 44, 0.9)',
    modalBackdrop: 'rgba(5, 15, 22, 0.6)',
    tooltip: '#1E3447',
    tooltipText: '#E8F1F6',
  },
  galaxy: {
    // "Midnight Galaxy" - dramatic, cosmic deep indigo + lavender
    background: '#171232',
    surface: '#211B44',
    surfaceHover: '#2C2454',
    surfaceActive: '#3A2F6E',
    border: '#44398A',
    borderStrong: '#5A4DAB',
    textPrimary: '#EFEBFB',
    textSecondary: '#C6BEE2',
    textMuted: '#9C93BB',
    textInverse: '#0C0820',
    textDisabled: '#6E648C',
    primary: '#8B5CF6',
    primaryHover: '#7C3AED',
    primaryActive: '#6D28D9',
    primaryLight: 'rgba(164, 144, 194, 0.18)',
    primaryDark: '#3B1E8F',
    success: '#22C55E',
    successHover: '#16A34A',
    successLight: 'rgba(34, 197, 94, 0.14)',
    danger: '#F472B6',
    dangerHover: '#EC4899',
    dangerLight: 'rgba(244, 114, 182, 0.16)',
    chartUp: '#22C55E',
    chartDown: '#F472B6',
    chartUnchanged: '#9C93BB',
    chartGrid: 'rgba(239, 235, 251, 0.1)',
    chartCrosshair: 'rgba(239, 235, 251, 0.45)',
    chartVolumeUp: 'rgba(34, 197, 94, 0.45)',
    chartVolumeDown: 'rgba(244, 114, 182, 0.45)',
    overlay: 'rgba(23, 26, 50, 0.92)',
    modalBackdrop: 'rgba(5, 4, 15, 0.65)',
    tooltip: '#2C2454',
    tooltipText: '#EFEBFB',
  },
};

export const SCHEME_TONE: Record<ColorScheme, 'dark' | 'light'> = {
  default: 'dark',
  green: 'dark',
  blue: 'dark',
  purple: 'dark',
  orange: 'dark',
  teal: 'dark',
  custom: 'dark',
  minimal: 'light',
  ocean: 'dark',
  galaxy: 'dark',
};

/** Metadata for the modern theme presets shown in Settings. */
export interface ThemePresetInfo {
  label: string;
  description: string;
  swatches: string[];
}

export const THEME_PRESETS: Partial<Record<ColorScheme, ThemePresetInfo>> = {
  minimal: {
    label: 'Modern Minimalist',
    description: 'Clean, contemporary grayscale inspired by Modern Minimalist',
    swatches: ['#FFFFFF', '#F8F9FA', '#36454F', '#1F2428'],
  },
  ocean: {
    label: 'Ocean Depths',
    description: 'Calming deep navy with teal accents inspired by Ocean Depths',
    swatches: ['#10202C', '#2D8B8B', '#A8DADC', '#E8F1F6'],
  },
  galaxy: {
    label: 'Midnight Galaxy',
    description: 'Dramatic cosmic indigo inspired by Midnight Galaxy',
    swatches: ['#171232', '#8B5CF6', '#A490C2', '#EFEBFB'],
  },
};

export function getResolvedThemeMode(mode: ThemeMode, scheme: ColorScheme): 'dark' | 'light' {
  if (scheme === 'minimal' || scheme === 'ocean' || scheme === 'galaxy') {
    return SCHEME_TONE[scheme];
  }
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return mode;
}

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

/**
 * Aliases that wire the typed theme palette (CompleteTheme.colors) into the
 * shadcn / Tailwind-v4 token names actually consumed by UI components
 * (bg-background, text-foreground, bg-popover, border-input, ring-ring, ...)
 * and by the legacy stylesheets (themes.css, chartOverrides.css).
 */
export function buildThemeColorAliases(colors: ThemeColors): CSSVariableMap {
  const vars: CSSVariableMap = {};

  // shadcn / Tailwind v4 tokens (generated utilities in index.css @theme)
  vars['--background'] = colors.background;
  vars['--foreground'] = colors.textPrimary;
  vars['--popover'] = colors.surface;
  vars['--popover-foreground'] = colors.textPrimary;
  vars['--card'] = colors.surface;
  vars['--card-foreground'] = colors.textPrimary;
  vars['--muted'] = colors.surfaceHover;
  vars['--muted-foreground'] = colors.textMuted;
  vars['--secondary'] = colors.surfaceActive;
  vars['--secondary-foreground'] = colors.textSecondary;
  vars['--destructive'] = colors.danger;
  vars['--destructive-foreground'] = colors.textInverse;
  vars['--input'] = colors.borderStrong;
  vars['--ring'] = colors.primary;
  vars['--accent'] = colors.primary;
  vars['--accent-foreground'] = colors.textInverse;

  // shadcn-compatible --color-* tokens (bg-background, text-foreground, ...)
  vars['--color-bg'] = colors.background;
  vars['--color-background'] = colors.background;
  vars['--color-foreground'] = colors.textPrimary;
  vars['--color-card'] = colors.surface;
  vars['--color-card-foreground'] = colors.textPrimary;
  vars['--color-popover'] = colors.surface;
  vars['--color-popover-foreground'] = colors.textPrimary;
  vars['--color-primary'] = colors.primary;
  vars['--color-primary-hover'] = colors.primaryHover;
  vars['--color-primary-active'] = colors.primaryActive;
  vars['--color-primary-light'] = colors.primaryLight;
  vars['--color-primary-dark'] = colors.primaryDark;
  vars['--color-primary-foreground'] = colors.textInverse;
  vars['--color-muted'] = colors.surfaceHover;
  vars['--color-muted-foreground'] = colors.textMuted;
  vars['--color-secondary'] = colors.surfaceActive;
  vars['--color-secondary-foreground'] = colors.textSecondary;
  vars['--color-danger'] = colors.danger;
  vars['--color-danger-hover'] = colors.dangerHover;
  vars['--color-danger-light'] = colors.dangerLight;
  vars['--color-destructive'] = colors.danger;
  vars['--color-destructive-foreground'] = colors.textInverse;
  vars['--color-input'] = colors.borderStrong;
  vars['--color-ring'] = colors.primary;
  vars['--color-accent'] = colors.primary;
  vars['--color-accent-hover'] = colors.primaryHover;
  vars['--color-accent-light'] = colors.primaryLight;
  vars['--color-accent-foreground'] = colors.textInverse;

  // Legacy themes.css / custom stylesheet tokens
  vars['--color-bg'] = colors.background;
  vars['--color-text'] = colors.textPrimary;
  vars['--color-text-warning'] = colors.warning;
  vars['--color-bg-primary'] = colors.background;
  vars['--color-bg-secondary'] = colors.surface;
  vars['--color-bg-tertiary'] = colors.surfaceHover;
  vars['--color-bg-hover'] = colors.surfaceHover;
  vars['--color-bg-active'] = colors.surfaceActive;
  vars['--color-bg-overlay'] = colors.overlay;
  vars['--color-bg-modal'] = colors.surface;
  vars['--color-border-primary'] = colors.border;
  vars['--color-border-secondary'] = colors.borderStrong;
  vars['--color-border-focus'] = colors.primary;
  vars['--color-text-link'] = colors.primary;
  vars['--color-positive'] = colors.success;
  vars['--color-negative'] = colors.danger;
  vars['--color-warning'] = colors.warning;
  vars['--color-warning-light'] = colors.warningLight;
  vars['--color-error'] = colors.danger;
  vars['--color-error-light'] = colors.dangerLight;
  vars['--color-success'] = colors.success;
  vars['--color-success-light'] = colors.successLight;
  vars['--color-info'] = colors.info;
  vars['--color-info-light'] = colors.infoLight;
  vars['--color-market-up'] = colors.chartUp;
  vars['--color-market-down'] = colors.chartDown;
  vars['--color-market-unchanged'] = colors.chartUnchanged;
  vars['--color-volume-up'] = colors.chartVolumeUp;
  vars['--color-volume-down'] = colors.chartVolumeDown;
  vars['--color-chart-grid'] = colors.chartGrid;
  vars['--color-chart-crosshair'] = colors.chartCrosshair;
  vars['--color-chart-crosshair-bg'] = colors.surface;
  vars['--color-chart-crosshair-text'] = colors.textPrimary;
  vars['--color-chart-text'] = colors.textSecondary;

  // Lightweight-charts compatibility tokens
  vars['--chart-bg'] = colors.background;
  vars['--chart-grid'] = colors.chartGrid;
  vars['--chart-crosshair'] = colors.chartCrosshair;
  vars['--chart-crosshair-bg'] = colors.surface;
  vars['--chart-crosshair-text'] = colors.textPrimary;
  vars['--chart-watermark'] = colors.chartGrid;
  vars['--chart-price-line'] = colors.primary;

  return vars;
}

export function generateCSSVariables(theme: CompleteTheme): CSSVariableMap {
  const vars: CSSVariableMap = {};
  
  // Colors
  Object.entries(theme.colors).forEach(([key, value]) => {
    vars[`--color-${kebabCase(key)}`] = value;
  });
  
  // Aliases (shadcn tokens + legacy stylesheets)
  Object.assign(vars, buildThemeColorAliases(theme.colors));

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