/**
 * Type Definitions - Main Export
 * Re-exports all type definitions for easy importing
 * 
 * Note: stock.ts is the primary source of truth for most domain types.
 * Other modules import from stock.ts to avoid duplication.
 */

// Stock Types - Core domain types (primary source of truth)
export * from './stock';

// Chart Types - Only types NOT in stock.ts
export type { 
  ChartOptions,
  LayoutOptions,
  GridOptions,
  VertLinesOptions,
  HorzLinesOptions,
  PriceScaleOptions,
  TimeScaleOptions,
  CrosshairOptions,
  CrosshairLineOptions,
  LocalizationOptions,
  HandleScrollOptions,
  HandleScaleOptions,
  SeriesOptions,
  CandlestickSeriesOptions,
  LineSeriesOptions,
  AreaSeriesOptions,
  HistogramSeriesOptions,
  AnySeriesOptions,
  TimeData,
  OHLCData,
  SingleValueData,
  VolumeData,
  HistogramData,
  WhitespaceData,
  ChartData,
  MarkData,
  PriceLineOptions,
  PriceLine,
  SeriesMarker,
  DrawingPrimitive,
  ChartPoint,
  DrawingStyle,
  TrendLineDrawing,
  FibonacciDrawing,
  FibonacciLevel,
  ShapeDrawing,
  TextDrawing,
  Drawing,
  IndicatorPane,
  IndicatorInstance,
  IndicatorStyle,
  IndicatorOutput,
  ChartState,
  SeriesData,
  TimeRange,
  ChartEventMap,
  ChartClickEvent,
  CrosshairMoveEvent,
  TimeScaleChangeEvent,
  PriceScaleChangeEvent,
  DrawingCreatedEvent,
  DrawingModifiedEvent,
  DrawingDeletedEvent,
  DrawingSelectedEvent,
  IndicatorAddedEvent,
  IndicatorRemovedEvent,
  IndicatorModifiedEvent,
  SymbolChangeEvent,
  TimeframeChangeEvent,
  ChartTypeChangeEvent,
  ScreenshotEvent,
  ChartWidget,
  IChartApi,
  ITimeScaleApi,
  IPriceScaleApi,
  ISeriesApi,
  IPriceFormatter,
  RechartsDataPoint,
  SectorPerformanceData,
  PortfolioAllocationData,
  EquityCurveData,
  SIPProjectionData,
  HeatmapCell,
  HeatmapData,
  SectorHeatmapData,
  MarketCapHeatmapData,
  ChartEventCallback,
  ChartEventEmitter
} from './chart';

// News Types - Only types NOT in stock.ts
export type {
  NewsSource,
  NewsFeed,
  NewsSearchParams,
  SentimentAnalysis,
  SentimentEntity,
  SentimentKeyword,
  NewsSentimentSummary,
  SectorSentiment,
  NewsAlertType,
  NewsAlert,
  NewsAlertTrigger,
  NewsNotification,
  NewsDigest,
  MarketNewsSummary,
  StockNewsSummary,
  RSSFeed,
  RSSItem,
  RSSParseResult,
  NewsAPIArticle,
  NewsAPIResponse,
  AlphaVantageNewsArticle,
  AlphaVantageNewsResponse,
  NewsWidgetConfig,
  NewsTickerItem,
  NewsCardProps,
  NewsListProps
} from './news';

// Watchlist Types - Only types NOT in stock.ts
export type {
  WatchlistGroup,
  WatchlistState,
  WatchlistColumnConfig,
  WatchlistActionType,
  WatchlistAction,
  WatchlistUndoState,
  WatchlistExportData,
  WatchlistImportResult,
  WatchlistImportOptions,
  WatchlistQuoteUpdate,
  WatchlistBulkUpdate,
  WatchlistDragItem,
  WatchlistDropTarget,
  WatchlistTemplate,
  WatchlistSettings,
  FavoritesState
} from './watchlist';

// Alert Types - Only types NOT in stock.ts
export type {
  AlertRule,
  AlertState,
  AlertSettings,
  AlertFormData,
  AlertFormValidation,
  AlertStatistics,
  AlertPerformance,
  AlertWebSocketMessage,
  AlertSubscription
} from './alert';

// Simulation Types - Only types NOT in stock.ts
export type {
  BacktestConfig,
  BacktestStrategy,
  StrategyRule,
  PositionSizingRule,
  StrategyFilter,
  WalkForwardConfig,
  BacktestResult,
  MonthlyReturn,
  YearlyReturn,
  DrawdownPeriod,
  MonteCarloResult,
  ParameterSensitivity,
  WhatIfScenario,
  WhatIfModification,
  WhatIfResult,
  SimulationState,
  TradeEmotion,
  TradeSetup,
  TradeOutcome,
  JournalFilters,
  AllocationData,
  EquityCurvePoint,
  TradeDistribution
} from './simulation';

// Screener Types
export * from './screener';

// Theme Types
export * from './theme';

// API Types - Only types NOT in stock.ts
export type {
  HttpMethod,
  RequestConfig,
  ApiResponse,
  ApiError,
  PaginationParams,
  PaginatedResponse,
  FilterOperator,
  FilterCondition,
  SortCondition,
  QueryParams,
  QuoteRequest,
  QuoteResponse,
  HistoricalDataRequest,
  HistoricalDataResponse,
  FundamentalsRequest,
  FundamentalsResponse,
  SearchRequest,
  SearchResult,
  SearchResponse,
  IndicesResponse,
  SectorPerformanceResponse,
  MarketDepthRequest,
  MarketDepthResponse,
  NewsRequest,
  NewsSourcesResponse,
  NewsSentimentRequest,
  NewsSentimentResponse,
  ScreenerRequest,
  ScreenerPresetsResponse,
  SimulationPortfolioRequest,
  SimulationPortfolioResponse,
  SimulationTradeRequest,
  SimulationTradeResponse,
  SimulationOrdersRequest,
  SimulationOrdersResponse,
  SimulationMetricsRequest,
  SimulationMetricsResponse,
  SimulationJournalRequest,
  SimulationJournalResponse,
  BacktestRequest,
  BacktestResponse,
  AlertsRequest,
  AlertsResponse,
  CreateAlertRequest,
  UpdateAlertRequest,
  AlertRulesResponse,
  TriggerAlertRequest,
  IPORequest,
  IPOResponse,
  SIPCalculateRequest,
  SIPCalculateResponse,
  LumpsumCalculateRequest,
  LumpsumCalculateResponse,
  ReturnsCalculateRequest,
  ReturnsCalculateResponse,
  HeatmapRequest,
  HeatmapResponse,
  SectorHeatmapResponse,
  WatchlistsResponse,
  CreateWatchlistRequest,
  UpdateWatchlistRequest,
  WatchlistItemsRequest,
  ReorderWatchlistItemsRequest,
  FavoritesResponse,
  AddFavoriteRequest,
  UpdateFavoriteRequest,
  UserSettingsResponse,
  UpdateUserSettingsRequest,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  RefreshTokenRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  WebSocketMessage,
  WebSocketSubscription,
  QuoteSubscription,
  QuoteUpdateMessage,
  NewsUpdateMessage,
  AlertTriggeredMessage,
  ConnectionStatusMessage,
  ErrorMessage,
  RateLimitInfo,
  RateLimitError,
  CacheEntry,
  CacheConfig,
  RetryConfig,
  ApiClientConfig
} from './api';

// Common utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type Nullable<T> = T | null;

export type NonEmptyArray<T> = [T, ...T[]];
