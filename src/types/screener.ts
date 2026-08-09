/**
 * Screener Type Definitions
 * Types for stock screening, filters, and results
 */

import type { ScreenerFilter, ScreenerResult, ScreenerPreset, ScreenerResponse } from './stock';

// Re-export from stock.ts for convenience
export type { ScreenerFilter, ScreenerResult, ScreenerPreset, ScreenerResponse };

// ============================================
// SCREENER FILTER TYPES (Extended)
// ============================================

export interface ScreenerFilterGroup {
  id: string;
  name: string;
  description?: string;
  filters: ScreenerFilterField[];
  isExpanded: boolean;
}

export interface ScreenerFilterField {
  key: string;
  label: string;
  type: 'number' | 'select' | 'boolean' | 'multiselect' | 'range' | 'text';
  category: string;
  description?: string;
  
  // For number/range types
  min?: number;
  max?: number;
  step?: number;
  unit?: string;        // 'crores', 'percent', 'ratio', 'times'
  
  // For select/multiselect types
  options?: { value: string | number; label: string }[];
  
  // For boolean
  trueLabel?: string;
  falseLabel?: string;
  
  // Validation
  validate?: (value: unknown) => string | null;
  
  // Default value
  defaultValue?: unknown;
  
  // Dependencies
  dependsOn?: string;
  showWhen?: (value: unknown) => boolean;
}

// ============================================
// SCREENER COLUMNS
// ============================================

export interface ScreenerColumn {
  key: string;
  label: string;
  visible: boolean;
  width: number;
  minWidth: number;
  maxWidth: number;
  sortable: boolean;
  resizable: boolean;
  align: 'left' | 'center' | 'right';
  format?: (value: unknown, row: ScreenerResult) => string | number;
  render?: (value: unknown, row: ScreenerResult) => React.ReactNode;
  pinned?: 'left' | 'right';
  group?: string;
}

export const SCREENER_COLUMNS: ScreenerColumn[] = [
  { key: 'symbol', label: 'Symbol', visible: true, width: 100, minWidth: 80, maxWidth: 150, sortable: true, resizable: true, align: 'left', group: 'basic' },
  { key: 'name', label: 'Company', visible: true, width: 180, minWidth: 120, maxWidth: 300, sortable: true, resizable: true, align: 'left', group: 'basic' },
  { key: 'exchange', label: 'Exch', visible: true, width: 60, minWidth: 50, maxWidth: 80, sortable: true, resizable: true, align: 'center', group: 'basic' },
  { key: 'sector', label: 'Sector', visible: true, width: 120, minWidth: 100, maxWidth: 200, sortable: true, resizable: true, align: 'left', group: 'basic' },
  { key: 'industry', label: 'Industry', visible: false, width: 150, minWidth: 120, maxWidth: 250, sortable: true, resizable: true, align: 'left', group: 'basic' },
  { key: 'marketCap', label: 'Mkt Cap (₹Cr)', visible: true, width: 120, minWidth: 100, maxWidth: 150, sortable: true, resizable: true, align: 'right', format: (v) => formatIndianNumber(v as number), group: 'valuation' },
  { key: 'ltp', label: 'LTP', visible: true, width: 90, minWidth: 70, maxWidth: 120, sortable: true, resizable: true, align: 'right', format: (v) => `₹${(v as number).toFixed(2)}`, group: 'price' },
  { key: 'changePercent', label: 'Chg %', visible: true, width: 90, minWidth: 70, maxWidth: 120, sortable: true, resizable: true, align: 'right', format: (v) => formatChangePercent(v as number), group: 'price' },
  { key: 'volume', label: 'Volume', visible: true, width: 100, minWidth: 80, maxWidth: 150, sortable: true, resizable: true, align: 'right', format: (v) => formatIndianNumber(v as number), group: 'volume' },
  { key: 'pe', label: 'P/E', visible: true, width: 70, minWidth: 60, maxWidth: 100, sortable: true, resizable: true, align: 'right', format: (v) => (v as number).toFixed(1), group: 'valuation' },
  { key: 'pb', label: 'P/B', visible: true, width: 70, minWidth: 60, maxWidth: 100, sortable: true, resizable: true, align: 'right', format: (v) => (v as number).toFixed(1), group: 'valuation' },
  { key: 'ps', label: 'P/S', visible: false, width: 70, minWidth: 60, maxWidth: 100, sortable: true, resizable: true, align: 'right', format: (v) => (v as number).toFixed(1), group: 'valuation' },
  { key: 'evEbitda', label: 'EV/EBITDA', visible: false, width: 90, minWidth: 80, maxWidth: 120, sortable: true, resizable: true, align: 'right', format: (v) => (v as number).toFixed(1), group: 'valuation' },
  { key: 'roe', label: 'ROE %', visible: true, width: 80, minWidth: 70, maxWidth: 100, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}%`, group: 'profitability' },
  { key: 'roce', label: 'ROCE %', visible: true, width: 80, minWidth: 70, maxWidth: 100, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}%`, group: 'profitability' },
  { key: 'profitMargin', label: 'PAT Margin %', visible: false, width: 100, minWidth: 90, maxWidth: 130, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}%`, group: 'profitability' },
  { key: 'operatingMargin', label: 'OPM %', visible: false, width: 80, minWidth: 70, maxWidth: 100, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}%`, group: 'profitability' },
  { key: 'revenueGrowthYoy', label: 'Rev Gr YoY %', visible: true, width: 110, minWidth: 90, maxWidth: 140, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}%`, group: 'growth' },
  { key: 'profitGrowthYoy', label: 'PAT Gr YoY %', visible: true, width: 110, minWidth: 90, maxWidth: 140, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}%`, group: 'growth' },
  { key: 'revenueGrowthQoQ', label: 'Rev Gr QoQ %', visible: false, width: 110, minWidth: 90, maxWidth: 140, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}%`, group: 'growth' },
  { key: 'profitGrowthQoQ', label: 'PAT Gr QoQ %', visible: false, width: 110, minWidth: 90, maxWidth: 140, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}%`, group: 'growth' },
  { key: 'debtEquity', label: 'D/E', visible: true, width: 70, minWidth: 60, maxWidth: 100, sortable: true, resizable: true, align: 'right', format: (v) => (v as number).toFixed(2), group: 'financial_health' },
  { key: 'currentRatio', label: 'Curr Ratio', visible: false, width: 90, minWidth: 80, maxWidth: 120, sortable: true, resizable: true, align: 'right', format: (v) => (v as number).toFixed(2), group: 'financial_health' },
  { key: 'interestCoverage', label: 'Int Cover', visible: false, width: 90, minWidth: 80, maxWidth: 120, sortable: true, resizable: true, align: 'right', format: (v) => (v as number).toFixed(1), group: 'financial_health' },
  { key: 'dividendYield', label: 'Div Yield %', visible: true, width: 100, minWidth: 90, maxWidth: 130, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(2)}%`, group: 'dividends' },
  { key: 'payoutRatio', label: 'Payout %', visible: false, width: 80, minWidth: 70, maxWidth: 100, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}%`, group: 'dividends' },
  { key: 'rsi', label: 'RSI', visible: true, width: 60, minWidth: 50, maxWidth: 80, sortable: true, resizable: true, align: 'right', format: (v) => formatRSI(v as number), group: 'technical' },
  { key: 'macdSignal', label: 'MACD', visible: false, width: 80, minWidth: 70, maxWidth: 120, sortable: true, resizable: true, align: 'center', format: (v) => v as string, group: 'technical' },
  { key: 'aboveSma50', label: '>SMA50', visible: false, width: 70, minWidth: 60, maxWidth: 90, sortable: true, resizable: true, align: 'center', format: (v) => getBooleanCellSymbol(v as boolean), group: 'technical' },
  { key: 'aboveSma200', label: '>SMA200', visible: false, width: 70, minWidth: 60, maxWidth: 90, sortable: true, resizable: true, align: 'center', format: (v) => getBooleanCellSymbol(v as boolean), group: 'technical' },
  { key: 'volumeRatio', label: 'Vol Ratio', visible: false, width: 90, minWidth: 80, maxWidth: 120, sortable: true, resizable: true, align: 'right', format: (v) => `${(v as number).toFixed(1)}x`, group: 'technical' },
  { key: 'score', label: 'Score', visible: true, width: 70, minWidth: 60, maxWidth: 90, sortable: true, resizable: true, align: 'right', format: (v) => formatScore(v as number), group: 'scoring' },
];

// Helper functions for rendering (return CSS class names and formatted strings)
export function formatIndianNumber(num: number): string {
  if (num >= 1e7) return `₹${(num / 1e7).toFixed(2)} Cr`;
  if (num >= 1e5) return `₹${(num / 1e5).toFixed(2)} L`;
  if (num >= 1e3) return `₹${(num / 1e3).toFixed(2)} K`;
  return `₹${num.toFixed(2)}`;
}

export function getChangeCellClass(change: number): string {
  if (change > 0) return 'text-green-500';
  if (change < 0) return 'text-red-500';
  return 'text-gray-400';
}

export function formatChangePercent(change: number): string {
  return `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
}

export function getRSICellClass(rsi: number): string {
  if (rsi >= 70) return 'text-red-500';
  if (rsi <= 30) return 'text-green-500';
  if (rsi >= 60) return 'text-orange-500';
  if (rsi <= 40) return 'text-emerald-500';
  return 'text-gray-400';
}

export function formatRSI(rsi: number): string {
  return rsi.toFixed(1);
}

export function getMACDCellClass(signal: string): string {
  const colors: Record<string, string> = {
    bullish: 'text-green-500',
    bearish: 'text-red-500',
    neutral: 'text-gray-400',
  };
  return colors[signal] || 'text-gray-400';
}

export function getBooleanCellClass(value: boolean): string {
  return value ? 'text-green-500' : 'text-gray-400';
}

export function getBooleanCellSymbol(value: boolean): string {
  return value ? '✓' : '✗';
}

export function getScoreCellClass(score: number): string {
  if (score >= 80) return 'text-green-500';
  if (score >= 60) return 'text-emerald-500';
  if (score >= 40) return 'text-yellow-500';
  if (score >= 20) return 'text-orange-500';
  return 'text-red-500';
}

export function formatScore(score: number): string {
  return score.toFixed(0);
}

// ============================================
// SCREENER STATE
// ============================================

export interface ScreenerState {
  filters: ScreenerFilter;
  results: ScreenerResult[];
  selectedIds: string[];
  sortBy: string | null;
  sortOrder: 'asc' | 'desc';
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  presets: ScreenerPreset[];
  activePresetId: string | null;
  columnVisibility: Record<string, boolean>;
  columnOrder: string[];
  filterGroups: ScreenerFilterGroup[];
  isFilterPanelOpen: boolean;
  lastRunAt: number | null;
}

// ============================================
// SCREENER EXPORT
// ============================================

export interface ScreenerExportOptions {
  format: 'csv' | 'xlsx' | 'json';
  includeHeaders: boolean;
  selectedOnly: boolean;
  columns: string[];
  filename?: string;
}

export interface ScreenerExportResult {
  success: boolean;
  blob?: Blob;
  url?: string;
  error?: string;
  filename: string;
}

// ============================================
// ADVANCED SCREENER FEATURES
// ============================================

export interface ScreenerAlert {
  id: string;
  name: string;
  filters: ScreenerFilter;
  schedule: 'realtime' | 'hourly' | 'daily' | 'weekly';
  channels: ('browser' | 'email' | 'webhook')[];
  webhookUrl?: string;
  emailAddresses?: string[];
  isActive: boolean;
  lastRun?: number;
  nextRun?: number;
  createdAt: number;
  updatedAt: number;
}

export interface ScreenerBacktest {
  id: string;
  name: string;
  filters: ScreenerFilter;
  startDate: number;
  endDate: number;
  rebalanceFrequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  maxPositions: number;
  positionSizing: 'equal' | 'market_cap' | 'score' | 'custom';
  results?: BacktestResult;
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: number;
  updatedAt: number;
}

export interface BacktestResult {
  totalReturn: number;
  annualizedReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  totalTrades: number;
  avgHoldDays: number;
  equityCurve: { date: number; value: number }[];
  monthlyReturns: { month: string; return: number }[];
  turnover: number;
  benchmarkComparison: {
    benchmark: string;
    excessReturn: number;
    trackingError: number;
    informationRatio: number;
  };
}

// ============================================
// DEFAULT FILTER GROUPS
// ============================================

export const DEFAULT_FILTER_GROUPS: ScreenerFilterGroup[] = [
  {
    id: 'valuation',
    name: 'Valuation',
    description: 'Price multiples and valuation ratios',
    isExpanded: true,
    filters: [
      { key: 'peMin', label: 'P/E Min', type: 'number', category: 'valuation', min: 0, max: 1000, step: 0.1 },
      { key: 'peMax', label: 'P/E Max', type: 'number', category: 'valuation', min: 0, max: 1000, step: 0.1 },
      { key: 'pbMin', label: 'P/B Min', type: 'number', category: 'valuation', min: 0, max: 100, step: 0.1 },
      { key: 'pbMax', label: 'P/B Max', type: 'number', category: 'valuation', min: 0, max: 100, step: 0.1 },
      { key: 'psMin', label: 'P/S Min', type: 'number', category: 'valuation', min: 0, max: 100, step: 0.1 },
      { key: 'psMax', label: 'P/S Max', type: 'number', category: 'valuation', min: 0, max: 100, step: 0.1 },
      { key: 'evEbitdaMin', label: 'EV/EBITDA Min', type: 'number', category: 'valuation', min: 0, max: 100, step: 0.1 },
      { key: 'evEbitdaMax', label: 'EV/EBITDA Max', type: 'number', category: 'valuation', min: 0, max: 100, step: 0.1 },
    ],
  },
  {
    id: 'profitability',
    name: 'Profitability',
    description: 'Return ratios and margins',
    isExpanded: true,
    filters: [
      { key: 'roeMin', label: 'ROE Min %', type: 'number', category: 'profitability', min: -100, max: 100, step: 0.1 },
      { key: 'roeMax', label: 'ROE Max %', type: 'number', category: 'profitability', min: -100, max: 100, step: 0.1 },
      { key: 'roceMin', label: 'ROCE Min %', type: 'number', category: 'profitability', min: -100, max: 100, step: 0.1 },
      { key: 'roceMax', label: 'ROCE Max %', type: 'number', category: 'profitability', min: -100, max: 100, step: 0.1 },
      { key: 'profitMarginMin', label: 'PAT Margin Min %', type: 'number', category: 'profitability', min: -100, max: 100, step: 0.1 },
      { key: 'profitMarginMax', label: 'PAT Margin Max %', type: 'number', category: 'profitability', min: -100, max: 100, step: 0.1 },
      { key: 'operatingMarginMin', label: 'OPM Min %', type: 'number', category: 'profitability', min: -100, max: 100, step: 0.1 },
      { key: 'operatingMarginMax', label: 'OPM Max %', type: 'number', category: 'profitability', min: -100, max: 100, step: 0.1 },
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    description: 'Revenue and profit growth rates',
    isExpanded: true,
    filters: [
      { key: 'revenueGrowthYoyMin', label: 'Rev Gr YoY Min %', type: 'number', category: 'growth', min: -100, max: 1000, step: 0.1 },
      { key: 'revenueGrowthYoyMax', label: 'Rev Gr YoY Max %', type: 'number', category: 'growth', min: -100, max: 1000, step: 0.1 },
      { key: 'profitGrowthYoyMin', label: 'PAT Gr YoY Min %', type: 'number', category: 'growth', min: -100, max: 1000, step: 0.1 },
      { key: 'profitGrowthYoyMax', label: 'PAT Gr YoY Max %', type: 'number', category: 'growth', min: -100, max: 1000, step: 0.1 },
      { key: 'revenueGrowthQoQMin', label: 'Rev Gr QoQ Min %', type: 'number', category: 'growth', min: -100, max: 1000, step: 0.1 },
      { key: 'revenueGrowthQoQMax', label: 'Rev Gr QoQ Max %', type: 'number', category: 'growth', min: -100, max: 1000, step: 0.1 },
      { key: 'profitGrowthQoQMin', label: 'PAT Gr QoQ Min %', type: 'number', category: 'growth', min: -100, max: 1000, step: 0.1 },
      { key: 'profitGrowthQoQMax', label: 'PAT Gr QoQ Max %', type: 'number', category: 'growth', min: -100, max: 1000, step: 0.1 },
    ],
  },
  {
    id: 'financial_health',
    name: 'Financial Health',
    description: 'Leverage, liquidity and solvency ratios',
    isExpanded: false,
    filters: [
      { key: 'debtEquityMin', label: 'D/E Min', type: 'number', category: 'financial_health', min: 0, max: 50, step: 0.01 },
      { key: 'debtEquityMax', label: 'D/E Max', type: 'number', category: 'financial_health', min: 0, max: 50, step: 0.01 },
      { key: 'currentRatioMin', label: 'Current Ratio Min', type: 'number', category: 'financial_health', min: 0, max: 20, step: 0.01 },
      { key: 'currentRatioMax', label: 'Current Ratio Max', type: 'number', category: 'financial_health', min: 0, max: 20, step: 0.01 },
      { key: 'interestCoverageMin', label: 'Interest Coverage Min', type: 'number', category: 'financial_health', min: 0, max: 1000, step: 0.1 },
    ],
  },
  {
    id: 'dividends',
    name: 'Dividends',
    description: 'Dividend yield and payout ratios',
    isExpanded: false,
    filters: [
      { key: 'dividendYieldMin', label: 'Div Yield Min %', type: 'number', category: 'dividends', min: 0, max: 20, step: 0.01 },
      { key: 'dividendYieldMax', label: 'Div Yield Max %', type: 'number', category: 'dividends', min: 0, max: 20, step: 0.01 },
      { key: 'payoutRatioMin', label: 'Payout Ratio Min %', type: 'number', category: 'dividends', min: 0, max: 200, step: 1 },
      { key: 'payoutRatioMax', label: 'Payout Ratio Max %', type: 'number', category: 'dividends', min: 0, max: 200, step: 1 },
    ],
  },
  {
    id: 'technical',
    name: 'Technical',
    description: 'Technical indicators and price action',
    isExpanded: true,
    filters: [
      { key: 'rsiMin', label: 'RSI Min', type: 'number', category: 'technical', min: 0, max: 100, step: 1 },
      { key: 'rsiMax', label: 'RSI Max', type: 'number', category: 'technical', min: 0, max: 100, step: 1 },
      { key: 'aboveSma50', label: 'Above SMA 50', type: 'boolean', category: 'technical', trueLabel: 'Yes', falseLabel: 'No' },
      { key: 'belowSma50', label: 'Below SMA 50', type: 'boolean', category: 'technical', trueLabel: 'Yes', falseLabel: 'No' },
      { key: 'aboveSma200', label: 'Above SMA 200', type: 'boolean', category: 'technical', trueLabel: 'Yes', falseLabel: 'No' },
      { key: 'belowSma200', label: 'Below SMA 200', type: 'boolean', category: 'technical', trueLabel: 'Yes', falseLabel: 'No' },
      { key: 'macdSignal', label: 'MACD Signal', type: 'select', category: 'technical', options: [
        { value: 'bullish', label: 'Bullish' },
        { value: 'bearish', label: 'Bearish' },
        { value: 'neutral', label: 'Neutral' },
      ]},
      { key: 'bbPosition', label: 'BB Position', type: 'select', category: 'technical', options: [
        { value: 'upper', label: 'Upper Band' },
        { value: 'lower', label: 'Lower Band' },
        { value: 'middle', label: 'Middle' },
        { value: 'squeeze', label: 'Squeeze' },
      ]},
      { key: 'volumeRatioMin', label: 'Volume Ratio Min', type: 'number', category: 'technical', min: 0, max: 100, step: 0.1 },
    ],
  },
  {
    id: 'price_52w',
    name: '52-Week Range',
    description: 'Position relative to 52-week high/low',
    isExpanded: false,
    filters: [
      { key: 'near52wHigh', label: 'Near 52W High (5%)', type: 'boolean', category: 'price_52w', trueLabel: 'Yes', falseLabel: 'No' },
      { key: 'near52wLow', label: 'Near 52W Low (5%)', type: 'boolean', category: 'price_52w', trueLabel: 'Yes', falseLabel: 'No' },
      { key: 'from52wHighMin', label: '% From 52W High Min', type: 'number', category: 'price_52w', min: 0, max: 100, step: 0.1 },
      { key: 'from52wHighMax', label: '% From 52W High Max', type: 'number', category: 'price_52w', min: 0, max: 100, step: 0.1 },
      { key: 'from52wLowMin', label: '% From 52W Low Min', type: 'number', category: 'price_52w', min: 0, max: 100, step: 0.1 },
      { key: 'from52wLowMax', label: '% From 52W Low Max', type: 'number', category: 'price_52w', min: 0, max: 100, step: 0.1 },
    ],
  },
  {
    id: 'classification',
    name: 'Classification',
    description: 'Exchange, sector, industry and instrument type',
    isExpanded: true,
    filters: [
      { key: 'exchanges', label: 'Exchanges', type: 'multiselect', category: 'classification', options: [
        { value: 'NSE', label: 'NSE' },
        { value: 'BSE', label: 'BSE' },
      ]},
      { key: 'sectors', label: 'Sectors', type: 'multiselect', category: 'classification', options: [
        { value: 'IT', label: 'IT' },
        { value: 'Financial', label: 'Financial' },
        { value: 'Energy', label: 'Energy' },
        { value: 'Consumer', label: 'Consumer' },
        { value: 'Pharma', label: 'Pharma' },
        { value: 'Auto', label: 'Auto' },
        { value: 'FMCG', label: 'FMCG' },
        { value: 'Telecom', label: 'Telecom' },
        { value: 'Metal', label: 'Metal' },
        { value: 'Infrastructure', label: 'Infrastructure' },
        { value: 'Diversified', label: 'Diversified' },
      ]},
      { key: 'industries', label: 'Industries', type: 'multiselect', category: 'classification', options: [] },
      { key: 'instrumentTypes', label: 'Instrument Types', type: 'multiselect', category: 'classification', options: [
        { value: 'EQUITY', label: 'Equity' },
        { value: 'ETF', label: 'ETF' },
        { value: 'INDEX', label: 'Index' },
        { value: 'MF', label: 'Mutual Fund' },
      ]},
    ],
  },
  {
    id: 'market_cap',
    name: 'Market Cap',
    description: 'Market capitalization range',
    isExpanded: true,
    filters: [
      { key: 'marketCapMin', label: 'Min (₹Cr)', type: 'number', category: 'market_cap', min: 0, max: 1e7, step: 1 },
      { key: 'marketCapMax', label: 'Max (₹Cr)', type: 'number', category: 'market_cap', min: 0, max: 1e7, step: 1 },
    ],
  },
];

export default {
  SCREENER_COLUMNS,
  DEFAULT_FILTER_GROUPS,
};