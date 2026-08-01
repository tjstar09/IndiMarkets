/**
 * Dashboard Types
 * Type definitions for dashboard components and data
 */

import type { Exchange } from './stock';

// ============================================
// MARKET INDEX TYPES
// ============================================

export interface MarketIndex {
  symbol: string;
  name: string;
  exchange: Exchange;
  ltp: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  volume?: number;
  timestamp: number;
  sparkline?: number[];
  category: 'broad' | 'sectoral' | 'thematic' | 'strategy';
}

// ============================================
// STOCK QUOTE TYPES
// ============================================

export interface StockQuote {
  symbol: string;
  name: string;
  exchange: Exchange;
  ltp: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  volume: number;
  value?: number; // Turnover in crores
  oi?: number; // Open interest for derivatives
  oiChange?: number;
  timestamp: number;
  marketCap?: number;
  pe?: number;
  pb?: number;
  divYield?: number;
  week52High?: number;
  week52Low?: number;
  beta?: number;
  sector?: string;
  industry?: string;
}

// ============================================
// SECTOR PERFORMANCE TYPES
// ============================================

export interface SectorPerformance {
  sector: string;
  changePct: number;
  marketCap: number;
  advanceCount: number;
  declineCount: number;
  unchangedCount: number;
  topGainer: { symbol: string; changePct: number } | null;
  topLoser: { symbol: string; changePct: number } | null;
  stocksCount: number;
  timestamp: number;
}

// ============================================
// NEWS TYPES
// ============================================

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content?: string;
  url: string;
  source: string;
  sourceUrl?: string;
  author?: string;
  publishedAt: number;
  imageUrl?: string;
  symbols: string[];
  sectors: string[];
  categories: string[];
  sentiment: 'bullish' | 'bearish' | 'neutral';
  sentimentScore: number; // -1 to 1
  isBreaking: boolean;
  isPremium: boolean;
  language: string;
}

// ============================================
// IPO TYPES
// ============================================

export interface IPOEvent {
  id: string;
  symbol: string;
  name: string;
  exchange: Exchange;
  status: 'upcoming' | 'open' | 'closed' | 'listed' | 'cancelled';
  issueOpen: number;
  issueClose: number;
  listingDate?: number;
  priceBand: { min: number; max: number };
  issueSize: number; // in crores
  lotSize: number;
  freshIssue: number; // in crores
  offerForSale: number; // in crores
  registrar: string;
  leadManagers: string[];
  subscriptionData?: {
    qib: number;
    nii: number;
    retail: number;
    employee: number;
    total: number;
  };
  listingGain?: number;
  currentPrice?: number;
  sector: string;
  description: string;
  rhpUrl?: string;
  drhpUrl?: string;
}

// ============================================
// WIDGET TYPES
// ============================================

export type WidgetType = 
  | 'market-indices'
  | 'top-gainers'
  | 'top-losers'
  | 'most-active'
  | 'sector-performance'
  | 'latest-news'
  | 'market-news'
  | 'ipo-calendar'
  | 'watchlist-preview'
  | 'favorites'
  | 'heatmap'
  | 'ticker-tape'
  | 'market-sentiment'
  | 'hot-opportunities';

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  title: string;
  enabled: boolean;
  position: { x: number; y: number };
  size: { w: number; h: number };
  minSize?: { w: number; h: number };
  maxSize?: { w: number; h: number };
  config: Record<string, unknown>;
  order: number;
}

export interface DashboardLayout {
  columns: number;
  rowHeight: number;
  margin: [number, number];
  containerPadding: [number, number];
  compactType: 'vertical' | 'horizontal' | null;
  isDraggable: boolean;
  isResizable: boolean;
  isMirrored: boolean;
  useCssTransforms: boolean;
  breakpoints: { lg: number; md: number; sm: number; xs: number };
  cols: { lg: number; md: number; sm: number; xs: number };
}

// ============================================
// MARKET SENTIMENT
// ============================================

export interface MarketSentiment {
  bullish: number;
  bearish: number;
  neutral: number;
  fearGreedIndex: number; // 0-100
  vix: number;
  putCallRatio: number;
  advanceDeclineRatio: number;
  newHighsNewLows: number;
  timestamp: number;
}

// ============================================
// TICKER TAPE
// ============================================

export interface TickerTapeItem {
  symbol: string;
  name: string;
  ltp: number;
  change: number;
  changePct: number;
  color: 'green' | 'red' | 'gray';
}

// ============================================
// HOT OPPORTUNITIES
// ============================================

export interface HotOpportunity {
  symbol: string;
  name: string;
  exchange: Exchange;
  ltp: number;
  changePct: number;
  reason: string;
  confidence: 'high' | 'medium' | 'low';
  targetPrice?: number;
  stopLoss?: number;
  timeframe: 'intraday' | 'swing' | 'positional';
  sector: string;
  timestamp: number;
}

// ============================================
// WATCHLIST PREVIEW
// ============================================

export interface WatchlistPreviewItem {
  symbol: string;
  name: string;
  exchange: Exchange;
  ltp: number;
  change: number;
  changePct: number;
  volume: number;
}

// ============================================
// DASHBOARD CONFIG
// ============================================

export interface DashboardConfig {
  refreshInterval: number; // in milliseconds
  showTickerTape: boolean;
  tickerTapeSpeed: number;
  defaultWidgetSize: { w: number; h: number };
  maxWidgets: number;
  enableRealTime: boolean;
  realTimeSymbols: string[];
}