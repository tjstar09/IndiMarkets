/**
 * API Type Definitions
 * Types for API requests, responses, and error handling
 */

// ============================================
// HTTP TYPES
// ============================================

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export interface RequestConfig {
  method: HttpMethod;
  url: string;
  params?: Record<string, unknown>;
  data?: unknown;
  headers?: Record<string, string>;
  timeout?: number;
  withCredentials?: boolean;
  responseType?: 'json' | 'text' | 'blob' | 'arraybuffer' | 'stream';
  signal?: AbortSignal;
  retry?: number;
  retryDelay?: number;
  validateStatus?: (status: number) => boolean;
}

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  config: RequestConfig;
  request?: XMLHttpRequest | unknown;
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
  statusText: string;
  config: RequestConfig;
  response?: ApiResponse;
  request?: XMLHttpRequest | unknown;
  isAxiosError: boolean;
  toJSON: () => object;
}

// ============================================
// PAGINATION
// ============================================

export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  meta?: Record<string, unknown>;
}

// ============================================
// FILTERING & SORTING
// ============================================

export type FilterOperator = 
  | 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte'
  | 'in' | 'nin' | 'contains' | 'startsWith' | 'endsWith'
  | 'between' | 'isNull' | 'isNotNull';

export interface FilterCondition {
  field: string;
  operator: FilterOperator;
  value: unknown;
}

export interface SortCondition {
  field: string;
  order: 'asc' | 'desc';
}

export interface QueryParams extends PaginationParams {
  filters?: FilterCondition[];
  sorts?: SortCondition[];
  search?: string;
  fields?: string[];
  include?: string[];
}

// ============================================
// STOCK API TYPES
// ============================================

export interface QuoteRequest {
  symbols: string[];
  exchange?: string;
}

export interface QuoteResponse {
  quotes: import('./stock').Quote[];
  timestamp: number;
  source: string;
}

export interface HistoricalDataRequest {
  symbol: string;
  exchange: string;
  timeframe: string;
  from: number | string;
  to: number | string;
  limit?: number;
  adjusted?: boolean;
}

export interface HistoricalDataResponse {
  symbol: string;
  exchange: string;
  timeframe: string;
  candles: import('./stock').OHLCV[];
  timestamp: number;
  source: string;
  hasMore: boolean;
}

export interface FundamentalsRequest {
  symbol: string;
  exchange: string;
}

export interface FundamentalsResponse {
  fundamentals: import('./stock').Fundamentals;
  timestamp: number;
  source: string;
}

export interface SearchRequest {
  query: string;
  exchange?: string;
  limit?: number;
  instrumentType?: string;
}

export interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  instrumentType: string;
  isin?: string;
  sector?: string;
}

export interface SearchResponse {
  results: SearchResult[];
  timestamp: number;
}

export interface IndicesResponse {
  indices: import('./stock').IndexQuote[];
  timestamp: number;
}

export interface SectorPerformanceResponse {
  sectors: import('./stock').SectorPerformance[];
  timestamp: number;
}

export interface MarketDepthRequest {
  symbol: string;
  exchange: string;
  depth?: number;  // Number of levels
}

export interface MarketDepthResponse {
  depth: import('./stock').MarketDepth;
  timestamp: number;
}

// ============================================
// NEWS API TYPES
// ============================================

export interface NewsRequest {
  symbols?: string[];
  categories?: string[];
  sentiment?: string[];
  fromDate?: number;
  toDate?: number;
  sources?: string[];
  keywords?: string[];
  limit?: number;
  offset?: number;
  sortBy?: 'publishedAt' | 'relevance' | 'sentiment';
  sortOrder?: 'asc' | 'desc';
}

export interface NewsResponse {
  articles: import('./news').NewsArticle[];
  totalResults: number;
  hasMore: boolean;
  timestamp: number;
  filters: import('./news').NewsFilter;
}

export interface NewsSourcesResponse {
  sources: import('./news').NewsSource[];
  timestamp: number;
}

export interface NewsSentimentRequest {
  symbols?: string[];
  fromDate?: number;
  toDate?: number;
}

export interface NewsSentimentResponse {
  sentiments: import('./news').NewsSentimentSummary[];
  sectorSentiments: import('./news').SectorSentiment[];
  overallSentiment: import('./news').NewsSentiment;
  overallScore: number;
  timestamp: number;
}

// ============================================
// SCREENER API TYPES
// ============================================

export interface ScreenerRequest {
  filters: import('./stock').ScreenerFilter;
  pagination?: PaginationParams;
  sorts?: SortCondition[];
}

export interface ScreenerResponse {
  results: import('./screener').ScreenerResult[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  filters: import('./stock').ScreenerFilter;
  timestamp: number;
}

export interface ScreenerPresetsResponse {
  presets: import('./screener').ScreenerPreset[];
  timestamp: number;
}

// ============================================
// SIMULATION API TYPES
// ============================================

export interface SimulationPortfolioRequest {
  portfolioId?: string;
}

export interface SimulationPortfolioResponse {
  portfolio: import('./simulation').SimulationPortfolio;
  timestamp: number;
}

export interface SimulationTradeRequest {
  symbol: string;
  exchange: string;
  side: 'BUY' | 'SELL';
  type: 'MARKET' | 'LIMIT' | 'STOP_LOSS' | 'STOP_LIMIT';
  quantity: number;
  price?: number;
  triggerPrice?: number;
  timeInForce: 'DAY' | 'IOC' | 'GTC' | 'GTD';
  portfolioId?: string;
  note?: string;
}

export interface SimulationTradeResponse {
  order: import('./simulation').SimulationOrder;
  portfolio: import('./simulation').SimulationPortfolio;
  timestamp: number;
}

export interface SimulationOrdersRequest {
  portfolioId?: string;
  status?: string[];
  symbol?: string;
  limit?: number;
  offset?: number;
}

export interface SimulationOrdersResponse {
  orders: import('./simulation').SimulationOrder[];
  totalCount: number;
  timestamp: number;
}

export interface SimulationMetricsRequest {
  portfolioId?: string;
  periodStart?: number;
  periodEnd?: number;
  benchmark?: string;
}

export interface SimulationMetricsResponse {
  metrics: import('./simulation').SimulationMetrics;
  timestamp: number;
}

export interface SimulationJournalRequest {
  portfolioId?: string;
  filters?: import('./simulation').JournalFilters;
  pagination?: PaginationParams;
}

export interface SimulationJournalResponse {
  entries: import('./simulation').TradeJournalEntry[];
  totalCount: number;
  timestamp: number;
}

export interface BacktestRequest {
  config: import('./simulation').BacktestConfig;
}

export interface BacktestResponse {
  result: import('./simulation').BacktestResult;
  timestamp: number;
}

// ============================================
// ALERTS API TYPES
// ============================================

export interface AlertsRequest {
  symbol?: string;
  isActive?: boolean;
  triggered?: boolean;
  pagination?: PaginationParams;
}

export interface AlertsResponse {
  alerts: import('./alert').Alert[];
  totalCount: number;
  timestamp: number;
}

export interface CreateAlertRequest {
  name: string;
  symbol: string;
  exchange: string;
  condition: import('./alert').AlertCondition;
  isActive: boolean;
  channels: ('browser' | 'email' | 'webhook' | 'sound')[];
  webhookUrl?: string;
  emailAddresses?: string[];
  cooldownMinutes: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  expiresAt?: number;
  tags?: string[];
}

export interface UpdateAlertRequest {
  name?: string;
  condition?: import('./alert').AlertCondition;
  isActive?: boolean;
  channels?: ('browser' | 'email' | 'webhook' | 'sound')[];
  webhookUrl?: string;
  emailAddresses?: string[];
  cooldownMinutes?: number;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  expiresAt?: number;
  tags?: string[];
}

export interface AlertRulesResponse {
  rules: import('./alert').AlertRule[];
  timestamp: number;
}

export interface TriggerAlertRequest {
  alertId: string;
  acknowledged: boolean;
}

// ============================================
// IPO API TYPES
// ============================================

export interface IPORequest {
  status?: string[];
  fromDate?: number;
  toDate?: number;
  pagination?: PaginationParams;
}

export interface IPOResponse {
  ipos: import('./stock').IPO[];
  totalCount: number;
  timestamp: number;
}

// ============================================
// CALCULATOR API TYPES
// ============================================

export interface SIPCalculateRequest {
  monthlyInvestment: number;
  expectedReturn: number;
  timePeriod: number;
  stepUpPercent?: number;
  stepUpFrequency?: 'yearly' | 'half-yearly';
  inflationRate?: number;
}

export interface SIPCalculateResponse {
  result: import('./stock').SIPResult;
  timestamp: number;
}

export interface LumpsumCalculateRequest {
  initialInvestment: number;
  expectedReturn: number;
  timePeriod: number;
  inflationRate?: number;
}

export interface LumpsumCalculateResponse {
  result: import('./stock').LumpsumResult;
  timestamp: number;
}

export interface ReturnsCalculateRequest {
  investments: { amount: number; date: number }[];
  currentValue: number;
  asOfDate?: number;
}

export interface ReturnsCalculateResponse {
  result: import('./stock').ReturnsResult;
  timestamp: number;
}

// ============================================
// HEATMAP API TYPES
// ============================================

export interface HeatmapRequest {
  index?: string;
  sector?: string;
}

export interface HeatmapResponse {
  data: import('./chart').HeatmapData;
  timestamp: number;
}

export interface SectorHeatmapResponse {
  sectors: import('./chart').SectorHeatmapData[];
  timestamp: number;
}

// ============================================
// WATCHLIST API TYPES
// ============================================

export interface WatchlistsResponse {
  watchlists: import('./watchlist').Watchlist[];
  timestamp: number;
}

export interface CreateWatchlistRequest {
  name: string;
  description?: string;
  items?: import('./watchlist').WatchlistItem[];
  isDefault?: boolean;
  isPublic?: boolean;
  columnOrder?: string[];
  visibleColumns?: string[];
  tags?: string[];
  color?: string;
  icon?: string;
}

export interface UpdateWatchlistRequest {
  name?: string;
  description?: string;
  isDefault?: boolean;
  isPublic?: boolean;
  columnOrder?: string[];
  visibleColumns?: string[];
  tags?: string[];
  color?: string;
  icon?: string;
}

export interface WatchlistItemsRequest {
  watchlistId: string;
  items: Omit<import('./watchlist').WatchlistItem, 'id' | 'addedAt' | 'position'>[];
}

export interface ReorderWatchlistItemsRequest {
  watchlistId: string;
  itemIds: string[];
}

// ============================================
// FAVORITES API TYPES
// ============================================

export interface FavoritesResponse {
  favorites: import('./watchlist').FavoriteStock[];
  timestamp: number;
}

export interface AddFavoriteRequest {
  symbol: string;
  exchange: string;
  tags?: string[];
  notes?: string;
  color?: string;
}

export interface UpdateFavoriteRequest {
  tags?: string[];
  notes?: string;
  color?: string;
}

// ============================================
// USER SETTINGS API TYPES
// ============================================

export interface UserSettingsResponse {
  settings: import('./stock').UserSettings;
  timestamp: number;
}

export interface UpdateUserSettingsRequest {
  settings: Partial<import('./stock').UserSettings>;
}

// ============================================
// AUTH API TYPES (if needed)
// ============================================

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: {
    id: string;
    username: string;
    email: string;
    roles: string[];
    createdAt: number;
  };
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

// ============================================
// WEBSOCKET TYPES
// ============================================

export interface WebSocketMessage<T = unknown> {
  type: string;
  payload: T;
  timestamp: number;
  requestId?: string;
}

export interface WebSocketSubscription {
  channel: string;
  params?: Record<string, unknown>;
}

export interface WebSocketUnsubscription {
  channel: string;
  params?: Record<string, unknown>;
}

export interface QuoteSubscription {
  symbols: string[];
  exchange?: string;
}

export interface QuoteUpdateMessage {
  type: 'quote_update';
  payload: import('./stock').Quote;
}

export interface NewsUpdateMessage {
  type: 'news_update';
  payload: import('./news').NewsArticle;
}

export interface AlertTriggeredMessage {
  type: 'alert_triggered';
  payload: import('./alert').AlertTrigger;
}

export interface ConnectionStatusMessage {
  type: 'connection_status';
  payload: {
    connected: boolean;
    reason?: string;
    reconnecting?: boolean;
  };
}

export interface ErrorMessage {
  type: 'error';
  payload: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// ============================================
// RATE LIMITING
// ============================================

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

export interface RateLimitError extends ApiError {
  code: 'RATE_LIMIT_EXCEEDED';
  retryAfter: number;
  limit: number;
  remaining: 0;
}

// ============================================
// CACHING
// ============================================

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  key: string;
}

export interface CacheConfig {
  ttl: number;           // Time to live in ms
  maxSize?: number;      // Max entries
  staleWhileRevalidate?: number;  // Serve stale while fetching fresh
}

// ============================================
// RETRY CONFIG
// ============================================

export interface RetryConfig {
  retries: number;
  delay: number;
  backoff: 'fixed' | 'exponential' | 'linear';
  maxDelay: number;
  retryCondition?: (error: ApiError) => boolean;
}

// ============================================
// API CLIENT CONFIG
// ============================================

export interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
  withCredentials: boolean;
  retry: RetryConfig;
  rateLimit: RateLimitInfo;
  cache: CacheConfig;
  interceptors: {
    request: Array<(config: RequestConfig) => RequestConfig | Promise<RequestConfig>>;
    response: Array<(response: ApiResponse) => ApiResponse | Promise<ApiResponse>>;
    error: Array<(error: ApiError) => ApiError | Promise<ApiError>>;
  };
}

// ============================================
// EXPORT DEFAULT
// ============================================

// Type-only exports - no default export needed
// These types are already exported individually above
