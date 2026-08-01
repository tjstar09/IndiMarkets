/**
 * Watchlist Store
 * Manages watchlists, favorites, and related functionality
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Watchlist, WatchlistItem, FavoriteStock, WatchlistSettings } from '../types/watchlist';
import type { WatchlistColumn } from '../config/constants';
import { DEFAULT_WATCHLISTS, DEFAULT_WATCHLIST_SETTINGS, DEFAULT_WATCHLIST_TEMPLATES } from '../types/watchlist';

interface WatchlistState {
  // Watchlists
  watchlists: Watchlist[];
  activeWatchlistId: string | null;
  groups: { id: string; name: string; watchlistIds: string[]; collapsed: boolean }[];
  
  // Favorites
  favorites: FavoriteStock[];
  
  // Settings
  settings: WatchlistSettings;
  
  // UI State
  sidebarOpen: boolean;
  compactMode: boolean;
  showFavorites: boolean;
  
  // Actions - Watchlist CRUD
  createWatchlist: (name: string, description?: string) => string;
  updateWatchlist: (id: string, updates: Partial<Watchlist>) => void;
  deleteWatchlist: (id: string) => void;
  duplicateWatchlist: (id: string) => string;
  setActiveWatchlist: (id: string | null) => void;
  reorderWatchlists: (ids: string[]) => void;
  
  // Actions - Watchlist Items
  addToWatchlist: (watchlistId: string, item: Omit<WatchlistItem, 'id' | 'addedAt' | 'position'>) => void;
  removeFromWatchlist: (watchlistId: string, itemId: string) => void;
  updateWatchlistItem: (watchlistId: string, itemId: string, updates: Partial<WatchlistItem>) => void;
  reorderWatchlistItems: (watchlistId: string, itemIds: string[]) => void;
  moveItemBetweenWatchlists: (fromWatchlistId: string, toWatchlistId: string, itemId: string, position?: number) => void;
  
  // Actions - Columns
  setVisibleColumns: (watchlistId: string, columns: string[]) => void;
  setColumnOrder: (watchlistId: string, columns: string[]) => void;
  
  // Actions - Sorting
  setSort: (watchlistId: string, sortBy: string, order: 'asc' | 'desc') => void;
  
  // Actions - Favorites
  addToFavorites: (stock: Omit<FavoriteStock, 'id' | 'addedAt'>) => void;
  removeFromFavorites: (id: string) => void;
  updateFavorite: (id: string, updates: Partial<FavoriteStock>) => void;
  reorderFavorites: (ids: string[]) => void;
  toggleFavorite: (symbol: string, exchange: string, name: string) => void;
  
  // Actions - Settings
  updateSettings: (settings: Partial<WatchlistSettings>) => void;
  
  // Actions - UI
  setSidebarOpen: (open: boolean) => void;
  setCompactMode: (compact: boolean) => void;
  setShowFavorites: (show: boolean) => void;
  
  // Actions - Groups
  createGroup: (name: string) => string;
  updateGroup: (id: string, updates: Partial<{ name: string; watchlistIds: string[]; collapsed: boolean }>) => void;
  deleteGroup: (id: string) => void;
  
  // Import/Export
  exportWatchlists: () => string;
  importWatchlists: (data: string, options?: { skipDuplicates: boolean; mergeWithExisting: boolean }) => { success: number; errors: string[] };
  
  // Templates
  createFromTemplate: (templateId: string, name?: string) => string;
  
  // Real-time updates
  updateQuote: (symbol: string, exchange: string, quote: Partial<WatchlistItem>) => void;
  
  // Reset
  reset: () => void;
}

const initialState = {
  watchlists: [] as Watchlist[],
  activeWatchlistId: null as string | null,
  groups: [] as { id: string; name: string; watchlistIds: string[]; collapsed: boolean }[],
  favorites: [] as FavoriteStock[],
  settings: DEFAULT_WATCHLIST_SETTINGS,
  sidebarOpen: true,
  compactMode: false,
  showFavorites: true,
};

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // Watchlist CRUD
      createWatchlist: (name, description) => {
        const id = uuidv4();
        const newWatchlist: Watchlist = {
          id,
          name,
          description,
          items: [],
          isDefault: false,
          isPublic: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          columnOrder: DEFAULT_WATCHLIST_SETTINGS.defaultColumns,
          visibleColumns: DEFAULT_WATCHLIST_SETTINGS.defaultColumns,
          sortBy: 'change_pct',
          sortOrder: 'desc',
          tags: [],
          color: '#007AFF',
          icon: 'list',
        };
        
        set((state) => ({
          watchlists: [...state.watchlists, newWatchlist],
          activeWatchlistId: state.activeWatchlistId || id,
        }));
        
        return id;
      },
      
      updateWatchlist: (id, updates) => set((state) => ({
        watchlists: state.watchlists.map((wl) =>
          wl.id === id ? { ...wl, ...updates, updatedAt: Date.now() } : wl
        ),
      })),
      
      deleteWatchlist: (id) => set((state) => {
        const newWatchlists = state.watchlists.filter((wl) => wl.id !== id);
        return {
          watchlists: newWatchlists,
          activeWatchlistId: state.activeWatchlistId === id ? (newWatchlists[0]?.id || null) : state.activeWatchlistId,
          groups: state.groups.map((g) => ({
            ...g,
            watchlistIds: g.watchlistIds.filter((wid) => wid !== id),
          })),
        };
      }),
      
      duplicateWatchlist: (id) => {
        const watchlist = get().watchlists.find((wl) => wl.id === id);
        if (!watchlist) return '';
        
        const newId = uuidv4();
        const duplicated: Watchlist = {
          ...watchlist,
          id: newId,
          name: `${watchlist.name} (Copy)`,
          items: watchlist.items.map((item) => ({ ...item, id: uuidv4() })),
          isDefault: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        set((state) => ({
          watchlists: [...state.watchlists, duplicated],
        }));
        
        return newId;
      },
      
      setActiveWatchlist: (id) => set({ activeWatchlistId: id }),
      
      reorderWatchlists: (ids) => set((state) => {
        const watchlistMap = new Map(state.watchlists.map((wl) => [wl.id, wl]));
        const reordered = ids.map((id) => watchlistMap.get(id)!).filter(Boolean);
        const remaining = state.watchlists.filter((wl) => !ids.includes(wl.id));
        return { watchlists: [...reordered, ...remaining] };
      }),
      
      // Watchlist Items
      addToWatchlist: (watchlistId, item) => set((state) => {
        const watchlist = state.watchlists.find((wl) => wl.id === watchlistId);
        if (!watchlist) return state;
        
        // Check if already exists
        const exists = watchlist.items.some(
          (i) => i.symbol === item.symbol && i.exchange === item.exchange
        );
        if (exists) return state;
        
        const newItem: WatchlistItem = {
          ...item,
          id: uuidv4(),
          addedAt: Date.now(),
          position: watchlist.items.length,
        };
        
        return {
          watchlists: state.watchlists.map((wl) =>
            wl.id === watchlistId
              ? { ...wl, items: [...wl.items, newItem], updatedAt: Date.now() }
              : wl
          ),
        };
      }),
      
      removeFromWatchlist: (watchlistId, itemId) => set((state) => ({
        watchlists: state.watchlists.map((wl) =>
          wl.id === watchlistId
            ? {
                ...wl,
                items: wl.items.filter((item) => item.id !== itemId),
                updatedAt: Date.now(),
              }
            : wl
        ),
      })),
      
      updateWatchlistItem: (watchlistId, itemId, updates) => set((state) => ({
        watchlists: state.watchlists.map((wl) =>
          wl.id === watchlistId
            ? {
                ...wl,
                items: wl.items.map((item) =>
                  item.id === itemId ? { ...item, ...updates } : item
                ),
                updatedAt: Date.now(),
              }
            : wl
        ),
      })),
      
      reorderWatchlistItems: (watchlistId, itemIds) => set((state) => {
        const watchlist = state.watchlists.find((wl) => wl.id === watchlistId);
        if (!watchlist) return state;
        
        const itemMap = new Map(watchlist.items.map((item) => [item.id, item]));
        const reordered = itemIds.map((id) => itemMap.get(id)!).filter(Boolean);
        const remaining = watchlist.items.filter((item) => !itemIds.includes(item.id));
        
        return {
          watchlists: state.watchlists.map((wl) =>
            wl.id === watchlistId
              ? { ...wl, items: [...reordered, ...remaining].map((item, index) => ({ ...item, position: index })), updatedAt: Date.now() }
              : wl
          ),
        };
      }),
      
      moveItemBetweenWatchlists: (fromWatchlistId, toWatchlistId, itemId, position) => set((state) => {
        const fromWatchlist = state.watchlists.find((wl) => wl.id === fromWatchlistId);
        const toWatchlist = state.watchlists.find((wl) => wl.id === toWatchlistId);
        if (!fromWatchlist || !toWatchlist) return state;
        
        const item = fromWatchlist.items.find((i) => i.id === itemId);
        if (!item) return state;
        
        const newFromItems = fromWatchlist.items.filter((i) => i.id !== itemId);
        const newToItems = [...toWatchlist.items];
        const insertPos = position !== undefined ? position : newToItems.length;
        newToItems.splice(insertPos, 0, { ...item, id: uuidv4(), position: insertPos });
        
        return {
          watchlists: state.watchlists.map((wl) => {
            if (wl.id === fromWatchlistId) {
              return { ...wl, items: newFromItems.map((item, index) => ({ ...item, position: index })), updatedAt: Date.now() };
            }
            if (wl.id === toWatchlistId) {
              return { ...wl, items: newToItems.map((item, index) => ({ ...item, position: index })), updatedAt: Date.now() };
            }
            return wl;
          }),
        };
      }),
      
      // Columns
      setVisibleColumns: (watchlistId, columns) => set((state) => ({
        watchlists: state.watchlists.map((wl) =>
          wl.id === watchlistId ? { ...wl, visibleColumns: columns as WatchlistColumn[], updatedAt: Date.now() } : wl
        ),
      })),
      
      setColumnOrder: (watchlistId, columns) => set((state) => ({
        watchlists: state.watchlists.map((wl) =>
          wl.id === watchlistId ? { ...wl, columnOrder: columns as WatchlistColumn[], updatedAt: Date.now() } : wl
        ),
      })),
      
      // Sorting
      setSort: (watchlistId, sortBy, order) => set((state) => ({
        watchlists: state.watchlists.map((wl) =>
          wl.id === watchlistId ? { ...wl, sortBy: sortBy as WatchlistColumn, sortOrder: order, updatedAt: Date.now() } : wl
        ),
      })),
      
      // Favorites
      addToFavorites: (stock) => set((state) => {
        const exists = state.favorites.some(
          (f) => f.symbol === stock.symbol && f.exchange === stock.exchange
        );
        if (exists) return state;
        
        return {
          favorites: [...state.favorites, { ...stock, id: uuidv4(), addedAt: Date.now() }],
        };
      }),
      
      removeFromFavorites: (id) => set((state) => ({
        favorites: state.favorites.filter((f) => f.id !== id),
      })),
      
      updateFavorite: (id, updates) => set((state) => ({
        favorites: state.favorites.map((f) => (f.id === id ? { ...f, ...updates } : f)),
      })),
      
      reorderFavorites: (ids) => set((state) => {
        const favoriteMap = new Map(state.favorites.map((f) => [f.id, f]));
        const reordered = ids.map((id) => favoriteMap.get(id)!).filter(Boolean);
        const remaining = state.favorites.filter((f) => !ids.includes(f.id));
        return { favorites: [...reordered, ...remaining] };
      }),
      
      toggleFavorite: (symbol, exchange, name) => set((state): Partial<WatchlistState> => {
        const existingIndex = state.favorites.findIndex(
          (f) => f.symbol === symbol && f.exchange === exchange
        );
        
        if (existingIndex >= 0) {
          return {
            favorites: state.favorites.filter((_, index) => index !== existingIndex),
          };
        }
        
        return {
          favorites: [
            ...state.favorites,
            { id: uuidv4(), symbol, exchange: exchange as 'NSE' | 'BSE', name, addedAt: Date.now() },
          ],
        };
      }),
      
      // Settings
      updateSettings: (settings) => set((state) => ({
        settings: { ...state.settings, ...settings },
      })),
      
      // UI
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setCompactMode: (compactMode) => set({ compactMode }),
      setShowFavorites: (showFavorites) => set({ showFavorites }),
      
      // Groups
      createGroup: (name) => {
        const id = uuidv4();
        set((state) => ({
          groups: [...state.groups, { id, name, watchlistIds: [], collapsed: false }],
        }));
        return id;
      },
      
      updateGroup: (id, updates) => set((state) => ({
        groups: state.groups.map((g) => (g.id === id ? { ...g, ...updates } : g)),
      })),
      
      deleteGroup: (id) => set((state) => ({
        groups: state.groups.filter((g) => g.id !== id),
      })),
      
      // Import/Export
      exportWatchlists: () => {
        const { watchlists, groups, settings } = get();
        return JSON.stringify({
          version: '1.0',
          exportedAt: Date.now(),
          watchlists,
          groups,
          settings,
        }, null, 2);
      },
      
      importWatchlists: (data, options = { skipDuplicates: true, mergeWithExisting: true }) => {
        try {
          const parsed = JSON.parse(data);
          let success = 0;
          const errors: string[] = [];
          
          if (parsed.watchlists) {
            parsed.watchlists.forEach((wl: Watchlist) => {
              const existing = get().watchlists.find(
                (w) => w.name === wl.name && options.skipDuplicates
              );
              
              if (existing && options.skipDuplicates) {
                errors.push(`Watchlist "${wl.name}" already exists`);
                return;
              }
              
              const newId = uuidv4();
              const newWatchlist = { ...wl, id: newId, isDefault: false, createdAt: Date.now(), updatedAt: Date.now() };
              
              set((state) => ({ watchlists: [...state.watchlists, newWatchlist] }));
              success++;
            });
          }
          
          if (parsed.groups && options.mergeWithExisting) {
            parsed.groups.forEach((g: { id: string; name: string; watchlistIds: string[]; collapsed: boolean }) => {
              const existing = get().groups.find((group) => group.name === g.name);
              if (!existing) {
                set((state) => ({
                  groups: [...state.groups, { ...g, id: uuidv4(), watchlistIds: [] }],
                }));
              }
            });
          }
          
          return { success, errors };
        } catch (error) {
          return { success: 0, errors: ['Invalid import data'] };
        }
      },
      
      // Templates
      createFromTemplate: (templateId, name) => {
        const template = DEFAULT_WATCHLIST_TEMPLATES.find((t) => t.id === templateId);
        if (!template) return '';
        
        return get().createWatchlist(name || template.name, template.description);
      },
      
      // Real-time updates
      updateQuote: (symbol, exchange, quote) => set((state) => ({
        watchlists: state.watchlists.map((wl) => ({
          ...wl,
          items: wl.items.map((item) =>
            item.symbol === symbol && item.exchange === exchange
              ? { ...item, ...quote, lastUpdated: Date.now() }
              : item
          ),
        })),
        favorites: state.favorites.map((f) =>
          f.symbol === symbol && f.exchange === exchange
            ? { ...f, ...quote, lastUpdated: Date.now() }
            : f
        ),
      })),
      
      // Reset
      reset: () => set(initialState),
    }),
    {
      name: 'indimarkets-watchlist',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        watchlists: state.watchlists,
        activeWatchlistId: state.activeWatchlistId,
        groups: state.groups,
        favorites: state.favorites,
        settings: state.settings,
        sidebarOpen: state.sidebarOpen,
        compactMode: state.compactMode,
        showFavorites: state.showFavorites,
      }),
      onRehydrateStorage: () => (state) => {
        if (state && state.watchlists.length === 0) {
          // Initialize with default watchlists
          const defaults = DEFAULT_WATCHLISTS.map((wl, index) => ({
            ...wl,
            id: uuidv4(),
            createdAt: Date.now() + index,
            updatedAt: Date.now() + index,
          }));
          state.watchlists = defaults;
          state.activeWatchlistId = defaults[0]?.id || null;
        }
      },
    }
  )
);

export default useWatchlistStore;