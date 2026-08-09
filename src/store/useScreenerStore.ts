/**
 * Screener Store
 * Manages stock screener filters, results, and presets
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ScreenerFilter, ScreenerResult, ScreenerPreset } from '@/types/stock';
import type { ScreenerFilterGroup } from '@/types/screener';
import { SCREENER_PRESETS } from '@/config/constants';
import { DEFAULT_FILTER_GROUPS } from '@/types/screener';

interface ScreenerState {
  filters: ScreenerFilter;
  results: ScreenerResult[];
  selectedIds: string[];
  sortBy: string | null;
  sortOrder: 'asc' | 'desc';
  page: number;
  pageSize: number;
  totalCount: number;
  loading: boolean;
  error: string | null;
  presets: ScreenerPreset[];
  activePresetId: string | null;
  columnVisibility: Record<string, boolean>;
  columnOrder: string[];
  filterGroups: ScreenerFilterGroup[];
  isFilterPanelOpen: boolean;
  lastRunAt: number | null;

  // Actions - Filters
  setFilter: (key: string, value: unknown) => void;
  setFilters: (filters: Partial<ScreenerFilter>) => void;
  resetFilters: () => void;

  // Actions - Results
  setResults: (results: ScreenerResult[], totalCount?: number) => void;
  clearResults: () => void;

  // Actions - Selection
  toggleSelect: (symbol: string) => void;
  selectAll: () => void;
  deselectAll: () => void;

  // Actions - Sorting
  setSort: (field: string) => void;

  // Actions - Pagination
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;

  // Actions - Presets
  applyPreset: (presetId: string) => void;
  saveAsPreset: (name: string, description: string) => string;
  deletePreset: (presetId: string) => void;

  // Actions - UI
  toggleFilterPanel: () => void;
  setFilterPanelOpen: (open: boolean) => void;
  toggleColumn: (key: string) => void;
  setColumnOrder: (order: string[]) => void;

  // Actions - Loading/Error
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Actions - Lifecycle
  runScreener: () => void;

  // Reset
  reset: () => void;
}

const initialFilters: ScreenerFilter = {};

const initialState = {
  filters: initialFilters,
  results: [] as ScreenerResult[],
  selectedIds: [] as string[],
  sortBy: null as string | null,
  sortOrder: 'desc' as 'asc' | 'desc',
  page: 1,
  pageSize: 50,
  totalCount: 0,
  loading: false,
  error: null as string | null,
  activePresetId: null as string | null,
  isFilterPanelOpen: true,
  lastRunAt: null as number | null,
};

export const useScreenerStore = create<ScreenerState>()(
  persist(
    (set, get) => ({
      ...initialState,
      presets: SCREENER_PRESETS.map((p) => ({
        ...p,
        filters: p.filters as ScreenerFilter,
        isDefault: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      })),
      columnVisibility: Object.fromEntries(
        [
          'symbol', 'name', 'exchange', 'sector', 'marketCap', 'ltp', 'changePercent',
          'volume', 'pe', 'pb', 'roe', 'roce', 'debtEquity', 'revenueGrowthYoy',
          'profitGrowthYoy', 'dividendYield', 'rsi', 'score',
        ].map((k) => [k, true])
      ),
      columnOrder: [
        'symbol', 'name', 'exchange', 'sector', 'marketCap', 'ltp', 'changePercent',
        'volume', 'pe', 'pb', 'roe', 'roce', 'debtEquity', 'revenueGrowthYoy',
        'profitGrowthYoy', 'dividendYield', 'rsi', 'score',
      ],
      filterGroups: DEFAULT_FILTER_GROUPS,

      // Filters
      setFilter: (key, value) => set((state) => {
        if (value === undefined || value === null) {
          const next = { ...state.filters };
          delete (next as Record<string, unknown>)[key];
          return { filters: next };
        }
        return { filters: { ...state.filters, [key]: value } };
      }),

      setFilters: (newFilters) => set((state) => ({
        filters: { ...state.filters, ...newFilters },
      })),

      resetFilters: () => set({ filters: initialFilters, activePresetId: null }),

      // Results
      setResults: (results, totalCount) => set({
        results,
        totalCount: totalCount ?? results.length,
        loading: false,
        lastRunAt: Date.now(),
      }),

      clearResults: () => set({ results: [], totalCount: 0 }),

      // Selection
      toggleSelect: (symbol) => set((state) => ({
        selectedIds: state.selectedIds.includes(symbol)
          ? state.selectedIds.filter((s) => s !== symbol)
          : [...state.selectedIds, symbol],
      })),

      selectAll: () => set((state) => ({
        selectedIds: state.results.map((r) => r.symbol),
      })),

      deselectAll: () => set({ selectedIds: [] }),

      // Sorting
      setSort: (field) => set((state) => ({
        sortBy: field,
        sortOrder: state.sortBy === field && state.sortOrder === 'desc' ? 'asc' : 'desc',
      })),

      // Pagination
      setPage: (page) => set({ page }),
      setPageSize: (pageSize) => set({ pageSize, page: 1 }),

      // Presets
      applyPreset: (presetId) => {
        const preset = get().presets.find((p) => p.id === presetId);
        if (!preset) return;
        set({ filters: { ...preset.filters }, activePresetId: presetId, page: 1 });
      },

      saveAsPreset: (name, description) => {
        const id = `custom_${Date.now()}`;
        const newPreset: ScreenerPreset = {
          id,
          name,
          description,
          filters: { ...get().filters },
          isDefault: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({ presets: [...state.presets, newPreset] }));
        return id;
      },

      deletePreset: (presetId) => set((state) => ({
        presets: state.presets.filter((p) => p.id !== presetId),
        activePresetId: state.activePresetId === presetId ? null : state.activePresetId,
      })),

      // UI
      toggleFilterPanel: () => set((state) => ({ isFilterPanelOpen: !state.isFilterPanelOpen })),

      setFilterPanelOpen: (isFilterPanelOpen) => set({ isFilterPanelOpen }),

      toggleColumn: (key) => set((state) => ({
        columnVisibility: { ...state.columnVisibility, [key]: !state.columnVisibility[key] },
      })),

      setColumnOrder: (columnOrder) => set({ columnOrder }),

      // Loading/Error
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error, loading: false }),

      // Lifecycle (placeholder - will be called from page to run mock/API)
      runScreener: () => {
        set({ loading: true, error: null });
      },

      // Reset
      reset: () => set({ ...initialState }),
    }),
    {
      name: 'indimarkets-screener',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        filters: state.filters,
        activePresetId: state.activePresetId,
        columnVisibility: state.columnVisibility,
        columnOrder: state.columnOrder,
        pageSize: state.pageSize,
        isFilterPanelOpen: state.isFilterPanelOpen,
      }),
    }
  )
);

export default useScreenerStore;
