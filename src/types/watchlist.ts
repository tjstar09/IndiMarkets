/**
 * Watchlist Type Definitions
 * Types for watchlist management, favorites, and related functionality
 */

import type { Exchange } from './stock';
import type { WatchlistColumn } from '../config/constants';

// ============================================
// WATCHLIST TYPES
// ============================================

export interface WatchlistItem {
  id: string;
  symbol: string;
  name: string;
  exchange: Exchange;
  addedAt: number;
  position: number;
  notes?: string;
  tags?: string[];
  alerts?: string[];          // Alert IDs associated with this item
  
  // Real-time data (populated when displayed)
  ltp?: number;
  change?: number;
  changePercent?: number;
  volume?: number;
  high?: number;
  low?: number;
  open?: number;
  prevClose?: number;
  oi?: number;
  lastUpdated?: number;
}

export interface Watchlist {
  id: string;
  name: string;
  description?: string;
  items: WatchlistItem[];
  isDefault: boolean;
  isPublic: boolean;
  createdAt: number;
  updatedAt: number;
  
  // Column customization
  columnOrder: WatchlistColumn[];
  visibleColumns: WatchlistColumn[];
  
  // Sorting
  sortBy?: WatchlistColumn;
  sortOrder?: 'asc' | 'desc';
  
  // Metadata
  tags?: string[];
  color?: string;
  icon?: string;
}

export interface WatchlistGroup {
  id: string;
  name: string;
  watchlistIds: string[];
  collapsed: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface WatchlistState {
  watchlists: Watchlist[];
  groups: WatchlistGroup[];
  activeWatchlistId: string | null;
  sidebarCollapsed: boolean;
  compactMode: boolean;
}

export interface WatchlistColumnConfig {
  key: WatchlistColumn;
  label: string;
  visible: boolean;
  width: number;
  minWidth: number;
  maxWidth: number;
  sortable: boolean;
  resizable: boolean;
  align: 'left' | 'center' | 'right';
  format?: (value: unknown, item: WatchlistItem) => string;
  render?: (item: WatchlistItem) => React.ReactNode;
}

// ============================================
// FAVORITES TYPES
// ============================================

export interface FavoriteStock {
  id: string;
  symbol: string;
  name: string;
  exchange: Exchange;
  addedAt: number;
  tags?: string[];
  notes?: string;
  color?: string;
  
  // Quick access data
  ltp?: number;
  changePercent?: number;
  lastUpdated?: number;
}

export interface FavoritesState {
  favorites: FavoriteStock[];
  maxFavorites: number;
  showInSidebar: boolean;
  showInHeader: boolean;
}

// ============================================
// WATCHLIST ACTIONS
// ============================================

export type WatchlistActionType = 
  | 'create' 
  | 'update' 
  | 'delete' 
  | 'duplicate' 
  | 'reorder' 
  | 'add_item' 
  | 'remove_item' 
  | 'update_item' 
  | 'reorder_items' 
  | 'import' 
  | 'export' 
  | 'set_default' 
  | 'set_columns';

export interface WatchlistAction {
  type: WatchlistActionType;
  watchlistId?: string;
  itemId?: string;
  data?: unknown;
  timestamp: number;
}

export interface WatchlistUndoState {
  past: WatchlistAction[];
  future: WatchlistAction[];
  maxHistory: number;
}

// ============================================
// IMPORT/EXPORT TYPES
// ============================================

export interface WatchlistExportData {
  version: string;
  exportedAt: number;
  watchlists: Omit<Watchlist, 'id' | 'createdAt' | 'updatedAt'>[];
  metadata: {
    totalWatchlists: number;
    totalItems: number;
    appVersion: string;
  };
}

export interface WatchlistImportResult {
  success: boolean;
  imported: number;
  skipped: number;
  errors: {
    watchlistName: string;
    error: string;
  }[];
  duplicates: string[];
}

export interface WatchlistImportOptions {
  skipDuplicates: boolean;
  mergeWithExisting: boolean;
  defaultNamePrefix?: string;
}

// ============================================
// REAL-TIME UPDATES
// ============================================

export interface WatchlistQuoteUpdate {
  symbol: string;
  exchange: Exchange;
  ltp: number;
  change: number;
  changePercent: number;
  volume: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  oi?: number;
  timestamp: number;
  flash?: 'up' | 'down' | 'none';
}

export interface WatchlistBulkUpdate {
  updates: WatchlistQuoteUpdate[];
  timestamp: number;
}

// ============================================
// DRAG AND DROP TYPES
// ============================================

export interface WatchlistDragItem {
  type: 'watchlist' | 'watchlist_item';
  watchlistId: string;
  itemId?: string;
  index: number;
}

export interface WatchlistDropTarget {
  type: 'watchlist' | 'watchlist_item' | 'new_watchlist';
  watchlistId?: string;
  index?: number;
}

// ============================================
// WATCHLIST TEMPLATES
// ============================================

export interface WatchlistTemplate {
  id: string;
  name: string;
  description: string;
  category: 'sector' | 'strategy' | 'index' | 'custom';
  items: Omit<WatchlistItem, 'id' | 'addedAt' | 'position'>[];
  tags: string[];
  isOfficial: boolean;
  createdAt: number;
}

export const DEFAULT_WATCHLIST_TEMPLATES: WatchlistTemplate[] = [
  {
    id: 'nifty50',
    name: 'Nifty 50',
    description: 'Top 50 companies by market cap on NSE',
    category: 'index',
    items: [
      { symbol: 'RELIANCE', name: 'Reliance Industries', exchange: 'NSE' },
      { symbol: 'TCS', name: 'Tata Consultancy Services', exchange: 'NSE' },
      { symbol: 'HDFCBANK', name: 'HDFC Bank', exchange: 'NSE' },
      { symbol: 'ICICIBANK', name: 'ICICI Bank', exchange: 'NSE' },
      { symbol: 'INFY', name: 'Infosys', exchange: 'NSE' },
      { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', exchange: 'NSE' },
      { symbol: 'ITC', name: 'ITC', exchange: 'NSE' },
      { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE' },
      { symbol: 'BHARTIARTL', name: 'Bharti Airtel', exchange: 'NSE' },
      { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', exchange: 'NSE' },
    ],
    tags: ['index', 'large-cap', 'nse'],
    isOfficial: true,
    createdAt: Date.now(),
  },
  {
    id: 'sensex30',
    name: 'Sensex 30',
    description: '30 companies comprising the BSE Sensex',
    category: 'index',
    items: [
      { symbol: 'RELIANCE', name: 'Reliance Industries', exchange: 'BSE' },
      { symbol: 'TCS', name: 'Tata Consultancy Services', exchange: 'BSE' },
      { symbol: 'HDFCBANK', name: 'HDFC Bank', exchange: 'BSE' },
      { symbol: 'ICICIBANK', name: 'ICICI Bank', exchange: 'BSE' },
      { symbol: 'INFY', name: 'Infosys', exchange: 'BSE' },
      { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', exchange: 'BSE' },
      { symbol: 'ITC', name: 'ITC', exchange: 'BSE' },
      { symbol: 'SBIN', name: 'State Bank of India', exchange: 'BSE' },
      { symbol: 'BHARTIARTL', name: 'Bharti Airtel', exchange: 'BSE' },
      { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', exchange: 'BSE' },
    ],
    tags: ['index', 'large-cap', 'bse'],
    isOfficial: true,
    createdAt: Date.now(),
  },
  {
    id: 'bank_nifty',
    name: 'Nifty Bank',
    description: 'Banking sector index constituents',
    category: 'sector',
    items: [
      { symbol: 'HDFCBANK', name: 'HDFC Bank', exchange: 'NSE' },
      { symbol: 'ICICIBANK', name: 'ICICI Bank', exchange: 'NSE' },
      { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', exchange: 'NSE' },
      { symbol: 'AXISBANK', name: 'Axis Bank', exchange: 'NSE' },
      { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE' },
      { symbol: 'INDUSINDBK', name: 'IndusInd Bank', exchange: 'NSE' },
      { symbol: 'BANKBARODA', name: 'Bank of Baroda', exchange: 'NSE' },
      { symbol: 'PNB', name: 'Punjab National Bank', exchange: 'NSE' },
      { symbol: 'FEDERALBNK', name: 'Federal Bank', exchange: 'NSE' },
      { symbol: 'IDFCFIRSTB', name: 'IDFC First Bank', exchange: 'NSE' },
    ],
    tags: ['sector', 'banking', 'nse'],
    isOfficial: true,
    createdAt: Date.now(),
  },
  {
    id: 'it_stocks',
    name: 'IT Sector Leaders',
    description: 'Top IT companies on NSE',
    category: 'sector',
    items: [
      { symbol: 'TCS', name: 'Tata Consultancy Services', exchange: 'NSE' },
      { symbol: 'INFY', name: 'Infosys', exchange: 'NSE' },
      { symbol: 'HCLTECH', name: 'HCL Technologies', exchange: 'NSE' },
      { symbol: 'WIPRO', name: 'Wipro', exchange: 'NSE' },
      { symbol: 'TECHM', name: 'Tech Mahindra', exchange: 'NSE' },
      { symbol: 'LTIM', name: 'LTIMindtree', exchange: 'NSE' },
      { symbol: 'MPHASIS', name: 'Mphasis', exchange: 'NSE' },
      { symbol: 'PERSISTENT', name: 'Persistent Systems', exchange: 'NSE' },
      { symbol: 'COFORGE', name: 'Coforge', exchange: 'NSE' },
      { symbol: 'LTTS', name: 'L&T Technology Services', exchange: 'NSE' },
    ],
    tags: ['sector', 'it', 'nse'],
    isOfficial: true,
    createdAt: Date.now(),
  },
];

// ============================================
// DEFAULT WATCHLISTS
// ============================================

export const DEFAULT_WATCHLISTS: Omit<Watchlist, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'My Portfolio',
    description: 'Personal portfolio tracking',
    items: [],
    isDefault: true,
    isPublic: false,
    columnOrder: ['symbol', 'name', 'ltp', 'change', 'change_pct', 'volume'],
    visibleColumns: ['symbol', 'name', 'ltp', 'change', 'change_pct', 'volume'],
    sortBy: 'change_pct',
    sortOrder: 'desc',
    tags: ['personal', 'portfolio'],
    color: '#007AFF',
    icon: 'briefcase',
  },
  {
    name: 'Day Trading',
    description: 'Stocks for intraday trading',
    items: [],
    isDefault: false,
    isPublic: false,
    columnOrder: ['symbol', 'name', 'ltp', 'change_pct', 'volume', 'high', 'low'],
    visibleColumns: ['symbol', 'name', 'ltp', 'change_pct', 'volume', 'high', 'low'],
    sortBy: 'volume',
    sortOrder: 'desc',
    tags: ['trading', 'intraday'],
    color: '#FF3D00',
    icon: 'zap',
  },
  {
    name: 'Long Term',
    description: 'Long-term investment picks',
    items: [],
    isDefault: false,
    isPublic: false,
    columnOrder: ['symbol', 'name', 'ltp', 'change_pct', 'pe', 'div_yield', 'market_cap'],
    visibleColumns: ['symbol', 'name', 'ltp', 'change_pct', 'pe', 'div_yield', 'market_cap'],
    sortBy: 'market_cap',
    sortOrder: 'desc',
    tags: ['investing', 'long-term'],
    color: '#00C853',
    icon: 'trending-up',
  },
];

// ============================================
// WATCHLIST SETTINGS
// ============================================

export interface WatchlistSettings {
  autoRefresh: boolean;
  refreshInterval: number;        // ms
  showPriceFlash: boolean;
  flashDuration: number;          // ms
  compactRows: boolean;
  showSparklines: boolean;
  enableDragDrop: boolean;
  confirmDelete: boolean;
  persistColumnWidths: boolean;
  maxItemsPerWatchlist: number;
  defaultColumns: WatchlistColumn[];
}

export const DEFAULT_WATCHLIST_SETTINGS: WatchlistSettings = {
  autoRefresh: true,
  refreshInterval: 30000,
  showPriceFlash: true,
  flashDuration: 300,
  compactRows: false,
  showSparklines: true,
  enableDragDrop: true,
  confirmDelete: true,
  persistColumnWidths: true,
  maxItemsPerWatchlist: 100,
  defaultColumns: ['symbol', 'name', 'ltp', 'change', 'change_pct', 'volume'],
};