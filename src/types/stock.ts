/**
 * Stock Type Definitions
 * Core types for stock data, quotes, fundamentals, and historical data
 */

// ============================================
// BASIC STOCK TYPES
// ============================================

export type Exchange = 'NSE' | 'BSE';
export type Segment = 'EQ' | 'FO' | 'CD' | 'MCX';
export type InstrumentType = 'EQUITY' | 'FUTURE' | 'OPTION' | 'INDEX' | 'ETF' | 'MF';

export interface StockSymbol {
  symbol: string;
  name: string;
  exchange: Exchange;
  segment: Segment;
  instrumentType: InstrumentType;
  isin?: string;
  lotSize?: number;
  tickSize?: number;
}

// ============================================
// QUOTE TYPES
// ============================================

export interface Quote {
  symbol: string;
  exchange: Exchange;
  ltp: number;                    // Last Traded Price
  change: number;                 // Absolute change
  changePercent: number;          // Percentage change
  open: number;
  high: number;
  low: number;
  close: number;                  // Previous close
  volume: number;
  turnover: number;               // In rupees
  oi?: number;                    // Open Interest (for derivatives)
  oiChange?: number;              // OI change
  bidPrice?: number;
  bidSize?: number;
  askPrice?: number;
  askSize?: number;
  spread?: number;
  timestamp: number;              // Unix timestamp in milliseconds
  isMarketOpen: boolean;
}

export interface DepthLevel {
  price: number;
  quantity: number;
  orders?: number;
}

export interface MarketDepth {
  symbol: string;
  exchange: Exchange;
  bids: DepthLevel[];    // Top 5-20 bid levels
  asks: DepthLevel[];    // Top 5-20 ask levels
  timestamp: number;
}

export interface QuoteResponse {
  quotes: Quote[];
  timestamp: number;
}

// ============================================
// HISTORICAL DATA TYPES
// ============================================

export interface OHLCV {
  time: number;           // Unix timestamp (seconds) or ISO string
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  oi?: number;            // Open Interest for derivatives
  vwap?: number;          // Volume Weighted Average Price
}

export interface CandleData {
  symbol: string;
  exchange: Exchange;
  timeframe: string;
  candles: OHLCV[];
  timestamp: number;
}

export interface HistoricalDataParams {
  symbol: string;
  exchange: Exchange;
  timeframe: string;
  from: number | string;  // Unix timestamp or ISO date
  to: number | string;    // Unix timestamp or ISO date
  limit?: number;
}

// ============================================
// FUNDAMENTAL DATA TYPES
// ============================================

export interface Fundamentals {
  symbol: string;
  name: string;
  exchange: Exchange;
  sector: string;
  industry: string;
  marketCap: number;              // In crores
  enterpriseValue: number;        // In crores
  
  // Valuation Ratios
  peRatio: number;
  forwardPE?: number;
  pbRatio: number;
  psRatio?: number;
  pegRatio?: number;
  evEbitda?: number;
  
  // Profitability
  roe: number;                    // Return on Equity %
  roce: number;                   // Return on Capital Employed %
  roa?: number;                   // Return on Assets %
  profitMargin: number;           // Net Profit Margin %
  operatingMargin: number;
  grossMargin: number;
  
  // Growth
  revenueGrowthYoy: number;       // Year over Year %
  revenueGrowthQqoq: number;      // Quarter over Quarter %
  profitGrowthYoy: number;
  profitGrowthQqoq: number;
  
  // Financial Health
  debtToEquity: number;
  currentRatio: number;
  quickRatio: number;
  interestCoverage: number;
  
  // Per Share
  eps: number;                    // Earnings Per Share
  bookValuePerShare: number;
  dividendPerShare: number;
  dividendYield: number;          // %
  payoutRatio: number;            // %
  faceValue: number;
  
  // 52 Week
  high52Week: number;
  low52Week: number;
  high52WeekDate: string;
  low52WeekDate: string;
  fromHigh52Week: number;         // % from 52W high
  fromLow52Week: number;          // % from 52W low
  
  // Technical
  beta: number;
  sma50: number;
  sma200: number;
  avgVolume: number;              // Average daily volume
  
  // Corporate Actions
  exDividendDate?: string;
  recordDate?: string;
  dividendPayDate?: string;
  bonusRatio?: string;
  splitRatio?: string;
  
  // Metadata
  lastUpdated: number;
  source: string;
}

export interface FinancialStatement {
  symbol: string;
  period: 'annual' | 'quarterly';
  year: number;
  quarter?: number;
  revenue: number;
  operatingProfit: number;
  netProfit: number;
  eps: number;
  equity: number;
  reserves: number;
  borrowings: number;
  totalAssets: number;
  currentAssets: number;
  currentLiabilities: number;
  cashEquivalents: number;
  receivables: number;
  inventory: number;
  payables: number;
}

// ============================================
// INDEX TYPES
// ============================================

export interface IndexQuote {
  symbol: string;
  name: string;
  value: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  timestamp: number;
  components?: IndexComponent[];
}

export interface IndexComponent {
  symbol: string;
  name: string;
  weight: number;      // Weight in index %
  ltp: number;
  change: number;
  changePercent: number;
}

export interface SectorPerformance {
  sector: string;
  changePercent: number;
  marketCap: number;   // Total market cap in crores
  advanceCount: number;
  declineCount: number;
  unchangedCount: number;
  topGainer: { symbol: string; changePercent: number };
  topLoser: { symbol: string; changePercent: number };
}

// ============================================
// TECHNICAL ANALYSIS TYPES
// ============================================

export interface IndicatorValue {
  time: number;
  value: number | null;
}

export interface IndicatorSeries {
  name: string;
  values: IndicatorValue[];
  color?: string;
  pane: 'main' | 'separate';
  type: 'line' | 'histogram' | 'area';
  visible: boolean;
}

export interface TechnicalIndicators {
  symbol: string;
  timeframe: string;
  timestamp: number;
  
  // Trend
  sma?: { [period: number]: IndicatorValue[] };
  ema?: { [period: number]: IndicatorValue[] };
  wma?: IndicatorValue[];
  hma?: IndicatorValue[];
  vwap?: IndicatorValue[];
  
  // Momentum
  rsi?: IndicatorValue[];
  stoch?: { k: IndicatorValue[]; d: IndicatorValue[] };
  cci?: IndicatorValue[];
  mfi?: IndicatorValue[];
  williamsR?: IndicatorValue[];
  roc?: IndicatorValue[];
  macd?: { macd: IndicatorValue[]; signal: IndicatorValue[]; histogram: IndicatorValue[] };
  awesome?: IndicatorValue[];
  ultimate?: IndicatorValue[];
  
  // Volatility
  bb?: { upper: IndicatorValue[]; middle: IndicatorValue[]; lower: IndicatorValue[] };
  atr?: IndicatorValue[];
  kc?: { upper: IndicatorValue[]; middle: IndicatorValue[]; lower: IndicatorValue[] };
  donchian?: { upper: IndicatorValue[]; middle: IndicatorValue[]; lower: IndicatorValue[] };
  
  // Volume
  obv?: IndicatorValue[];
  volumeProfile?: { price: number; volume: number }[];
  ad?: IndicatorValue[];
  eom?: IndicatorValue[];
}

export interface TechnicalSignal {
  symbol: string;
  timestamp: number;
  type: 'BUY' | 'SELL' | 'HOLD';
  strength: 'STRONG' | 'MODERATE' | 'WEAK';
  reason: string;
  indicators: string[];
  confluenceScore: number;  // 0-100
  timeframe: string;
  price: number;
}

export interface SignalSummary {
  symbol: string;
  overallSignal: 'BUY' | 'SELL' | 'HOLD';
  strength: 'STRONG' | 'MODERATE' | 'WEAK';
  signals: TechnicalSignal[];
  lastUpdated: number;
}

// ============================================
// DRAWING TOOLS TYPES
// ============================================

export interface DrawingPoint {
  time: number;
  price: number;
}

export interface DrawingBase {
  id: string;
  type: string;
  points: DrawingPoint[];
  color: string;
  lineWidth: number;
  lineStyle: 'solid' | 'dashed' | 'dotted';
  visible: boolean;
  locked: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface TrendLineDrawing extends DrawingBase {
  type: 'trend_line' | 'ray' | 'horizontal_line' | 'vertical_line';
  extendLeft: boolean;
  extendRight: boolean;
  showPrice: boolean;
}

export interface FibonacciDrawing extends DrawingBase {
  type: 'fib_retracement' | 'fib_extension' | 'fib_time_zones' | 'fib_fan' | 'fib_arc';
  levels: { level: number; color: string; visible: boolean }[];
  reverse: boolean;
}

export interface ShapeDrawing extends DrawingBase {
  type: 'rectangle' | 'ellipse' | 'parallel_channel';
  fillColor?: string;
  fillOpacity?: number;
}

export interface TextDrawing extends DrawingBase {
  type: 'text' | 'note' | 'arrow';
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  backgroundColor?: string;
  borderColor?: string;
  anchor: DrawingPoint;
}

export type Drawing = TrendLineDrawing | FibonacciDrawing | ShapeDrawing | TextDrawing;

export interface DrawingsState {
  [symbol: string]: Drawing[];
}

// ============================================
// NEWS TYPES
// ============================================

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  content: string;
  url: string;
  imageUrl?: string;
  source: string;
  author?: string;
  publishedAt: number;        // Unix timestamp
  category: NewsCategory;
  symbols: string[];          // Related stock symbols
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  sentimentScore: number;     // -1 to 1
  language: string;
}

export type NewsCategory = 
  | 'markets' | 'earnings' | 'mergers' | 'ipo' 
  | 'economy' | 'policy' | 'global' | 'sectoral' 
  | 'technical' | 'fundamental' | 'commodity' | 'currency';

export interface NewsFilter {
  symbols?: string[];
  categories?: NewsCategory[];
  sentiment?: ('BULLISH' | 'BEARISH' | 'NEUTRAL')[];
  fromDate?: number;
  toDate?: number;
  sources?: string[];
  keywords?: string[];
  limit?: number;
  offset?: number;
}

export interface NewsResponse {
  articles: NewsArticle[];
  totalResults: number;
  hasMore: boolean;
  timestamp: number;
}

// ============================================
// WATCHLIST TYPES
// ============================================

export interface WatchlistItem {
  symbol: string;
  exchange: Exchange;
  addedAt: number;
  position: number;
  notes?: string;
  alerts?: string[];          // Alert IDs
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
  columnOrder: string[];      // Custom column order
  visibleColumns: string[];   // Visible columns
}

export interface WatchlistColumn {
  key: string;
  label: string;
  visible: boolean;
  width: number;
  sortable: boolean;
  align: 'left' | 'center' | 'right';
  format?: (value: unknown) => string;
}

// ============================================
// FAVORITES TYPES
// ============================================

export interface FavoriteStock {
  symbol: string;
  exchange: Exchange;
  addedAt: number;
  tags?: string[];
  notes?: string;
}

// ============================================
// SCREENER TYPES
// ============================================

export interface ScreenerFilter {
  // Market Cap
  marketCapMin?: number;      // In crores
  marketCapMax?: number;
  
  // Valuation
  peMin?: number;
  peMax?: number;
  pbMin?: number;
  pbMax?: number;
  psMin?: number;
  psMax?: number;
  evEbitdaMin?: number;
  evEbitdaMax?: number;
  
  // Profitability
  roeMin?: number;
  roeMax?: number;
  roceMin?: number;
  roceMax?: number;
  profitMarginMin?: number;
  profitMarginMax?: number;
  operatingMarginMin?: number;
  operatingMarginMax?: number;
  
  // Growth
  revenueGrowthYoyMin?: number;
  revenueGrowthYoyMax?: number;
  revenueGrowthQoQMin?: number;
  revenueGrowthQoQMax?: number;
  profitGrowthYoyMin?: number;
  profitGrowthYoyMax?: number;
  profitGrowthQoQMin?: number;
  profitGrowthQoQMax?: number;
  
  // Financial Health
  debtEquityMin?: number;
  debtEquityMax?: number;
  currentRatioMin?: number;
  currentRatioMax?: number;
  interestCoverageMin?: number;
  
  // Dividends
  dividendYieldMin?: number;
  dividendYieldMax?: number;
  payoutRatioMin?: number;
  payoutRatioMax?: number;
  
  // Technical
  rsiMin?: number;
  rsiMax?: number;
  aboveSma50?: boolean;
  belowSma50?: boolean;
  aboveSma200?: boolean;
  belowSma200?: boolean;
  macdSignal?: 'bullish' | 'bearish' | 'neutral';
  bbPosition?: 'upper' | 'lower' | 'middle' | 'squeeze';
  volumeRatioMin?: number;    // Current volume / avg volume
  
  // Price vs 52W
  near52wHigh?: boolean;      // Within 5% of 52W high
  near52wLow?: boolean;       // Within 5% of 52W low
  from52wHighMin?: number;    // % from 52W high
  from52wHighMax?: number;
  from52wLowMin?: number;
  from52wLowMax?: number;
  
  // Classification
  exchanges?: Exchange[];
  sectors?: string[];
  industries?: string[];
  instrumentTypes?: InstrumentType[];
  
  // Custom
  customFilters?: Record<string, unknown>;
}

export interface ScreenerResult {
  symbol: string;
  name: string;
  exchange: Exchange;
  sector: string;
  industry: string;
  marketCap: number;
  ltp: number;
  changePercent: number;
  volume: number;
  pe: number | null;
  pb: number | null;
  roe: number | null;
  roce: number | null;
  debtEquity: number | null;
  revenueGrowthYoy: number | null;
  profitGrowthYoy: number | null;
  dividendYield: number;
  rsi: number | null;
  macdSignal: string | null;
  ps: number | null;
  evEbitda: number | null;
  profitMargin: number | null;
  operatingMargin: number | null;
  currentRatio: number | null;
  interestCoverage: number | null;
  payoutRatio: number | null;
  week52High: number | null;
  week52Low: number | null;
  from52wHigh: number | null;
  from52wLow: number | null;
  volumeRatio: number | null;
  near52wHigh: boolean;
  near52wLow: boolean;
  aboveSma50: boolean | null;
  aboveSma200: boolean | null;
  matches: string[];
  score: number;
}

export interface ScreenerResponse {
  results: ScreenerResult[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  filters: ScreenerFilter;
  timestamp: number;
}

export interface ScreenerPreset {
  id: string;
  name: string;
  description: string;
  filters: ScreenerFilter;
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
}

// ============================================
// ALERT TYPES
// ============================================

export type AlertType = 
  | 'price_above' | 'price_below'
  | 'price_change_pct_above' | 'price_change_pct_below'
  | 'volume_above' | 'volume_below'
  | 'rsi_above' | 'rsi_below'
  | 'macd_crossover_bullish' | 'macd_crossover_bearish'
  | 'bb_squeeze' | 'bb_breakout_up' | 'bb_breakout_down'
  | 'sma_crossover_golden' | 'sma_crossover_death'
  | 'news_sentiment' | 'news_keyword'
  | 'earnings_announcement' | 'dividend_declaration'
  | 'custom';

export interface AlertCondition {
  type: AlertType;
  value?: number;
  secondaryValue?: number;
  timeframe?: string;
  parameters?: Record<string, unknown>;
}

export interface Alert {
  id: string;
  name: string;
  symbol: string;
  exchange: Exchange;
  condition: AlertCondition;
  isActive: boolean;
  triggered: boolean;
  triggeredAt?: number;
  triggeredValue?: number;
  message: string;
  notificationChannels: ('browser' | 'email' | 'webhook')[];
  createdAt: number;
  updatedAt: number;
  expiresAt?: number;
  tags?: string[];
}

export interface AlertTrigger {
  alertId: string;
  symbol: string;
  price: number;
  condition: AlertCondition;
  message: string;
  timestamp: number;
  acknowledged: boolean;
}

export interface AlertNotification {
  id: string;
  alertId: string;
  type: 'triggered' | 'expired' | 'error';
  title: string;
  message: string;
  read: boolean;
  createdAt: number;
}

// ============================================
// SIMULATION / PAPER TRADING TYPES
// ============================================

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'STOP_LOSS' | 'STOP_LIMIT';
export type OrderStatus = 'PENDING' | 'PARTIAL' | 'FILLED' | 'CANCELLED' | 'REJECTED' | 'EXPIRED';
export type TimeInForce = 'DAY' | 'IOC' | 'GTC' | 'GTD';

export interface SimulationOrder {
  id: string;
  symbol: string;
  exchange: Exchange;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number;              // Limit price
  triggerPrice?: number;       // Stop price
  timeInForce: TimeInForce;
  status: OrderStatus;
  filledQuantity: number;
  averageFillPrice: number;
  commission: number;
  gst: number;
  totalCharges: number;
  pnl?: number;                // For closed positions
  createdAt: number;
  updatedAt: number;
  executedAt?: number;
  note?: string;
  tags?: string[];
}

export interface SimulationPosition {
  symbol: string;
  exchange: Exchange;
  quantity: number;            // Positive for long, negative for short
  averagePrice: number;
  currentPrice: number;
  marketValue: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  realizedPnl: number;
  totalInvested: number;
  firstBuyDate: number;
  lastTradeDate: number;
  trades: SimulationOrder[];
}

export interface SimulationPortfolio {
  cash: number;
  initialCash: number;
  totalValue: number;
  totalInvested: number;
  totalPnl: number;
  totalPnlPercent: number;
  dayPnl: number;
  dayPnlPercent: number;
  positions: SimulationPosition[];
  orders: SimulationOrder[];
  trades: SimulationOrder[];   // Only filled orders
  updatedAt: number;
}

export interface SimulationMetrics {
  // Returns
  totalReturn: number;
  totalReturnPercent: number;
  annualizedReturn: number;
  
  // Risk
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  maxDrawdownPercent: number;
  volatility: number;
  beta: number;
  alpha: number;
  
  // Trade Stats
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number;
  expectancy: number;
  maxConsecutiveWins: number;
  maxConsecutiveLosses: number;
  
  // Holdings
  currentHoldings: number;
  sectorAllocation: { sector: string; value: number; percent: number }[];
  stockAllocation: { symbol: string; value: number; percent: number }[];
  
  // Benchmark Comparison
  benchmarkReturn: number;
  excessReturn: number;
  informationRatio: number;
  trackingError: number;
  
  // Time Period
  periodStart: number;
  periodEnd: number;
}

export interface TradeJournalEntry {
  id: string;
  orderId: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  pnl?: number;
  pnlPercent?: number;
  note: string;
  tags: string[];
  emotion?: 'confident' | 'anxious' | 'fomo' | 'revenge' | 'disciplined' | 'hesitant';
  setup?: string;
  outcome?: 'win' | 'loss' | 'breakeven';
  lessonsLearned?: string;
  createdAt: number;
  updatedAt: number;
}

export interface SimulationConfig {
  initialCash: number;
  brokeragePercent: number;      // e.g., 0.03 for 0.03%
  brokerageMin: number;          // Minimum brokerage per trade
  gstPercent: number;            // GST on brokerage (18%)
  sttPercent: number;            // Securities Transaction Tax
  stampDutyPercent: number;
  exchangeTxnChargesPercent: number;
  sebiChargesPercent: number;
  allowShortSell: boolean;
  allowMargin: boolean;
  marginMultiplier: number;
  speedMultiplier: number;       // For backtesting: 1x, 2x, 5x, 10x
  startDate?: number;
  endDate?: number;
}

// ============================================
// CHART TYPES
// ============================================

export interface ChartDataPoint {
  time: number | string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
  value?: number;              // For indicators
  color?: string;              // For volume bars
}

export interface ChartSeries {
  type: 'candlestick' | 'line' | 'area' | 'ohlc' | 'hollow' | 'baseline';
  data: ChartDataPoint[];
  color?: string;
  upColor?: string;
  downColor?: string;
  visible: boolean;
  priceScaleId?: string;
  paneId?: string;
}

export interface ChartMark {
  id: string;
  time: number | string;
  position: 'aboveBar' | 'belowBar' | 'inBar';
  color: string;
  shape: 'circle' | 'square' | 'arrowUp' | 'arrowDown' | 'flag';
  text?: string;
  size?: number;
}

export interface ChartTimeRange {
  from: number | string;
  to: number | string;
}

export interface ChartSettings {
  chartType: 'candlestick' | 'line' | 'area' | 'ohlc' | 'hollow' | 'baseline';
  timeframe: string;
  timezone: string;
  locale: string;
  
  // Appearance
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
  
  // Features
  crosshair: boolean;
  crosshairSync: boolean;
  rightPriceScale: boolean;
  leftPriceScale: boolean;
  timeScaleVisible: boolean;
  watermark?: string;
  
  // Indicators
  showVolume: boolean;
  volumeScale: 'percentage' | 'absolute';
  
  // Drawings
  drawingsEnabled: boolean;
  magnetEnabled: boolean;
  magnetStrength: number;
}

// ============================================
// IPO TYPES
// ============================================

export interface IPO {
  id: string;
  symbol: string;
  name: string;
  exchange: Exchange;
  issueSize: number;           // In crores
  issueType: 'book_built' | 'fixed_price';
  priceBand: { min: number; max: number };
  lotSize: number;
  minLots: number;
  maxLots: number;
  openDate: number;
  closeDate: number;
  listingDate?: number;
  registrar: string;
  status: 'upcoming' | 'open' | 'closed' | 'listed' | 'cancelled';
  subscriptionData?: {
    qib: number;
    nii: number;
    retail: number;
    employee?: number;
    total: number;
    updatedAt: number;
  };
  gmp?: number;                // Grey Market Premium
  gmpPercent?: number;
  listingGain?: number;        // % gain on listing
  basisOfAllotment?: {
    category: string;
    applications: number;
    allotmentRatio: string;
  }[];
  details?: string;
  rhpUrl?: string;
  drhpUrl?: string;
}

// ============================================
// CALCULATOR TYPES
// ============================================

export interface SIPInput {
  monthlyInvestment: number;
  expectedReturn: number;      // Annual % 
  timePeriod: number;          // Years
  stepUpPercent?: number;      // Annual step-up %
  stepUpFrequency?: 'yearly' | 'half-yearly';
  inflationRate?: number;      // Annual inflation %
}

export interface SIPResult {
  totalInvested: number;
  estimatedReturns: number;
  totalValue: number;
  yearlyBreakdown: {
    year: number;
    invested: number;
    returns: number;
    value: number;
  }[];
  inflationAdjusted?: {
    totalValue: number;
    purchasingPower: number;
  };
}

export interface LumpsumInput {
  initialInvestment: number;
  expectedReturn: number;      // Annual %
  timePeriod: number;          // Years
  inflationRate?: number;
}

export interface LumpsumResult {
  initialInvestment: number;
  estimatedReturns: number;
  totalValue: number;
  yearlyBreakdown: {
    year: number;
    value: number;
    returns: number;
  }[];
  inflationAdjusted?: {
    totalValue: number;
    purchasingPower: number;
  };
}

export interface ReturnsInput {
  investments: {
    amount: number;
    date: number;
  }[];
  currentValue: number;
  asOfDate?: number;
}

export interface ReturnsResult {
  absoluteReturn: number;
  absoluteReturnPercent: number;
  annualizedReturn: number;    // CAGR
  xirr: number;                // Extended IRR
  totalInvested: number;
  currentValue: number;
  profitLoss: number;
  holdingPeriodDays: number;
}

// ============================================
// USER / SETTINGS TYPES
// ============================================

export interface UserSettings {
  theme: 'dark' | 'light' | 'system';
  language: 'en' | 'hi';
  currency: 'INR' | 'USD';
  defaultExchange: Exchange;
  defaultTimeframe: string;
  defaultChartType: string;
  chartSettings: ChartSettings;
  watchlistColumns: WatchlistColumn[];
  notifications: {
    browser: boolean;
    email: boolean;
    sound: boolean;
    priceAlerts: boolean;
    newsAlerts: boolean;
    technicalAlerts: boolean;
  };
  trading: SimulationConfig;
  layout: {
    sidebarCollapsed: boolean;
    compactMode: boolean;
    showFavorites: boolean;
    showIndices: boolean;
  };
  keyboardShortcuts: Record<string, string>;
  dataRefreshInterval: number; // ms
  offlineModeEnabled: boolean;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  theme: 'dark',
  language: 'en',
  currency: 'INR',
  defaultExchange: 'NSE',
  defaultTimeframe: '1d',
  defaultChartType: 'candlestick',
  chartSettings: {} as ChartSettings,
  watchlistColumns: [],
  notifications: {
    browser: true,
    email: false,
    sound: true,
    priceAlerts: true,
    newsAlerts: true,
    technicalAlerts: true,
  },
  trading: {
    initialCash: 1000000,
    brokeragePercent: 0.03,
    brokerageMin: 20,
    gstPercent: 18,
    sttPercent: 0.1,
    stampDutyPercent: 0.015,
    exchangeTxnChargesPercent: 0.00345,
    sebiChargesPercent: 0.0001,
    allowShortSell: false,
    allowMargin: false,
    marginMultiplier: 1,
    speedMultiplier: 1,
  },
  layout: {
    sidebarCollapsed: false,
    compactMode: false,
    showFavorites: true,
    showIndices: true,
  },
  keyboardShortcuts: {},
  dataRefreshInterval: 30000,
  offlineModeEnabled: true,
};

// ============================================
// ERROR TYPES
// ============================================

export interface AppError {
  code: string;
  message: string;
  details?: unknown;
  timestamp: number;
  recoverable: boolean;
  retryable: boolean;
}

export interface ApiError extends AppError {
  status: number;
  endpoint: string;
  params?: Record<string, unknown>;
}

export interface ValidationError extends AppError {
  field: string;
  value: unknown;
  constraint: string;
}

// ============================================
// UTILITY TYPES
// ============================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type Nullable<T> = T | null;

export type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: AppError | null;
  lastUpdated: number | null;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type SortOrder = 'asc' | 'desc';

export interface SortConfig {
  key: string;
  order: SortOrder;
}

export interface FilterConfig {
  key: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin' | 'contains' | 'startsWith' | 'endsWith';
  value: unknown;
}