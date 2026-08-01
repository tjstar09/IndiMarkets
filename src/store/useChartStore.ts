/**
 * Chart Store
 * Manages chart state, indicators, drawings, and preferences
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { 
  ChartType, 
  Timeframe, 
  DrawingToolType,
  Drawing,
  IndicatorInstance,
  IndicatorPane
} from '../types/chart';
import type { ChartSettings } from '../config/constants';
import { 
  DEFAULT_CHART_TYPE, 
  DEFAULT_TIMEFRAME, 
  DEFAULT_MAIN_INDICATORS, 
  DEFAULT_SEPARATE_INDICATORS,
  DEFAULT_CHART_COLORS
} from '../config/constants';

interface ChartPreferences {
  chartType: ChartType;
  timeframe: Timeframe;
  indicators: IndicatorInstance[];
  indicatorPanes: IndicatorPane[];
  drawings: Drawing[];
  settings: ChartSettings;
  activeDrawingTool: DrawingToolType | 'cursor';
  selectedDrawingId: string | null;
}

interface ChartState {
  // Per-symbol preferences
  preferences: Record<string, ChartPreferences>;
  
  // Global defaults
  defaultChartType: ChartType;
  defaultTimeframe: Timeframe;
  defaultSettings: ChartSettings;
  
  // Active chart (for current symbol)
  activeSymbol: string | null;
  activeExchange: string | null;
  
  // Actions
  setActiveSymbol: (symbol: string, exchange: string) => void;
  getPreferences: (symbol: string, exchange: string) => ChartPreferences;
  updatePreferences: (symbol: string, exchange: string, prefs: Partial<ChartPreferences>) => void;
  
  // Chart type
  setChartType: (symbol: string, exchange: string, chartType: ChartType) => void;
  
  // Timeframe
  setTimeframe: (symbol: string, exchange: string, timeframe: Timeframe) => void;
  
  // Indicators
  addIndicator: (symbol: string, exchange: string, indicator: Omit<IndicatorInstance, 'id'>) => void;
  removeIndicator: (symbol: string, exchange: string, indicatorId: string) => void;
  updateIndicator: (symbol: string, exchange: string, indicatorId: string, updates: Partial<IndicatorInstance>) => void;
  reorderIndicators: (symbol: string, exchange: string, indicatorIds: string[]) => void;
  
  // Indicator panes
  addIndicatorPane: (symbol: string, exchange: string, pane: Omit<IndicatorPane, 'id'>) => void;
  removeIndicatorPane: (symbol: string, exchange: string, paneId: string) => void;
  updateIndicatorPane: (symbol: string, exchange: string, paneId: string, updates: Partial<IndicatorPane>) => void;
  
  // Drawings
  addDrawing: (symbol: string, exchange: string, drawing: Omit<Drawing, 'id' | 'createdAt' | 'updatedAt'>) => void;
  removeDrawing: (symbol: string, exchange: string, drawingId: string) => void;
  updateDrawing: (symbol: string, exchange: string, drawingId: string, updates: Partial<Drawing>) => void;
  clearDrawings: (symbol: string, exchange: string) => void;
  
  // Drawing tools
  setActiveDrawingTool: (symbol: string, exchange: string, tool: DrawingToolType | 'cursor') => void;
  setSelectedDrawing: (symbol: string, exchange: string, drawingId: string | null) => void;
  
  // Settings
  updateSettings: (symbol: string, exchange: string, settings: Partial<ChartSettings>) => void;
  
  // Reset
  resetPreferences: (symbol: string, exchange: string) => void;
  resetAllPreferences: () => void;
}

function getDefaultPreferences(): ChartPreferences {
  return {
    chartType: DEFAULT_CHART_TYPE,
    timeframe: DEFAULT_TIMEFRAME,
    indicators: DEFAULT_MAIN_INDICATORS.concat(DEFAULT_SEPARATE_INDICATORS).map((type, index) => ({
      id: uuidv4(),
      type,
      name: type.toUpperCase(),
      params: {},
      style: { color: DEFAULT_CHART_COLORS.indicatorColors[index % DEFAULT_CHART_COLORS.indicatorColors.length], lineWidth: 1, lineStyle: 'solid', plotType: 'line' },
      paneId: DEFAULT_SEPARATE_INDICATORS.includes(type) ? 'pane-rsi' : 'main',
      visible: true,
      zOrder: index,
    })),
    indicatorPanes: [
      { id: 'pane-rsi', height: 100, indicators: [], scale: 'right', visible: true },
      { id: 'pane-macd', height: 100, indicators: [], scale: 'right', visible: true },
    ],
    drawings: [],
    settings: getDefaultSettings(),
    activeDrawingTool: 'cursor',
    selectedDrawingId: null,
  };
}

function getDefaultSettings(): ChartSettings {
  return {
    // Chart type and timeframe
    chartType: DEFAULT_CHART_TYPE,
    timeframe: DEFAULT_TIMEFRAME,
    timezone: 'Asia/Kolkata',
    locale: 'en-IN',
    
    // Colors
    backgroundColor: '#0B0E11',
    gridColor: 'rgba(139, 145, 154, 0.1)',
    textColor: '#8B919A',
    candleUpColor: '#00C853',
    candleDownColor: '#FF3D00',
    borderUpColor: '#00C853',
    borderDownColor: '#FF3D00',
    wickUpColor: '#00C853',
    wickDownColor: '#FF3D00',
    volumeUpColor: 'rgba(0, 200, 83, 0.5)',
    volumeDownColor: 'rgba(255, 61, 0, 0.5)',
    
    // Crosshair
    crosshair: true,
    crosshairSync: true,
    
    // Price scales
    rightPriceScale: true,
    leftPriceScale: false,
    
    // Time scale
    timeScaleVisible: true,
    
    // Watermark
    watermark: 'IndiMarkets',
    
    // Volume
    showVolume: true,
    volumeScale: 'percentage',
    
    // Drawings
    drawingsEnabled: true,
    magnetEnabled: true,
    magnetStrength: 10,
    
    // Price scale mode
    priceScaleMode: 'normal',
    autoScale: true,
    scaleMargins: { top: 0.1, bottom: 0.1 },
    
    // Time scale details
    rightOffset: 10,
    barSpacing: 6,
    fixLeftEdge: false,
    fixRightEdge: false,
    lockVisibleTimeRangeOnResize: true,
    rightBarStaysOnScroll: true,
    
    // Theme
    theme: 'dark',
    customColors: undefined,
    
    // Indicators
    showIndicatorLabels: true,
    showIndicatorValues: true,
    
    // Drawings
    showDrawingLabels: true,
    snapToPrice: true,
    snapToTime: false,
    
    // Grid
    showGrid: true,
    showCrosshair: true,
    crosshairMode: 'normal',
  };
}

export const useChartStore = create<ChartState>()(
  persist(
    (set, get) => ({
      preferences: {},
      defaultChartType: DEFAULT_CHART_TYPE,
      defaultTimeframe: DEFAULT_TIMEFRAME,
      defaultSettings: getDefaultSettings(),
      activeSymbol: null,
      activeExchange: null,
      
      setActiveSymbol: (symbol, exchange) => set({ activeSymbol: symbol, activeExchange: exchange }),
      
      getPreferences: (symbol, exchange) => {
        const key = `${exchange}:${symbol}`;
        const prefs = get().preferences[key];
        if (!prefs) {
          return getDefaultPreferences();
        }
        return prefs;
      },
      
      updatePreferences: (symbol, exchange, prefs) => set((state) => {
        const key = `${exchange}:${symbol}`;
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...state.preferences[key], ...prefs },
          },
        };
      }),
      
      setChartType: (symbol, exchange, chartType) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key] || getDefaultPreferences();
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, chartType },
          },
        };
      }),
      
      setTimeframe: (symbol, exchange, timeframe) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key] || getDefaultPreferences();
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, timeframe },
          },
        };
      }),
      
      addIndicator: (symbol, exchange, indicator) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key] || getDefaultPreferences();
        const newIndicator = { ...indicator, id: uuidv4() };
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, indicators: [...prefs.indicators, newIndicator] },
          },
        };
      }),
      
      removeIndicator: (symbol, exchange, indicatorId) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key];
        if (!prefs) return state;
        
        return {
          preferences: {
            ...state.preferences,
            [key]: { 
              ...prefs, 
              indicators: prefs.indicators.filter((i) => i.id !== indicatorId) 
            },
          },
        };
      }),
      
      updateIndicator: (symbol, exchange, indicatorId, updates) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key];
        if (!prefs) return state;
        
        return {
          preferences: {
            ...state.preferences,
            [key]: { 
              ...prefs, 
              indicators: prefs.indicators.map((i) => 
                i.id === indicatorId ? { ...i, ...updates } : i
              ) 
            },
          },
        };
      }),
      
      reorderIndicators: (symbol, exchange, indicatorIds) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key];
        if (!prefs) return state;
        
        const indicatorMap = new Map(prefs.indicators.map((i) => [i.id, i]));
        const reordered = indicatorIds.map((id) => indicatorMap.get(id)!).filter(Boolean);
        const remaining = prefs.indicators.filter((i) => !indicatorIds.includes(i.id));
        
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, indicators: [...reordered, ...remaining] },
          },
        };
      }),
      
      addIndicatorPane: (symbol, exchange, pane) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key] || getDefaultPreferences();
        const newPane = { ...pane, id: uuidv4() };
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, indicatorPanes: [...prefs.indicatorPanes, newPane] },
          },
        };
      }),
      
      removeIndicatorPane: (symbol, exchange, paneId) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key];
        if (!prefs) return state;
        
        return {
          preferences: {
            ...state.preferences,
            [key]: { 
              ...prefs, 
              indicatorPanes: prefs.indicatorPanes.filter((p) => p.id !== paneId),
              indicators: prefs.indicators.map((i) => 
                i.paneId === paneId ? { ...i, paneId: 'main' } : i
              ) 
            },
          },
        };
      }),
      
      updateIndicatorPane: (symbol, exchange, paneId, updates) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key];
        if (!prefs) return state;
        
        return {
          preferences: {
            ...state.preferences,
            [key]: { 
              ...prefs, 
              indicatorPanes: prefs.indicatorPanes.map((p) => 
                p.id === paneId ? { ...p, ...updates } : p
              ) 
            },
          },
        };
      }),
      
      addDrawing: (symbol, exchange, drawing) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key] || getDefaultPreferences();
        const newDrawing = { 
          ...drawing, 
          id: uuidv4(), 
          createdAt: Date.now(), 
          updatedAt: Date.now() 
        } as Drawing;
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, drawings: [...prefs.drawings, newDrawing] },
          },
        };
      }),
      
      removeDrawing: (symbol, exchange, drawingId) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key];
        if (!prefs) return state;
        
        return {
          preferences: {
            ...state.preferences,
            [key]: { 
              ...prefs, 
              drawings: prefs.drawings.filter((d) => d.id !== drawingId) 
            },
          },
        };
      }),
      
      updateDrawing: (symbol, exchange, drawingId, updates) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key];
        if (!prefs) return state;
        
        return {
          preferences: {
            ...state.preferences,
            [key]: { 
              ...prefs, 
              drawings: prefs.drawings.map((d) => 
                d.id === drawingId ? { ...d, ...updates, updatedAt: Date.now() } : d
              ) 
            },
          },
        };
      }),
      
      clearDrawings: (symbol, exchange) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key];
        if (!prefs) return state;
        
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, drawings: [] },
          },
        };
      }),
      
      setActiveDrawingTool: (symbol, exchange, tool) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key] || getDefaultPreferences();
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, activeDrawingTool: tool },
          },
        };
      }),
      
      setSelectedDrawing: (symbol, exchange, drawingId) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key] || getDefaultPreferences();
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, selectedDrawingId: drawingId },
          },
        };
      }),
      
      updateSettings: (symbol, exchange, settings) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const prefs = state.preferences[key] || getDefaultPreferences();
        return {
          preferences: {
            ...state.preferences,
            [key]: { ...prefs, settings: { ...prefs.settings, ...settings } },
          },
        };
      }),
      
      resetPreferences: (symbol, exchange) => set((state) => {
        const key = `${exchange}:${symbol}`;
        const { [key]: _, ...rest } = state.preferences;
        return { preferences: rest };
      }),
      
      resetAllPreferences: () => set({ preferences: {} }),
    }),
    {
      name: 'indimarkets-chart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        preferences: state.preferences,
        defaultChartType: state.defaultChartType,
        defaultTimeframe: state.defaultTimeframe,
      }),
    }
  )
);

export default useChartStore;