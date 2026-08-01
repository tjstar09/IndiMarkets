/**
 * Application Constants
 * Centralized configuration for timeframes, chart types, indicators, and more
 */

import type { DashboardLayout, DashboardWidget } from '../types/dashboard';
import type { NewsCategory } from '../types/news';

// ============================================
// TIMEFRAMES
// ============================================
export type Timeframe = 
  | '1m' | '5m' | '15m' | '30m' | '1h' | '4h' 
  | '1d' | '1w' | '1M' | '1y' | 'all';

export const TIMEFRAMES: { value: Timeframe; label: string; interval: string }[] = [
  { value: '1m', label: '1m', interval: '1min' },
  { value: '5m', label: '5m', interval: '5min' },
  { value: '15m', label: '15m', interval: '15min' },
  { value: '30m', label: '30m', interval: '30min' },
  { value: '1h', label: '1H', interval: '1h' },
  { value: '4h', label: '4H', interval: '4h' },
  { value: '1d', label: '1D', interval: '1day' },
  { value: '1w', label: '1W', interval: '1week' },
  { value: '1M', label: '1M', interval: '1month' },
  { value: '1y', label: '1Y', interval: '1year' },
  { value: 'all', label: 'ALL', interval: 'all' },
];

export const INTRADAY_TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '30m', '1h', '4h'];
export const DAILY_TIMEFRAMES: Timeframe[] = ['1d', '1w', '1M', '1y', 'all'];

export const DEFAULT_TIMEFRAME: Timeframe = '1d';

// Timeframe to milliseconds mapping
export const TIMEFRAME_MS: Record<Timeframe, number> = {
  '1m': 60 * 1000,
  '5m': 5 * 60 * 1000,
  '15m': 15 * 60 * 1000,
  '30m': 30 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '4h': 4 * 60 * 60 * 1000,
  '1d': 24 * 60 * 60 * 1000,
  '1w': 7 * 24 * 60 * 60 * 1000,
  '1M': 30 * 24 * 60 * 60 * 1000,
  '1y': 365 * 24 * 60 * 60 * 1000,
  'all': 0,
};

// ============================================
// CHART TYPES
// ============================================
export type ChartType = 'candle' | 'line' | 'ohlc' | 'area' | 'hollow' | 'baseline';

export const CHART_TYPES: { value: ChartType; label: string; icon: string }[] = [
  { value: 'candle', label: 'Candlestick', icon: 'candlestick' },
  { value: 'line', label: 'Line', icon: 'line-chart' },
  { value: 'ohlc', label: 'OHLC', icon: 'ohlc' },
  { value: 'area', label: 'Area', icon: 'area-chart' },
  { value: 'hollow', label: 'Hollow Candle', icon: 'hollow-candle' },
  { value: 'baseline', label: 'Baseline', icon: 'baseline' },
];

export const DEFAULT_CHART_TYPE: ChartType = 'candle';

// ============================================
// INDIAN MARKET INDICES
// ============================================
export interface IndexInfo {
  symbol: string;
  name: string;
  exchange: 'NSE' | 'BSE';
  category: 'broad' | 'sectoral' | 'thematic' | 'strategy';
}

export const INDIAN_INDICES: IndexInfo[] = [
  // Broad Market Indices
  { symbol: 'NIFTY 50', name: 'Nifty 50', exchange: 'NSE', category: 'broad' },
  { symbol: 'NIFTY NEXT 50', name: 'Nifty Next 50', exchange: 'NSE', category: 'broad' },
  { symbol: 'NIFTY 100', name: 'Nifty 100', exchange: 'NSE', category: 'broad' },
  { symbol: 'NIFTY 200', name: 'Nifty 200', exchange: 'NSE', category: 'broad' },
  { symbol: 'NIFTY 500', name: 'Nifty 500', exchange: 'NSE', category: 'broad' },
  { symbol: 'NIFTY MIDCAP 50', name: 'Nifty Midcap 50', exchange: 'NSE', category: 'broad' },
  { symbol: 'NIFTY MIDCAP 100', name: 'Nifty Midcap 100', exchange: 'NSE', category: 'broad' },
  { symbol: 'NIFTY SMALLCAP 50', name: 'Nifty Smallcap 50', exchange: 'NSE', category: 'broad' },
  { symbol: 'NIFTY SMALLCAP 100', name: 'Nifty Smallcap 100', exchange: 'NSE', category: 'broad' },
  { symbol: 'SENSEX', name: 'S&P BSE Sensex', exchange: 'BSE', category: 'broad' },
  { symbol: 'BSE 100', name: 'S&P BSE 100', exchange: 'BSE', category: 'broad' },
  { symbol: 'BSE 200', name: 'S&P BSE 200', exchange: 'BSE', category: 'broad' },
  { symbol: 'BSE 500', name: 'S&P BSE 500', exchange: 'BSE', category: 'broad' },
  { symbol: 'BSE MIDCAP', name: 'S&P BSE MidCap', exchange: 'BSE', category: 'broad' },
  { symbol: 'BSE SMALLCAP', name: 'S&P BSE SmallCap', exchange: 'BSE', category: 'broad' },

  // Sectoral Indices (NSE)
  { symbol: 'NIFTY BANK', name: 'Nifty Bank', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY IT', name: 'Nifty IT', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY PHARMA', name: 'Nifty Pharma', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY FMCG', name: 'Nifty FMCG', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY AUTO', name: 'Nifty Auto', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY METAL', name: 'Nifty Metal', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY REALTY', name: 'Nifty Realty', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY ENERGY', name: 'Nifty Energy', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY INFRA', name: 'Nifty Infrastructure', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY MEDIA', name: 'Nifty Media', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY PSU BANK', name: 'Nifty PSU Bank', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY PRIVATE BANK', name: 'Nifty Private Bank', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY FINANCIAL SERVICES', name: 'Nifty Financial Services', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY CONSUMER DURABLES', name: 'Nifty Consumer Durables', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY HEALTHCARE', name: 'Nifty Healthcare', exchange: 'NSE', category: 'sectoral' },
  { symbol: 'NIFTY OIL & GAS', name: 'Nifty Oil & Gas', exchange: 'NSE', category: 'sectoral' },

  // Sectoral Indices (BSE)
  { symbol: 'BSE BANKEX', name: 'S&P BSE Bankex', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE IT', name: 'S&P BSE IT', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE FMCG', name: 'S&P BSE FMCG', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE AUTO', name: 'S&P BSE Auto', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE METAL', name: 'S&P BSE Metal', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE REALTY', name: 'S&P BSE Realty', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE POWER', name: 'S&P BSE Power', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE OIL & GAS', name: 'S&P BSE Oil & Gas', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE HEALTHCARE', name: 'S&P BSE Healthcare', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE CONSUMER DURABLES', name: 'S&P BSE Consumer Durables', exchange: 'BSE', category: 'sectoral' },
  { symbol: 'BSE CAPITAL GOODS', name: 'S&P BSE Capital Goods', exchange: 'BSE', category: 'sectoral' },
];

// Popular NSE stocks for batch fetching (gainers/losers)
export const POPULAR_STOCKS = [
  'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK',
  'HINDUNILVR', 'ITC', 'SBIN', 'BHARTIARTL', 'KOTAKBANK',
  'LT', 'AXISBANK', 'ASIANPAINT', 'MARUTI', 'SUNPHARMA',
  'TITAN', 'ULTRACEMCO', 'NESTLEIND', 'WIPRO', 'TECHM',
  'BAJFINANCE', 'TATAMOTORS', 'NTPC', 'POWERGRID', 'ONGC',
  'ADANIENT', 'TATASTEEL', 'HCLTECH', 'BAJAJFINSV', 'DRREDDY',
];

// Default indices to show in dashboard
export const DEFAULT_DASHBOARD_INDICES = [
  'NIFTY 50',
  'NIFTY BANK',
  'NIFTY IT',
  'NIFTY PHARMA',
  'NIFTY AUTO',
  'NIFTY FMCG',
  'NIFTY METAL',
  'SENSEX',
  'BSE BANKEX',
  'NIFTY MIDCAP 100',
  'NIFTY SMALLCAP 100',
];

// ============================================
// TECHNICAL INDICATORS
// ============================================
export type IndicatorType = 
  | 'sma' | 'ema' | 'wma' | 'hma' | 'vwap'
  | 'rsi' | 'stoch' | 'cci' | 'mfi' | 'williams_r' | 'roc' | 'macd' | 'awesome' | 'ultimate'
  | 'bb' | 'atr' | 'kc' | 'donchian'
  | 'obv' | 'volume_profile' | 'ad' | 'eom';

export interface IndicatorConfig {
  id: IndicatorType;
  name: string;
  category: 'trend' | 'momentum' | 'volatility' | 'volume';
  defaultParams: Record<string, number>;
  paramSchema: Record<string, { type: 'number' | 'select'; min?: number; max?: number; step?: number; options?: number[]; label: string }>;
  pane: 'main' | 'separate';
  description: string;
}

export const INDICATORS: IndicatorConfig[] = [
  // Trend Indicators
  {
    id: 'sma',
    name: 'Simple Moving Average (SMA)',
    category: 'trend',
    defaultParams: { period: 20 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 500, step: 1, label: 'Period' },
    },
    pane: 'main',
    description: 'Average price over specified period',
  },
  {
    id: 'ema',
    name: 'Exponential Moving Average (EMA)',
    category: 'trend',
    defaultParams: { period: 20 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 500, step: 1, label: 'Period' },
    },
    pane: 'main',
    description: 'Weighted average giving more importance to recent prices',
  },
  {
    id: 'wma',
    name: 'Weighted Moving Average (WMA)',
    category: 'trend',
    defaultParams: { period: 20 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 500, step: 1, label: 'Period' },
    },
    pane: 'main',
    description: 'Linearly weighted moving average',
  },
  {
    id: 'hma',
    name: 'Hull Moving Average (HMA)',
    category: 'trend',
    defaultParams: { period: 20 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 500, step: 1, label: 'Period' },
    },
    pane: 'main',
    description: 'Fast and smooth moving average with reduced lag',
  },
  {
    id: 'vwap',
    name: 'Volume Weighted Average Price (VWAP)',
    category: 'trend',
    defaultParams: {},
    paramSchema: {},
    pane: 'main',
    description: 'Volume-weighted average price for intraday',
  },

  // Momentum Indicators
  {
    id: 'rsi',
    name: 'Relative Strength Index (RSI)',
    category: 'momentum',
    defaultParams: { period: 14 },
    paramSchema: {
      period: { type: 'number', min: 2, max: 100, step: 1, label: 'Period' },
    },
    pane: 'separate',
    description: 'Momentum oscillator measuring speed and change of price movements',
  },
  {
    id: 'stoch',
    name: 'Stochastic Oscillator',
    category: 'momentum',
    defaultParams: { kPeriod: 14, dPeriod: 3, smooth: 3 },
    paramSchema: {
      kPeriod: { type: 'number', min: 1, max: 100, step: 1, label: 'K Period' },
      dPeriod: { type: 'number', min: 1, max: 100, step: 1, label: 'D Period' },
      smooth: { type: 'number', min: 1, max: 100, step: 1, label: 'Smoothing' },
    },
    pane: 'separate',
    description: 'Compares closing price to price range over period',
  },
  {
    id: 'cci',
    name: 'Commodity Channel Index (CCI)',
    category: 'momentum',
    defaultParams: { period: 20 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 100, step: 1, label: 'Period' },
    },
    pane: 'separate',
    description: 'Identifies cyclical trends in commodities, equities, and currencies',
  },
  {
    id: 'mfi',
    name: 'Money Flow Index (MFI)',
    category: 'momentum',
    defaultParams: { period: 14 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 100, step: 1, label: 'Period' },
    },
    pane: 'separate',
    description: 'Volume-weighted RSI',
  },
  {
    id: 'williams_r',
    name: 'Williams %R',
    category: 'momentum',
    defaultParams: { period: 14 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 100, step: 1, label: 'Period' },
    },
    pane: 'separate',
    description: 'Momentum indicator measuring overbought/oversold levels',
  },
  {
    id: 'roc',
    name: 'Rate of Change (ROC)',
    category: 'momentum',
    defaultParams: { period: 12 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 100, step: 1, label: 'Period' },
    },
    pane: 'separate',
    description: 'Percentage change in price over specified period',
  },
  {
    id: 'macd',
    name: 'Moving Average Convergence Divergence (MACD)',
    category: 'momentum',
    defaultParams: { fast: 12, slow: 26, signal: 9 },
    paramSchema: {
      fast: { type: 'number', min: 1, max: 100, step: 1, label: 'Fast Period' },
      slow: { type: 'number', min: 1, max: 100, step: 1, label: 'Slow Period' },
      signal: { type: 'number', min: 1, max: 100, step: 1, label: 'Signal Period' },
    },
    pane: 'separate',
    description: 'Trend-following momentum indicator',
  },
  {
    id: 'awesome',
    name: 'Awesome Oscillator',
    category: 'momentum',
    defaultParams: { fast: 5, slow: 34 },
    paramSchema: {
      fast: { type: 'number', min: 1, max: 100, step: 1, label: 'Fast Period' },
      slow: { type: 'number', min: 1, max: 100, step: 1, label: 'Slow Period' },
    },
    pane: 'separate',
    description: 'Market momentum indicator using median prices',
  },
  {
    id: 'ultimate',
    name: 'Ultimate Oscillator',
    category: 'momentum',
    defaultParams: { period1: 7, period2: 14, period3: 28 },
    paramSchema: {
      period1: { type: 'number', min: 1, max: 50, step: 1, label: 'Period 1' },
      period2: { type: 'number', min: 1, max: 50, step: 1, label: 'Period 2' },
      period3: { type: 'number', min: 1, max: 50, step: 1, label: 'Period 3' },
    },
    pane: 'separate',
    description: 'Combines three timeframes to reduce false signals',
  },

  // Volatility Indicators
  {
    id: 'bb',
    name: 'Bollinger Bands',
    category: 'volatility',
    defaultParams: { period: 20, stdDev: 2 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 100, step: 1, label: 'Period' },
      stdDev: { type: 'number', min: 0.5, max: 4, step: 0.1, label: 'Std Deviation' },
    },
    pane: 'main',
    description: 'Volatility bands placed above and below a moving average',
  },
  {
    id: 'atr',
    name: 'Average True Range (ATR)',
    category: 'volatility',
    defaultParams: { period: 14 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 100, step: 1, label: 'Period' },
    },
    pane: 'separate',
    description: 'Measures market volatility',
  },
  {
    id: 'kc',
    name: 'Keltner Channels',
    category: 'volatility',
    defaultParams: { period: 20, multiplier: 2 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 100, step: 1, label: 'Period' },
      multiplier: { type: 'number', min: 0.5, max: 4, step: 0.1, label: 'Multiplier' },
    },
    pane: 'main',
    description: 'Volatility-based envelopes set above and below an EMA',
  },
  {
    id: 'donchian',
    name: 'Donchian Channels',
    category: 'volatility',
    defaultParams: { period: 20 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 100, step: 1, label: 'Period' },
    },
    pane: 'main',
    description: 'Channel formed by highest high and lowest low over period',
  },

  // Volume Indicators
  {
    id: 'obv',
    name: 'On-Balance Volume (OBV)',
    category: 'volume',
    defaultParams: {},
    paramSchema: {},
    pane: 'separate',
    description: 'Cumulative volume indicator relating volume to price change',
  },
  {
    id: 'volume_profile',
    name: 'Volume Profile',
    category: 'volume',
    defaultParams: { bucketSize: 50 },
    paramSchema: {
      bucketSize: { type: 'number', min: 10, max: 500, step: 10, label: 'Bucket Size' },
    },
    pane: 'separate',
    description: 'Volume distribution at price levels',
  },
  {
    id: 'ad',
    name: 'Accumulation/Distribution (A/D)',
    category: 'volume',
    defaultParams: {},
    paramSchema: {},
    pane: 'separate',
    description: 'Cumulative indicator using volume and price to assess accumulation',
  },
  {
    id: 'eom',
    name: 'Ease of Movement (EOM)',
    category: 'volume',
    defaultParams: { period: 14 },
    paramSchema: {
      period: { type: 'number', min: 1, max: 100, step: 1, label: 'Period' },
    },
    pane: 'separate',
    description: 'Relationship between price change and volume',
  },
];

// Default indicators shown on chart
export const DEFAULT_MAIN_INDICATORS: IndicatorType[] = ['sma', 'ema'];
export const DEFAULT_SEPARATE_INDICATORS: IndicatorType[] = ['rsi', 'macd'];

// ============================================
// DRAWING TOOLS
// ============================================
export type DrawingToolType = 
  | 'cursor' | 'trend_line' | 'horizontal_line' | 'vertical_line' | 'ray' | 'parallel_channel'
  | 'fib_retracement' | 'fib_extension' | 'fib_time_zones' | 'fib_fan' | 'fib_arc'
  | 'rectangle' | 'ellipse' | 'text' | 'arrow' | 'note';

export interface DrawingTool {
  type: DrawingToolType;
  name: string;
  icon: string;
  cursor: string;
  shortcut?: string;
}

export const DRAWING_TOOLS: DrawingTool[] = [
  { type: 'cursor', name: 'Cursor', icon: 'mouse-pointer', cursor: 'default', shortcut: 'V' },
  { type: 'trend_line', name: 'Trend Line', icon: 'trending-up', cursor: 'crosshair', shortcut: 'T' },
  { type: 'horizontal_line', name: 'Horizontal Line', icon: 'minus', cursor: 'crosshair', shortcut: 'H' },
  { type: 'vertical_line', name: 'Vertical Line', icon: 'pipe', cursor: 'crosshair', shortcut: 'Shift+H' },
  { type: 'ray', name: 'Ray', icon: 'arrow-right', cursor: 'crosshair', shortcut: 'R' },
  { type: 'parallel_channel', name: 'Parallel Channel', icon: 'git-branch', cursor: 'crosshair', shortcut: 'P' },
  { type: 'fib_retracement', name: 'Fib Retracement', icon: 'percent', cursor: 'crosshair', shortcut: 'F' },
  { type: 'fib_extension', name: 'Fib Extension', icon: 'expand', cursor: 'crosshair', shortcut: 'Shift+F' },
  { type: 'fib_time_zones', name: 'Fib Time Zones', icon: 'clock', cursor: 'crosshair' },
  { type: 'fib_fan', name: 'Fib Fan', icon: 'fan', cursor: 'crosshair' },
  { type: 'fib_arc', name: 'Fib Arc', icon: 'arc', cursor: 'crosshair' },
  { type: 'rectangle', name: 'Rectangle', icon: 'square', cursor: 'crosshair', shortcut: 'R' },
  { type: 'ellipse', name: 'Ellipse', icon: 'circle', cursor: 'crosshair', shortcut: 'E' },
  { type: 'text', name: 'Text Annotation', icon: 'type', cursor: 'text', shortcut: 'X' },
  { type: 'arrow', name: 'Arrow', icon: 'arrow-up-right', cursor: 'crosshair', shortcut: 'A' },
  { type: 'note', name: 'Note', icon: 'sticky-note', cursor: 'text', shortcut: 'N' },
];

// ============================================
// WATCHLIST COLUMNS
// ============================================
export type WatchlistColumn = 
  | 'symbol' | 'name' | 'ltp' | 'change' | 'change_pct' | 'volume' 
  | 'oi' | 'high' | 'low' | 'open' | 'prev_close' | 'pe' | 'pb' | 'market_cap' 
  | '52w_high' | '52w_low' | 'div_yield' | 'beta' | 'sector';

export const WATCHLIST_COLUMNS: { key: WatchlistColumn; label: string; defaultVisible: boolean; width: string }[] = [
  { key: 'symbol', label: 'Symbol', defaultVisible: true, width: '100px' },
  { key: 'name', label: 'Company', defaultVisible: true, width: '180px' },
  { key: 'ltp', label: 'LTP', defaultVisible: true, width: '90px' },
  { key: 'change', label: 'Change (₹)', defaultVisible: true, width: '100px' },
  { key: 'change_pct', label: 'Change (%)', defaultVisible: true, width: '100px' },
  { key: 'volume', label: 'Volume', defaultVisible: true, width: '100px' },
  { key: 'oi', label: 'OI', defaultVisible: false, width: '90px' },
  { key: 'high', label: 'High', defaultVisible: false, width: '90px' },
  { key: 'low', label: 'Low', defaultVisible: false, width: '90px' },
  { key: 'open', label: 'Open', defaultVisible: false, width: '90px' },
  { key: 'prev_close', label: 'Prev Close', defaultVisible: false, width: '90px' },
  { key: 'pe', label: 'P/E', defaultVisible: false, width: '80px' },
  { key: 'pb', label: 'P/B', defaultVisible: false, width: '80px' },
  { key: 'market_cap', label: 'Mkt Cap', defaultVisible: false, width: '100px' },
  { key: '52w_high', label: '52W High', defaultVisible: false, width: '90px' },
  { key: '52w_low', label: '52W Low', defaultVisible: false, width: '90px' },
  { key: 'div_yield', label: 'Div Yield %', defaultVisible: false, width: '90px' },
  { key: 'beta', label: 'Beta', defaultVisible: false, width: '70px' },
  { key: 'sector', label: 'Sector', defaultVisible: false, width: '120px' },
];

export const DEFAULT_VISIBLE_COLUMNS: WatchlistColumn[] = [
  'symbol', 'name', 'ltp', 'change', 'change_pct', 'volume',
];

// ============================================
// SCREENER PRESETS
// ============================================
export interface ScreenerPreset {
  id: string;
  name: string;
  description: string;
  filters: Record<string, unknown>;
}

export const SCREENER_PRESETS: ScreenerPreset[] = [
  {
    id: 'high_roe',
    name: 'High ROE Stocks',
    description: 'Companies with ROE > 20% and consistent profitability',
    filters: { roe_min: 20, profit_growth_min: 10, market_cap_min: 500 },
  },
  {
    id: 'value_picks',
    name: 'Value Picks',
    description: 'Low P/E, low P/B with decent dividends',
    filters: { pe_max: 15, pb_max: 2, div_yield_min: 1.5, market_cap_min: 1000 },
  },
  {
    id: 'growth_stocks',
    name: 'Growth Stocks',
    description: 'High revenue and profit growth',
    filters: { revenue_growth_min: 20, profit_growth_min: 20, market_cap_min: 500 },
  },
  {
    id: 'dividend_aristocrats',
    name: 'Dividend Aristocrats',
    description: 'Consistent dividend payers with growing dividends',
    filters: { div_yield_min: 2, div_growth_min: 5, profit_growth_min: 5 },
  },
  {
    id: 'small_cap_gems',
    name: 'Small Cap Gems',
    description: 'Small caps with strong fundamentals',
    filters: { market_cap_max: 5000, roe_min: 15, debt_equity_max: 0.5, profit_growth_min: 15 },
  },
  {
    id: 'turnaround',
    name: 'Turnaround Candidates',
    description: 'Stocks near 52-week low with improving fundamentals',
    filters: { near_52w_low: true, profit_growth_min: 10, revenue_growth_min: 5 },
  },
  {
    id: 'momentum',
    name: 'Momentum Plays',
    description: 'Strong technical momentum with volume confirmation',
    filters: { rsi_min: 50, rsi_max: 70, volume_spike: true, above_sma_50: true },
  },
  {
    id: 'quality',
    name: 'Quality Compounding',
    description: 'High ROCE, low debt, consistent growth',
    filters: { roce_min: 20, debt_equity_max: 0.3, profit_growth_min: 10, revenue_growth_min: 10 },
  },
];

// ============================================
// MARKET HOURS (IST)
// ============================================
export const MARKET_HOURS = {
  preOpen: { start: '09:00', end: '09:15' },
  normal: { start: '09:15', end: '15:30' },
  postClose: { start: '15:40', end: '16:00' },
  timezone: 'Asia/Kolkata',
};

export const TRADING_DAYS = [1, 2, 3, 4, 5]; // Monday-Friday

// ============================================
// CURRENCY FORMATTING
// ============================================
export const CURRENCY_FORMATS = {
  INR: { locale: 'en-IN', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 },
  INR_COMPACT: { locale: 'en-IN', currency: 'INR', notation: 'compact', compactDisplay: 'short' },
  USD: { locale: 'en-US', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 },
  PERCENT: { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 },
  NUMBER: { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  NUMBER_COMPACT: { notation: 'compact', compactDisplay: 'short' },
};

// Indian number formatting (Lakhs, Crores)
export const INDIAN_NUMBER_FORMAT = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const INDIAN_COMPACT_FORMAT = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  compactDisplay: 'short',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

// ============================================
// CHART SETTINGS
// ============================================
export interface ChartSettings {
  // Chart type and timeframe
  chartType: ChartType;
  timeframe: Timeframe;
  timezone: string;
  locale: string;
  
  // Colors
  backgroundColor: string;
  gridColor: string;
  textColor: string;
  candleUpColor: string;
  candleDownColor: string;
  borderUpColor: string;
  borderDownColor: string;
  wickUpColor: string;
  wickDownColor: string;
  volumeUpColor: string;
  volumeDownColor: string;
  
  // Crosshair
  crosshair: boolean;
  crosshairSync: boolean;
  
  // Price scales
  rightPriceScale: boolean;
  leftPriceScale: boolean;
  
  // Time scale
  timeScaleVisible: boolean;
  
  // Watermark
  watermark: string;
  
  // Volume
  showVolume: boolean;
  volumeScale: 'percentage' | 'absolute';
  
  // Drawings
  drawingsEnabled: boolean;
  magnetEnabled: boolean;
  magnetStrength: number;
  
  // Price scale mode
  priceScaleMode: 'normal' | 'log' | 'percentage';
  autoScale: boolean;
  scaleMargins: { top: number; bottom: number };
  
  // Time scale details
  rightOffset: number;
  barSpacing: number;
  fixLeftEdge: boolean;
  fixRightEdge: boolean;
  lockVisibleTimeRangeOnResize: boolean;
  rightBarStaysOnScroll: boolean;
  
  // Theme
  theme: 'dark' | 'light';
  customColors?: Partial<ChartColors>;
  
  // Indicators
  showIndicatorLabels: boolean;
  showIndicatorValues: boolean;
  
  // Drawings
  showDrawingLabels: boolean;
  snapToPrice: boolean;
  snapToTime: boolean;
  
  // Grid
  showGrid: boolean;
  showCrosshair: boolean;
  crosshairMode: 'normal' | 'magnet';
}

// ============================================
// CHART COLORS TYPE
// ============================================
export interface ChartColors {
  background: string;
  grid: string;
  text: string;
  candleUp: string;
  candleDown: string;
  borderUp: string;
  borderDown: string;
  wickUp: string;
  wickDown: string;
  volumeUp: string;
  volumeDown: string;
  crosshair: string;
  crosshairLabelBg: string;
  crosshairLabelText: string;
  priceLine: string;
  indicatorColors: string[];
}

// ============================================
// DEFAULT CHART SETTINGS
// ============================================
export const DEFAULT_CHART_SETTINGS: ChartSettings = {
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

// ============================================
// DEFAULT CHART COLORS
// ============================================
export const DEFAULT_CHART_COLORS: ChartColors = {
  background: '#0B0E11',
  grid: 'rgba(139, 145, 154, 0.1)',
  text: '#8B919A',
  candleUp: '#00C853',
  candleDown: '#FF3D00',
  borderUp: '#00C853',
  borderDown: '#FF3D00',
  wickUp: '#00C853',
  wickDown: '#FF3D00',
  volumeUp: 'rgba(0, 200, 83, 0.5)',
  volumeDown: 'rgba(255, 61, 0, 0.5)',
  crosshair: 'rgba(139, 145, 154, 0.5)',
  crosshairLabelBg: '#15191E',
  crosshairLabelText: '#D1D4DC',
  priceLine: '#007AFF',
  indicatorColors: ['#007AFF', '#FFC107', '#FF3D00', '#00C853', '#9C27B0', '#FF9800', '#00BCD4', '#E91E63'],
};

// ============================================
// COLORS (Legacy - for backward compatibility)
// ============================================
export const CHART_COLORS: Record<string, string> = {
  up: '#00C853',
  down: '#FF3D00',
  unchanged: '#8B919A',
  volumeUp: 'rgba(0, 200, 83, 0.5)',
  volumeDown: 'rgba(255, 61, 0, 0.5)',
  grid: 'rgba(139, 145, 154, 0.1)',
  text: '#8B919A',
  crosshair: 'rgba(139, 145, 154, 0.5)',
};

// ============================================
// STORAGE KEYS
// ============================================
export const STORAGE_KEYS = {
  theme: 'indimarkets_theme',
  watchlists: 'indimarkets_watchlists',
  favorites: 'indimarkets_favorites',
  chartPreferences: 'indimarkets_chart_prefs',
  drawings: 'indimarkets_drawings_',
  alerts: 'indimarkets_alerts',
  simulation: 'indimarkets_simulation',
  settings: 'indimarkets_settings',
  recentSearches: 'indimarkets_recent_searches',
  screenerPresets: 'indimarkets_screener_presets',
  lastVisited: 'indimarkets_last_visited',
} as const;

// ============================================
// API ENDPOINTS
// ============================================
export const API_ENDPOINTS = {
  // Stock Data
  quote: '/api/stock/quote',
  quotes: '/api/stock/quotes',
  history: '/api/stock/history',
  fundamentals: '/api/stock/fundamentals',
  search: '/api/stock/search',
  
  // Indices
  indices: '/api/indices',
  
  // News
  news: '/api/news',
  stockNews: '/api/news/stock',
  
  // Screener
  screener: '/api/screener',
  screenerPresets: '/api/screener/presets',
  
  // Simulation
  simulation: '/api/simulation',
  simulationTrades: '/api/simulation/trades',
  simulationPortfolio: '/api/simulation/portfolio',
  
  // Alerts
  alerts: '/api/alerts',
  
  // IPO
  ipo: '/api/ipo',
  
  // Calculators
  sipCalculator: '/api/calculators/sip',
  returnsCalculator: '/api/calculators/returns',
  
  // Heatmap
  heatmap: '/api/heatmap',
  sectorHeatmap: '/api/heatmap/sector',
  
  // WebSocket
  wsQuotes: '/ws/quotes',
} as const;

// ============================================
// WEBSOCKET EVENTS
// ============================================
export const WS_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  SUBSCRIBE: 'subscribe',
  UNSUBSCRIBE: 'unsubscribe',
  QUOTE_UPDATE: 'quote_update',
  NEWS_UPDATE: 'news_update',
  ALERT_TRIGGERED: 'alert_triggered',
  ERROR: 'error',
} as const;

// ============================================
// ALERT TYPES
// ============================================
export type AlertType = 
  | 'price_above' | 'price_below' | 'price_change_pct_above' | 'price_change_pct_below'
  | 'volume_above' | 'volume_spike'
  | 'rsi_above' | 'rsi_below' | 'macd_crossover_bullish' | 'macd_crossover_bearish'
  | 'bb_squeeze' | 'bb_breakout_up' | 'bb_breakout_down'
  | 'sma_crossover_golden' | 'sma_crossover_death'
  | 'news_sentiment' | 'news_keyword' | 'earnings_announcement' | 'dividend_declaration';

// ============================================
// ORDER TYPES
// ============================================
export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'STOP_LOSS' | 'STOP_LIMIT';
export type OrderStatus = 'PENDING' | 'PARTIAL' | 'FILLED' | 'CANCELLED' | 'REJECTED' | 'EXPIRED';
export type TimeInForce = 'DAY' | 'IOC' | 'GTC' | 'GTD';

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
export const KEYBOARD_SHORTCUTS = {
  commandPalette: 'Mod+K',
  toggleTheme: 'Mod+D',
  toggleSidebar: 'Mod+B',
  shortcutsHelp: 'Mod+/',
  goToDashboard: 'Mod+1',
  goToWatchlist: 'Mod+2',
  goToScreener: 'Mod+3',
  goToSimulation: 'Mod+4',
  goToHeatmap: 'Mod+5',
  searchStock: 'Mod+Shift+S',
  newWatchlist: 'Mod+N',
  quickBuy: 'Mod+B',
  quickSell: 'Mod+S',
} as const;

// ============================================
// ANIMATION DURATIONS
// ============================================
export const ANIMATION_DURATIONS = {
  fast: 150,
  normal: 200,
  slow: 300,
  priceFlash: 300,
  toast: 4000,
} as const;

// ============================================
// PAGINATION
// ============================================
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// ============================================
// DEBOUNCE DELAYS
// ============================================
export const DEBOUNCE_DELAYS = {
  search: 300,
  input: 150,
  resize: 100,
  scroll: 50,
} as const;

// ============================================
// CACHE KEYS
// ============================================
export const CACHE_KEYS = {
  quote: (symbol: string) => `quote_${symbol}`,
  history: (symbol: string, timeframe: string) => `history_${symbol}_${timeframe}`,
  fundamentals: (symbol: string) => `fundamentals_${symbol}`,
  news: (symbol?: string) => symbol ? `news_${symbol}` : 'news_general',
  indices: 'indices_all',
  sectors: 'sectors_all',
  screener: (filters: string) => `screener_${filters}`,
} as const;

// Re-export types from stock.ts for convenience
export type { Exchange, Segment, InstrumentType } from '../types/stock';

// ============================================
// DASHBOARD WIDGETS & LAYOUT
// ============================================

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayout = {
  columns: 12,
  rowHeight: 60,
  margin: [8, 8],
  containerPadding: [8, 8],
  compactType: 'vertical',
  isDraggable: true,
  isResizable: true,
  isMirrored: false,
  useCssTransforms: true,
  breakpoints: { lg: 1200, md: 996, sm: 768, xs: 480 },
  cols: { lg: 12, md: 10, sm: 6, xs: 4 },
};

export const DEFAULT_WIDGETS: DashboardWidget[] = [
  {
    id: 'market-indices',
    type: 'market-indices',
    title: 'Market Indices',
    enabled: true,
    position: { x: 0, y: 0 },
    size: { w: 12, h: 2 },
    config: { showSparkline: true, maxItems: 12 },
    order: 0,
  },
  {
    id: 'ticker-tape',
    type: 'ticker-tape',
    title: 'Live Ticker',
    enabled: true,
    position: { x: 0, y: 2 },
    size: { w: 12, h: 1 },
    config: { speed: 50, showChange: true },
    order: 1,
  },
  {
    id: 'top-gainers',
    type: 'top-gainers',
    title: 'Top Gainers',
    enabled: true,
    position: { x: 0, y: 3 },
    size: { w: 6, h: 4 },
    config: { limit: 10, showVolume: true },
    order: 2,
  },
  {
    id: 'top-losers',
    type: 'top-losers',
    title: 'Top Losers',
    enabled: true,
    position: { x: 6, y: 3 },
    size: { w: 6, h: 4 },
    config: { limit: 10, showVolume: true },
    order: 3,
  },
  {
    id: 'most-active',
    type: 'most-active',
    title: 'Most Active',
    enabled: true,
    position: { x: 0, y: 7 },
    size: { w: 6, h: 4 },
    config: { limit: 10, showValue: true },
    order: 4,
  },
  {
    id: 'sector-performance',
    type: 'sector-performance',
    title: 'Sector Performance',
    enabled: true,
    position: { x: 6, y: 7 },
    size: { w: 6, h: 4 },
    config: { showAdvanceDecline: true },
    order: 5,
  },
  {
    id: 'latest-news',
    type: 'latest-news',
    title: 'Latest News',
    enabled: true,
    position: { x: 0, y: 11 },
    size: { w: 8, h: 5 },
    config: { limit: 10, showImages: true },
    order: 6,
  },
  {
    id: 'ipo-calendar',
    type: 'ipo-calendar',
    title: 'IPO Calendar',
    enabled: true,
    position: { x: 8, y: 11 },
    size: { w: 4, h: 5 },
    config: { limit: 5, showStatus: true },
    order: 7,
  },
  {
    id: 'watchlist-preview',
    type: 'watchlist-preview',
    title: 'My Watchlist',
    enabled: true,
    position: { x: 0, y: 16 },
    size: { w: 6, h: 4 },
    config: { limit: 5, watchlistId: 'default' },
    order: 8,
  },
  {
    id: 'favorites',
    type: 'favorites',
    title: 'Favorites',
    enabled: true,
    position: { x: 6, y: 16 },
    size: { w: 6, h: 4 },
    config: { limit: 5 },
    order: 9,
  },
];

// ============================================
// NEWS CATEGORIES & SOURCES
// ============================================

export const NEWS_CATEGORIES: NewsCategory[] = [
  'markets',
  'earnings',
  'mergers',
  'ipo',
  'economy',
  'policy',
  'global',
  'sectoral',
  'technical',
  'fundamental',
  'commodity',
  'currency',
];

export const NEWS_SOURCES = [
  'Moneycontrol',
  'Economic Times',
  'Business Standard',
  'LiveMint',
  'Financial Express',
  'Bloomberg Quint',
  'CNBC TV18',
  'Zee Business',
  'Reuters',
  'Bloomberg',
  'Yahoo Finance',
  'Investing.com',
  'TradingView',
  'NSE India',
  'BSE India',
  'SEBI',
  'RBI',
];

// ============================================
// EXPORT HELPERS
// ============================================

export default {
  TIMEFRAMES,
  CHART_TYPES,
  INDIAN_INDICES,
  DEFAULT_DASHBOARD_INDICES,
  INDICATORS,
  DRAWING_TOOLS,
  WATCHLIST_COLUMNS,
  SCREENER_PRESETS,
  MARKET_HOURS,
  CURRENCY_FORMATS,
  CHART_COLORS,
  STORAGE_KEYS,
  API_ENDPOINTS,
  WS_EVENTS,
  KEYBOARD_SHORTCUTS,
  ANIMATION_DURATIONS,
  DEFAULT_PAGE_SIZE,
  DEBOUNCE_DELAYS,
  CACHE_KEYS,
  DEFAULT_DASHBOARD_LAYOUT,
  DEFAULT_WIDGETS,
  NEWS_CATEGORIES,
  NEWS_SOURCES,
};
