/**
 * ThemeProvider - Theme Context Wrapper
 * Applies theme CSS variables to document root
 */

import { useEffect } from 'react';
import { useThemeStore } from '@/store/useThemeStore';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { applyTheme, config } = useThemeStore();

  useEffect(() => {
    applyTheme();
  }, [applyTheme, config.mode, config.colorScheme, config.compactMode, config.reducedMotion, config.highContrast, config.fontSize, config.density]);

  return <>{children}</>;
}