/**
 * Chart Type Definitions
 * Types for TradingView Lightweight Charts integration and chart components
 */

import type { Timeframe, ChartType, IndicatorType, DrawingToolType, ChartColors } from '../config/constants';

// Re-export types from constants for convenience
export type { Timeframe, ChartType, IndicatorType, DrawingToolType, ChartColors } from '../config/constants';

// ============================================
// LIGHTWEIGHT CHARTS TYPES
// ============================================

export interface ChartOptions {
  layout: LayoutOptions;
  grid: GridOptions;
  rightPriceScale: PriceScaleOptions;
  leftPriceScale: PriceScaleOptions;
  timeScale: TimeScaleOptions;
  crosshair: CrosshairOptions;
  localization: LocalizationOptions;
  handleScroll: HandleScrollOptions;
  handleScale: HandleScaleOptions;
}

export interface LayoutOptions {
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  fontSize: number;
  attributionLogo: boolean;
}

export interface GridOptions {
  vertLines: VertLinesOptions;
  horzLines: HorzLinesOptions;
}

export interface VertLinesOptions {
  color: string;
  style: number;
  visible: boolean;
}

export interface HorzLinesOptions {
  color: string;
  style: number;
  visible: boolean;
}

export interface PriceScaleOptions {
  autoScale: boolean;
  mode: number;
  invertScale: boolean;
  alignLabels: boolean;
  borderVisible: boolean;
  borderColor: string;
  entireTextOnly: boolean;
  visible: boolean;
  drawTicks: boolean;
  scaleMargins: {
    top: number;
    bottom: number;
  };
}

export interface TimeScaleOptions {
  rightOffset: number;
  barSpacing: number;
  minBarSpacing: number;
  fixLeftEdge: boolean;
  fixRightEdge: boolean;
  lockVisibleTimeRangeOnResize: boolean;
  rightBarStaysOnScroll: boolean;
  borderVisible: boolean;
  borderColor: string;
  visible: boolean;
  timeVisible: boolean;
  secondsVisible: boolean;
  tickMarkFormatter?: (time: number, tickMarkType: string, locale: string) => string;
}

export interface CrosshairOptions {
  mode: number;
  vertLine: CrosshairLineOptions;
  horzLine: CrosshairLineOptions;
}

export interface CrosshairLineOptions {
  color: string;
  width: number;
  style: number;
  visible: boolean;
  labelVisible: boolean;
  labelBackgroundColor: string;
}

export interface LocalizationOptions {
  locale: string;
  dateFormat: string;
  timeFormat: string;
}

export interface HandleScrollOptions {
  mouseWheel: boolean;
  pressedMouseMove: boolean;
  horzTouchDrag: boolean;
  vertTouchDrag: boolean;
}

export interface HandleScaleOptions {
  mouseWheel: boolean;
  pinch: boolean;
  axisDoubleClickReset: boolean;
  axisPressedMouseMove: boolean;
}

// ============================================
// SERIES TYPES
// ============================================

export interface SeriesOptions {
  upColor: string;
  downColor: string;
  borderUpColor: string;
  borderDownColor: string;
  wickUpColor: string;
  wickDownColor: string;
  priceScaleId: string;
  paneId: string;
}

export interface CandlestickSeriesOptions extends SeriesOptions {
  type: 'candlestick';
}

export interface LineSeriesOptions extends SeriesOptions {
  type: 'line';
  color: string;
  lineWidth: number;
  lineStyle: number;
  crosshairMarkerVisible: boolean;
  crosshairMarkerRadius: number;
  crosshairMarkerBorderColor: string;
  crosshairMarkerBackgroundColor: string;
}

export interface AreaSeriesOptions extends SeriesOptions {
  type: 'area';
  topColor: string;
  bottomColor: string;
  lineColor: string;
  lineWidth: number;
  lineStyle: number;
  crosshairMarkerVisible: boolean;
  crosshairMarkerRadius: number;
  crosshairMarkerBorderColor: string;
  crosshairMarkerBackgroundColor: string;
}

export interface HistogramSeriesOptions extends SeriesOptions {
  type: 'histogram';
  color: string;
  base: number;
}

export type AnySeriesOptions = 
  | CandlestickSeriesOptions 
  | LineSeriesOptions 
  | AreaSeriesOptions 
  | HistogramSeriesOptions;

// ============================================
// DATA TYPES
// ============================================

export interface TimeData {
  time: number | string;
}

export interface OHLCData extends TimeData {
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface SingleValueData extends TimeData {
  value: number;
}

export interface VolumeData extends TimeData {
  value: number;
  color?: string;
}

export interface HistogramData extends TimeData {
  value: number;
  color?: string;
}

export interface WhitespaceData extends TimeData {}

export type ChartData = OHLCData | SingleValueData | VolumeData | HistogramData | WhitespaceData;

// ============================================
// MARKS & ANNOTATIONS
// ============================================

export interface MarkData {
  time: number | string;
  position: 'aboveBar' | 'belowBar' | 'inBar';
  color: string;
  shape: 'circle' | 'square' | 'arrowUp' | 'arrowDown' | 'flag';
  text?: string;
  size?: number;
}

export interface PriceLineOptions {
  price: number;
  color: string;
  lineWidth: number;
  lineStyle: number;
  axisLabelVisible: boolean;
  title: string;
  axisLabelColor: string;
  axisLabelTextColor: string;
}

export interface PriceLine {
  applyOptions(options: Partial<PriceLineOptions>): void;
  options(): PriceLineOptions;
  price(): number;
}

export interface SeriesMarker<TTime = number | string> {
  time: TTime;
  position: 'aboveBar' | 'belowBar' | 'inBar';
  color: string;
  shape: 'circle' | 'square' | 'arrowUp' | 'arrowDown' | 'flag';
  text?: string;
  size?: number;
  id?: string;
}

// ============================================
// CUSTOM DRAWING TOOLS
// ============================================

export interface DrawingPrimitive {
  id: string;
  type: DrawingToolType;
  points: ChartPoint[];
  style: DrawingStyle;
  visible: boolean;
  locked: boolean;
  zOrder: number;
  createdAt: number;
  updatedAt: number;
}

export interface ChartPoint {
  time: number | string;
  price: number;
}

export interface DrawingStyle {
  color: string;
  lineWidth: number;
  lineStyle: 'solid' | 'dashed' | 'dotted';
  fillColor?: string;
  fillOpacity?: number;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  text?: string;
  backgroundColor?: string;
  borderColor?: string;
}

export interface TrendLineDrawing extends DrawingPrimitive {
  type: 'trend_line' | 'ray' | 'horizontal_line' | 'vertical_line';
  extendLeft: boolean;
  extendRight: boolean;
  showPrice: boolean;
}

export interface FibonacciDrawing extends DrawingPrimitive {
  type: 'fib_retracement' | 'fib_extension' | 'fib_time_zones' | 'fib_fan' | 'fib_arc';
  levels: FibonacciLevel[];
  reverse: boolean;
}

export interface FibonacciLevel {
  level: number;
  color: string;
  visible: boolean;
  label?: string;
}

export interface ShapeDrawing extends DrawingPrimitive {
  type: 'rectangle' | 'ellipse' | 'parallel_channel';
}

export interface TextDrawing extends DrawingPrimitive {
  type: 'text' | 'note' | 'arrow';
  anchor: ChartPoint;
}

// Union type for all drawing types - using a more flexible approach to include all DrawingToolType values
export type Drawing = 
  | TrendLineDrawing 
  | FibonacciDrawing 
  | ShapeDrawing 
  | TextDrawing
  | (DrawingPrimitive & { 
      type: DrawingToolType;
    });

// ============================================
// INDICATOR TYPES
// ============================================

export interface IndicatorPane {
  id: string;
  height: number;
  indicators: IndicatorInstance[];
  scale: 'left' | 'right' | 'percentage';
  visible: boolean;
}

export interface IndicatorInstance {
  id: string;
  type: IndicatorType;
  name: string;
  params: Record<string, number | string | boolean>;
  style: IndicatorStyle;
  paneId: string;
  visible: boolean;
  zOrder: number;
}

export interface IndicatorStyle {
  color: string;
  lineWidth: number;
  lineStyle: 'solid' | 'dashed' | 'dotted';
  plotType: 'line' | 'histogram' | 'area' | 'candles';
  fillColor?: string;
  fillOpacity?: number;
  overbought?: number;
  oversold?: number;
  upperBandColor?: string;
  lowerBandColor?: string;
  middleBandColor?: string;
}

export interface IndicatorOutput {
  name: string;
  values: SingleValueData[];
  style: IndicatorStyle;
  pane: 'main' | 'separate';
}

// ============================================
// CHART STATE
// ============================================

export interface ChartState {
  symbol: string;
  exchange: string;
  chartType: ChartType;
  timeframe: Timeframe;
  timeRange: TimeRange;
  
  // Series
  mainSeries: SeriesData | null;
  volumeSeries: SeriesData | null;
  
  // Indicators
  indicators: IndicatorInstance[];
  indicatorPanes: IndicatorPane[];
  
  // Drawings
  drawings: Drawing[];
  selectedDrawingId: string | null;
  activeDrawingTool: DrawingToolType | 'cursor';
  
  // UI State
  crosshairEnabled: boolean;
  magnetEnabled: boolean;
  magnetStrength: number;
  gridEnabled: boolean;
  volumeEnabled: boolean;
  
  // Price Scale
  priceScaleMode: 'normal' | 'log' | 'percentage';
  autoScale: boolean;
  
  // Time Scale
  timeScaleVisible: boolean;
  timeScaleRightOffset: number;
  timeScaleBarSpacing: number;
  
// Appearance
  theme: 'dark' | 'light';
  customColors?: Partial<ChartColors>;
}

export interface SeriesData {
  type: ChartType;
  data: ChartData[];
  options: AnySeriesOptions;
}

export interface TimeRange {
  from: number | string;
  to: number | string;
}

// ============================================
// CHART EVENTS
// ============================================

export interface ChartEventMap {
  click: ChartClickEvent;
  doubleClick: ChartClickEvent;
  crosshairMove: CrosshairMoveEvent;
  timeScaleChange: TimeScaleChangeEvent;
  priceScaleChange: PriceScaleChangeEvent;
  drawingCreated: DrawingCreatedEvent;
  drawingModified: DrawingModifiedEvent;
  drawingDeleted: DrawingDeletedEvent;
  drawingSelected: DrawingSelectedEvent;
  indicatorAdded: IndicatorAddedEvent;
  indicatorRemoved: IndicatorRemovedEvent;
  indicatorModified: IndicatorModifiedEvent;
  symbolChange: SymbolChangeEvent;
  timeframeChange: TimeframeChangeEvent;
  chartTypeChange: ChartTypeChangeEvent;
  screenshot: ScreenshotEvent;
}

export interface ChartClickEvent {
  time: number | string | null;
  price: number | null;
  point: { x: number; y: number };
  event: MouseEvent;
}

export interface CrosshairMoveEvent {
  time: number | string | null;
  price: number | null;
  point: { x: number; y: number };
  seriesPrices: Map<string, number | null>;
}

export interface TimeScaleChangeEvent {
  visibleRange: TimeRange | null;
  animation: boolean;
}

export interface PriceScaleChangeEvent {
  scaleId: string;
  visibleRange: { min: number; max: number } | null;
  animation: boolean;
}

export interface DrawingCreatedEvent {
  drawing: Drawing;
}

export interface DrawingModifiedEvent {
  drawing: Drawing;
  previousState: Partial<Drawing>;
}

export interface DrawingDeletedEvent {
  drawingId: string;
}

export interface DrawingSelectedEvent {
  drawingId: string | null;
}

export interface IndicatorAddedEvent {
  indicator: IndicatorInstance;
}

export interface IndicatorRemovedEvent {
  indicatorId: string;
}

export interface IndicatorModifiedEvent {
  indicator: IndicatorInstance;
  previousParams: Record<string, unknown>;
}

export interface SymbolChangeEvent {
  symbol: string;
  exchange: string;
}

export interface TimeframeChangeEvent {
  timeframe: Timeframe;
}

export interface ChartTypeChangeEvent {
  chartType: ChartType;
}

export interface ScreenshotEvent {
  dataUrl: string;
  format: 'png' | 'jpeg';
}

// ============================================
// CHART WIDGET API TYPES
// ============================================

export interface ChartWidget {
  chart(): IChartApi;
  activeChart(): IChartApi;
  charts(): IChartApi[];
  resize(width: number, height: number, forceRepaint?: boolean): void;
  remove(): void;
  takeScreenshot(): Promise<string>;
}

export interface IChartApi {
  applyOptions(options: Partial<ChartOptions>): void;
  options(): ChartOptions;
  timeScale(): ITimeScaleApi;
  priceScale(priceScaleId: string): IPriceScaleApi;
  addSeries(type: 'Candlestick' | 'Line' | 'Area' | 'Histogram' | 'Baseline', options?: Partial<AnySeriesOptions>): ISeriesApi<any>;
  removeSeries(series: ISeriesApi<any>): void;
  series(): ISeriesApi<any>[];
  subscribeClick(handler: (param: ChartClickEvent) => void): () => void;
  subscribeCrosshairMove(handler: (param: CrosshairMoveEvent) => void): () => void;
  applySnapshot(snapshot: unknown): void;
  takeSnapshot(): unknown;
}

export interface ITimeScaleApi {
  applyOptions(options: Partial<TimeScaleOptions>): void;
  options(): TimeScaleOptions;
  scrollToPosition(position: number, animated?: boolean): void;
  scrollToRealTime(): void;
  getVisibleRange(): TimeRange | null;
  setVisibleRange(range: TimeRange): void;
  getVisibleLogicalRange(): { from: number; to: number } | null;
  setVisibleLogicalRange(range: { from: number; to: number }): void;
  fitContent(): void;
  subscribeVisibleTimeRangeChange(handler: (range: TimeRange | null) => void): () => void;
  subscribeLogicalRangeChange(handler: (range: { from: number; to: number } | null) => void): () => void;
  subscribeSizeChange(handler: (size: { width: number; height: number }) => void): () => void;
}

export interface IPriceScaleApi {
  applyOptions(options: Partial<PriceScaleOptions>): void;
  options(): PriceScaleOptions;
  getVisibleRange(): { min: number; max: number } | null;
  setVisibleRange(range: { min: number; max: number }): void;
  priceToCoordinate(price: number): number | null;
  coordinateToPrice(coordinate: number): number | null;
  subscribeVisiblePriceScaleChange(handler: (range: { min: number; max: number } | null) => void): () => void;
}

export interface ISeriesApi<TData> {
  applyOptions(options: Partial<AnySeriesOptions>): void;
  options(): AnySeriesOptions;
  setData(data: TData[]): void;
  update(data: TData): void;
  data(): TData[];
  priceScale(): IPriceScaleApi;
  priceFormatter(): IPriceFormatter;
  setMarkers(markers: SeriesMarker[]): void;
  markers(): SeriesMarker[];
  createPriceLine(options: Partial<PriceLineOptions>): PriceLine;
  removePriceLine(line: PriceLine): void;
  subscribeClick(handler: (param: ChartClickEvent) => void): () => void;
  subscribeCrosshairMove(handler: (param: CrosshairMoveEvent) => void): () => void;
}

export interface IPriceFormatter {
  format(price: number): string;
  parse(priceString: string): number | null;
}

// ============================================
// RECHARTS TYPES (for smaller widgets)
// ============================================

export interface RechartsDataPoint {
  name: string | number;
  value: number;
  [key: string]: string | number | undefined;
}

export interface SectorPerformanceData extends RechartsDataPoint {
  sector: string;
  changePercent: number;
  marketCap: number;
  advanceCount: number;
  declineCount: number;
}

export interface PortfolioAllocationData extends RechartsDataPoint {
  sector: string;
  value: number;
  percent: number;
  color?: string;
}

export interface EquityCurveData extends RechartsDataPoint {
  date: string;
  value: number;
  benchmark?: number;
  drawdown?: number;
}

export interface SIPProjectionData extends RechartsDataPoint {
  year: number;
  invested: number;
  returns: number;
  value: number;
}

// ============================================
// HEATMAP TYPES
// ============================================

export interface HeatmapCell {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  marketCap: number;
  changePercent: number;
  ltp: number;
  volume: number;
  weight?: number;        // For index weight
  color: string;          // Computed color based on changePercent
  size: number;           // Computed size based on marketCap
}

export interface HeatmapData {
  cells: HeatmapCell[];
  sectors: string[];
  timestamp: number;
  indexName?: string;
}

export interface SectorHeatmapData {
  sector: string;
  changePercent: number;
  marketCap: number;
  stocks: HeatmapCell[];
  topGainer: HeatmapCell | null;
  topLoser: HeatmapCell | null;
}

export interface MarketCapHeatmapData {
  cells: HeatmapCell[];
  totalMarketCap: number;
  timestamp: number;
}

// ============================================
// EXPORT HELPERS
// ============================================

export type ChartEventCallback<K extends keyof ChartEventMap> = (event: ChartEventMap[K]) => void;

export interface ChartEventEmitter {
  on<K extends keyof ChartEventMap>(event: K, callback: ChartEventCallback<K>): () => void;
  off<K extends keyof ChartEventMap>(event: K, callback: ChartEventCallback<K>): void;
  emit<K extends keyof ChartEventMap>(event: K, data: ChartEventMap[K]): void;
}