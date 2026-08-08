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

  // Re-apply when the OS theme changes while in "system" mode
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const store = useThemeStore.getState();
      if (store.config.mode === 'system') {
        store.applyTheme();
      }
    };
    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
  }, []);

  return <>{children}</>;
}