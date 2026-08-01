/**
 * App Store
 * Global application state management
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ThemeMode } from '../types/theme';

interface AppState {
  // Theme
  theme: ThemeMode;
  resolvedTheme: 'dark' | 'light';
  setTheme: (theme: ThemeMode) => void;
  setResolvedTheme: (theme: 'dark' | 'light') => void;
  
  // Sidebar
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  
  // Layout
  compactMode: boolean;
  setCompactMode: (compact: boolean) => void;
  
  // Loading states
  globalLoading: boolean;
  setGlobalLoading: (loading: boolean) => void;
  
  // Online status
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  
  // Command palette
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  
  // Keyboard shortcuts help
  shortcutsHelpOpen: boolean;
  setShortcutsHelpOpen: (open: boolean) => void;
  
  // Active page/route
  currentPage: string;
  setCurrentPage: (page: string) => void;
  
  // Notifications
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
  
  // Sound
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  
  // Error boundary
  lastError: Error | null;
  setLastError: (error: Error | null) => void;
  
  // Reset
  reset: () => void;
}

const initialState = {
  theme: 'dark' as ThemeMode,
  resolvedTheme: 'dark' as 'dark' | 'light',
  sidebarOpen: true,
  sidebarCollapsed: false,
  compactMode: false,
  globalLoading: false,
  isOnline: true,
  commandPaletteOpen: false,
  shortcutsHelpOpen: false,
  currentPage: 'dashboard',
  notificationsEnabled: true,
  soundEnabled: true,
  lastError: null,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,
      
      setTheme: (theme) => set({ theme }),
      setResolvedTheme: (resolvedTheme) => set({ resolvedTheme }),
      
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      
      setCompactMode: (compactMode) => set({ compactMode }),
      
      setGlobalLoading: (globalLoading) => set({ globalLoading }),
      
      setIsOnline: (isOnline) => set({ isOnline }),
      
      setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
      
      setShortcutsHelpOpen: (shortcutsHelpOpen) => set({ shortcutsHelpOpen }),
      
      setCurrentPage: (currentPage) => set({ currentPage }),
      
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      
      setLastError: (lastError) => set({ lastError }),
      
      reset: () => set(initialState),
    }),
    {
      name: 'indimarkets-app',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        compactMode: state.compactMode,
        notificationsEnabled: state.notificationsEnabled,
        soundEnabled: state.soundEnabled,
      }),
    }
  )
);

// Helper to get resolved theme
export const getResolvedTheme = (): 'dark' | 'light' => {
  const { theme, resolvedTheme } = useAppStore.getState();
  if (theme === 'system') return resolvedTheme;
  return theme;
};