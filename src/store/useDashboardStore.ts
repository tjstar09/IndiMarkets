/**
 * Dashboard Store
 * Manages dashboard data, widgets, and layout
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { 
  MarketIndex, 
  StockQuote, 
  SectorPerformance, 
  NewsArticle,
  IPOEvent,
  DashboardWidget,
  DashboardLayout 
} from '../types/dashboard';
import { DEFAULT_DASHBOARD_LAYOUT, DEFAULT_WIDGETS } from '../config/constants';

interface DashboardState {
  // Market data
  indices: MarketIndex[];
  topGainers: StockQuote[];
  topLosers: StockQuote[];
  mostActive: StockQuote[];
  sectorPerformance: SectorPerformance[];
  
  // News
  latestNews: NewsArticle[];
  marketNews: NewsArticle[];
  
  // IPO
  ipoCalendar: IPOEvent[];
  
  // Widgets & Layout
  widgets: DashboardWidget[];
  layout: DashboardLayout;
  
  // Loading states
  loading: {
    indices: boolean;
    gainers: boolean;
    losers: boolean;
    active: boolean;
    sectors: boolean;
    news: boolean;
    ipo: boolean;
  };
  
  // Error states
  errors: {
    indices: string | null;
    gainers: string | null;
    losers: string | null;
    active: string | null;
    sectors: string | null;
    news: string | null;
    ipo: string | null;
  };
  
  // Last updated timestamps
  lastUpdated: {
    indices: number;
    gainers: number;
    losers: number;
    active: number;
    sectors: number;
    news: number;
    ipo: number;
  };
  
  // Actions - Data setters
  setIndices: (indices: MarketIndex[]) => void;
  setTopGainers: (gainers: StockQuote[]) => void;
  setTopLosers: (losers: StockQuote[]) => void;
  setMostActive: (active: StockQuote[]) => void;
  setSectorPerformance: (sectors: SectorPerformance[]) => void;
  setLatestNews: (news: NewsArticle[]) => void;
  setMarketNews: (news: NewsArticle[]) => void;
  setIpoCalendar: (ipos: IPOEvent[]) => void;
  
  // Actions - Loading states
  setLoading: (key: keyof DashboardState['loading'], loading: boolean) => void;
  
  // Actions - Error states
  setError: (key: keyof DashboardState['errors'], error: string | null) => void;
  
  // Actions - Timestamps
  setLastUpdated: (key: keyof DashboardState['lastUpdated']) => void;
  
  // Actions - Widgets
  addWidget: (widget: Omit<DashboardWidget, 'id'>) => void;
  removeWidget: (widgetId: string) => void;
  updateWidget: (widgetId: string, updates: Partial<DashboardWidget>) => void;
  reorderWidgets: (widgetIds: string[]) => void;
  resetWidgets: () => void;
  
  // Actions - Layout
  updateLayout: (layout: Partial<DashboardLayout>) => void;
  resetLayout: () => void;
  
  // Actions - Real-time updates
  updateIndexQuote: (symbol: string, quote: Partial<MarketIndex>) => void;
  updateStockQuote: (symbol: string, quote: Partial<StockQuote>) => void;
  
  // Reset
  reset: () => void;
}

const initialState = {
  indices: [],
  topGainers: [],
  topLosers: [],
  mostActive: [],
  sectorPerformance: [],
  latestNews: [],
  marketNews: [],
  ipoCalendar: [],
  widgets: DEFAULT_WIDGETS,
  layout: DEFAULT_DASHBOARD_LAYOUT,
  loading: {
    indices: false,
    gainers: false,
    losers: false,
    active: false,
    sectors: false,
    news: false,
    ipo: false,
  },
  errors: {
    indices: null,
    gainers: null,
    losers: null,
    active: null,
    sectors: null,
    news: null,
    ipo: null,
  },
  lastUpdated: {
    indices: 0,
    gainers: 0,
    losers: 0,
    active: 0,
    sectors: 0,
    news: 0,
    ipo: 0,
  },
};

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // Data setters
      setIndices: (indices) => set({ indices, lastUpdated: { ...get().lastUpdated, indices: Date.now() } }),
      setTopGainers: (topGainers) => set({ topGainers, lastUpdated: { ...get().lastUpdated, gainers: Date.now() } }),
      setTopLosers: (topLosers) => set({ topLosers, lastUpdated: { ...get().lastUpdated, losers: Date.now() } }),
      setMostActive: (mostActive) => set({ mostActive, lastUpdated: { ...get().lastUpdated, active: Date.now() } }),
      setSectorPerformance: (sectorPerformance) => set({ sectorPerformance, lastUpdated: { ...get().lastUpdated, sectors: Date.now() } }),
      setLatestNews: (latestNews) => set({ latestNews, lastUpdated: { ...get().lastUpdated, news: Date.now() } }),
      setMarketNews: (marketNews) => set({ marketNews }),
      setIpoCalendar: (ipoCalendar) => set({ ipoCalendar, lastUpdated: { ...get().lastUpdated, ipo: Date.now() } }),
      
      // Loading states
      setLoading: (key, loading) => set((state) => ({
        loading: { ...state.loading, [key]: loading },
      })),
      
      // Error states
      setError: (key, error) => set((state) => ({
        errors: { ...state.errors, [key]: error },
      })),
      
      // Timestamps
      setLastUpdated: (key) => set((state) => ({
        lastUpdated: { ...state.lastUpdated, [key]: Date.now() },
      })),
      
      // Widgets
      addWidget: (widget) => set((state) => ({
        widgets: [...state.widgets, { ...widget, id: `widget-${Date.now()}` }],
      })),
      
      removeWidget: (widgetId) => set((state) => ({
        widgets: state.widgets.filter((w) => w.id !== widgetId),
      })),
      
      updateWidget: (widgetId, updates) => set((state) => ({
        widgets: state.widgets.map((w) => (w.id === widgetId ? { ...w, ...updates } : w)),
      })),
      
      reorderWidgets: (widgetIds) => set((state) => {
        const widgetMap = new Map(state.widgets.map((w) => [w.id, w]));
        const reordered = widgetIds.map((id) => widgetMap.get(id)!).filter(Boolean);
        const remaining = state.widgets.filter((w) => !widgetIds.includes(w.id));
        return { widgets: [...reordered, ...remaining] };
      }),
      
      resetWidgets: () => set({ widgets: DEFAULT_WIDGETS }),
      
      // Layout
      updateLayout: (layout) => set((state) => ({
        layout: { ...state.layout, ...layout },
      })),
      
      resetLayout: () => set({ layout: DEFAULT_DASHBOARD_LAYOUT }),
      
      // Real-time updates
      updateIndexQuote: (symbol, quote) => set((state) => ({
        indices: state.indices.map((idx) =>
          idx.symbol === symbol ? { ...idx, ...quote } : idx
        ),
      })),
      
      updateStockQuote: (symbol, quote) => set((state) => ({
        topGainers: state.topGainers.map((s) =>
          s.symbol === symbol ? { ...s, ...quote } : s
        ),
        topLosers: state.topLosers.map((s) =>
          s.symbol === symbol ? { ...s, ...quote } : s
        ),
        mostActive: state.mostActive.map((s) =>
          s.symbol === symbol ? { ...s, ...quote } : s
        ),
      })),
      
      // Reset
      reset: () => set(initialState),
    }),
    {
      name: 'indimarkets-dashboard',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        widgets: state.widgets,
        layout: state.layout,
      }),
    }
  )
);

export default useDashboardStore;