/**
 * Favorites Store
 * Manages favorite/pinned stocks for quick access
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { FavoriteStock } from '../types/watchlist';
import type { Exchange } from '../types/stock';

interface FavoritesState {
  favorites: FavoriteStock[];
  maxFavorites: number;
  showInSidebar: boolean;
  showInHeader: boolean;
  
  addFavorite: (stock: Omit<FavoriteStock, 'id' | 'addedAt'>) => void;
  removeFavorite: (id: string) => void;
  updateFavorite: (id: string, updates: Partial<FavoriteStock>) => void;
  reorderFavorites: (ids: string[]) => void;
  toggleFavorite: (symbol: string, exchange: Exchange, name: string) => void;
  isFavorite: (symbol: string, exchange: Exchange) => boolean;
  getFavorite: (symbol: string, exchange: Exchange) => FavoriteStock | undefined;
  clearAllFavorites: () => void;
  setMaxFavorites: (max: number) => void;
  setShowInSidebar: (show: boolean) => void;
  setShowInHeader: (show: boolean) => void;
  reset: () => void;
}

const initialState = {
  favorites: [] as FavoriteStock[],
  maxFavorites: 20,
  showInSidebar: true,
  showInHeader: true,
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      addFavorite: (stock) => set((state) => {
        const exists = state.favorites.some(
          (f) => f.symbol === stock.symbol && f.exchange === stock.exchange
        );
        if (exists) return state;
        
        if (state.favorites.length >= state.maxFavorites) {
          return state;
        }
        
        return {
          favorites: [...state.favorites, { ...stock, id: uuidv4(), addedAt: Date.now() }],
        };
      }),
      
      removeFavorite: (id) => set((state) => ({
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
      
      toggleFavorite: (symbol, exchange, name) => set((state) => {
        const existingIndex = state.favorites.findIndex(
          (f) => f.symbol === symbol && f.exchange === exchange
        );
        
        if (existingIndex >= 0) {
          return {
            favorites: state.favorites.filter((_, index) => index !== existingIndex),
          };
        }
        
        if (state.favorites.length >= state.maxFavorites) {
          return state;
        }
        
        return {
          favorites: [
            ...state.favorites,
            { id: uuidv4(), symbol, exchange, name, addedAt: Date.now() },
          ],
        };
      }),
      
      isFavorite: (symbol, exchange) => {
        return get().favorites.some(
          (f) => f.symbol === symbol && f.exchange === exchange
        );
      },
      
      getFavorite: (symbol, exchange) => {
        return get().favorites.find(
          (f) => f.symbol === symbol && f.exchange === exchange
        );
      },
      
      clearAllFavorites: () => set({ favorites: [] }),
      
      setMaxFavorites: (maxFavorites) => set({ maxFavorites }),
      
      setShowInSidebar: (showInSidebar) => set({ showInSidebar }),
      
      setShowInHeader: (showInHeader) => set({ showInHeader }),
      
      reset: () => set(initialState),
    }),
    {
      name: 'indimarkets-favorites',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        favorites: state.favorites,
        maxFavorites: state.maxFavorites,
        showInSidebar: state.showInSidebar,
        showInHeader: state.showInHeader,
      }),
    }
  )
);

export default useFavoritesStore;