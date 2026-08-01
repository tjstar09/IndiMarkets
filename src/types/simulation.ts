/**
 * Simulation / Paper Trading Type Definitions
 * Types for virtual portfolio, trades, and simulation engine
 */

import type { Exchange } from './stock';
import type { OrderSide, OrderType, OrderStatus, TimeInForce } from '../config/constants';

// Re-export order types for convenience
export type { OrderSide, OrderType, OrderStatus, TimeInForce };

// ============================================
// CORE SIMULATION TYPES
// ============================================

export interface SimulationOrder {
  id: string;
  symbol: string;
  name: string;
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
  stt: number;
  stampDuty: number;
  exchangeCharges: number;
  sebiCharges: number;
  totalCharges: number;
  pnl?: number;                // For closed positions
  createdAt: number;
  updatedAt: number;
  executedAt?: number;
  note?: string;
  tags?: string[];
  parentOrderId?: string;      // For bracket orders
}

export interface SimulationPosition {
  id: string;
  symbol: string;
  name: string;
  exchange: Exchange;
  quantity: number;            // Positive for long, negative for short
  averagePrice: number;
  currentPrice: number;
  marketValue: number;
  investedValue: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  realizedPnl: number;
  totalPnl: number;
  totalPnlPercent: number;
  dayPnl: number;
  dayPnlPercent: number;
  firstBuyDate: number;
  lastTradeDate: number;
  trades: SimulationOrder[];
  sector?: string;
  industry?: string;
}

export interface SimulationPortfolio {
  id: string;
  name: string;
  cash: number;
  initialCash: number;
  totalValue: number;
  totalInvested: number;
  availableCash: number;
  usedMargin: number;
  totalPnl: number;
  totalPnlPercent: number;
  dayPnl: number;
  dayPnlPercent: number;
  positions: SimulationPosition[];
  orders: SimulationOrder[];
  trades: SimulationOrder[];   // Only filled orders
  updatedAt: number;
  createdAt: number;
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
  slippagePercent: number;       // Simulated slippage
  maxPositionSize: number;       // Max % of portfolio per position
  maxSectorExposure: number;     // Max % per sector
}

// ============================================
// METRICS & ANALYTICS
// ============================================

export interface SimulationMetrics {
  // Returns
  totalReturn: number;
  totalReturnPercent: number;
  annualizedReturn: number;
  cagr: number;
  
  // Risk-Adjusted Returns
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  informationRatio: number;
  treynorRatio: number;
  
  // Risk
  maxDrawdown: number;
  maxDrawdownPercent: number;
  maxDrawdownDuration: number;  // Days
  currentDrawdown: number;
  currentDrawdownPercent: number;
  volatility: number;            // Annualized
  downsideVolatility: number;
  beta: number;
  alpha: number;
  var95: number;                 // Value at Risk 95%
  cvar95: number;                // Conditional VaR 95%
  
  // Trade Statistics
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  avgWinPercent: number;
  avgLossPercent: number;
  profitFactor: number;
  expectancy: number;
  expectancyPercent: number;
  maxConsecutiveWins: number;
  maxConsecutiveLosses: number;
  largestWin: number;
  largestLoss: number;
  largestWinPercent: number;
  largestLossPercent: number;
  avgHoldTime: number;           // Minutes
  avgHoldTimeWinners: number;
  avgHoldTimeLosers: number;
  
  // Holdings
  currentHoldings: number;
  longPositions: number;
  shortPositions: number;
  cashPercent: number;
  investedPercent: number;
  sectorAllocation: AllocationData[];
  stockAllocation: AllocationData[];
  topHoldings: AllocationData[];
  concentrationRisk: number;     // Herfindahl index
  
  // Benchmark Comparison
  benchmarkSymbol: string;
  benchmarkReturn: number;
  excessReturn: number;
  trackingError: number;
  upCapture: number;
  downCapture: number;
  correlation: number;
  rSquared: number;
  
  // Time Period
  periodStart: number;
  periodEnd: number;
  tradingDays: number;
}

export interface AllocationData {
  name: string;
  value: number;
  percent: number;
  pnl: number;
  pnlPercent: number;
  color?: string;
}

export interface EquityCurvePoint {
  date: number;
  portfolioValue: number;
  benchmarkValue: number;
  drawdown: number;
  drawdownPercent: number;
  cash: number;
  invested: number;
}

export interface TradeDistribution {
  range: string;
  count: number;
  avgPnl: number;
}

// ============================================
// TRADE JOURNAL
// ============================================

export type TradeEmotion = 
  | 'confident' 
  | 'anxious' 
  | 'fomo' 
  | 'revenge' 
  | 'disciplined' 
  | 'hesitant' 
  | 'greedy' 
  | 'fearful';

export type TradeSetup = 
  | 'breakout' 
  | 'pullback' 
  | 'reversal' 
  | 'trend_follow' 
  | 'mean_reversion' 
  | 'earnings' 
  | 'news' 
  | 'technical' 
  | 'fundamental' 
  | 'other';

export type TradeOutcome = 'win' | 'loss' | 'breakeven';

export interface TradeJournalEntry {
  id: string;
  orderId: string;
  symbol: string;
  name: string;
  side: OrderSide;
  quantity: number;
  entryPrice: number;
  exitPrice?: number;
  entryDate: number;
  exitDate?: number;
  pnl?: number;
  pnlPercent?: number;
  commission: number;
  totalCharges: number;
  note: string;
  tags: string[];
  emotion?: TradeEmotion;
  setup?: TradeSetup;
  outcome?: TradeOutcome;
  lessonsLearned?: string;
  chartImageUrl?: string;
  riskRewardRatio?: number;
  positionSizePercent?: number;
  stopLoss?: number;
  takeProfit?: number;
  createdAt: number;
  updatedAt: number;
}

export interface JournalFilters {
  dateRange?: { start: number; end: number };
  symbols?: string[];
  emotions?: TradeEmotion[];
  setups?: TradeSetup[];
  outcomes?: TradeOutcome[];
  minPnl?: number;
  maxPnl?: number;
  tags?: string[];
  side?: OrderSide;
}

// ============================================
// BACKTESTING
// ============================================

export interface BacktestConfig {
  symbol: string;
  exchange: Exchange;
  strategy: BacktestStrategy;
  startDate: number;
  endDate: number;
  initialCash: number;
  config: SimulationConfig;
  walkForward?: WalkForwardConfig;
}

export interface BacktestStrategy {
  id: string;
  name: string;
  description: string;
  entryRules: StrategyRule[];
  exitRules: StrategyRule[];
  positionSizing: PositionSizingRule;
  filters: StrategyFilter[];
}

export interface StrategyRule {
  indicator: string;
  condition: 'crosses_above' | 'crosses_below' | 'greater_than' | 'less_than' | 'between';
  value: number;
  secondaryValue?: number;
  timeframe: string;
  lookback?: number;
}

export interface PositionSizingRule {
  type: 'fixed' | 'percent' | 'kelly' | 'volatility' | 'risk_parity';
  value: number;
  maxPositions: number;
  maxPerPosition: number;
}

export interface StrategyFilter {
  type: 'time' | 'volatility' | 'trend' | 'volume' | 'fundamental';
  condition: string;
  value: number | string;
}

export interface WalkForwardConfig {
  trainWindow: number;      // Days
  testWindow: number;       // Days
  stepSize: number;         // Days
  minTrades: number;
}

export interface BacktestResult {
  config: BacktestConfig;
  metrics: SimulationMetrics;
  equityCurve: EquityCurvePoint[];
  trades: SimulationOrder[];
  monthlyReturns: MonthlyReturn[];
  yearlyReturns: YearlyReturn[];
  drawdownPeriods: DrawdownPeriod[];
  monteCarlo?: MonteCarloResult;
  parameterSensitivity?: ParameterSensitivity[];
  executionTime: number;
  timestamp: number;
}

export interface MonthlyReturn {
  year: number;
  month: number;
  return: number;
  benchmarkReturn: number;
  trades: number;
}

export interface YearlyReturn {
  year: number;
  return: number;
  benchmarkReturn: number;
  trades: number;
  maxDrawdown: number;
  sharpeRatio: number;
}

export interface DrawdownPeriod {
  startDate: number;
  endDate: number;
  recoveryDate?: number;
  peakValue: number;
  troughValue: number;
  drawdown: number;
  drawdownPercent: number;
  duration: number;          // Days
  recoveryDuration?: number;
}

export interface MonteCarloResult {
  simulations: number;
  percentile5: EquityCurvePoint[];
  percentile25: EquityCurvePoint[];
  percentile50: EquityCurvePoint[];
  percentile75: EquityCurvePoint[];
  percentile95: EquityCurvePoint[];
  ruinProbability: number;
  medianFinalValue: number;
  worstCase: number;
  bestCase: number;
}

export interface ParameterSensitivity {
  parameter: string;
  values: number[];
  returns: number[];
  sharpeRatios: number[];
  maxDrawdowns: number[];
}

// ============================================
// WHAT-IF ANALYSIS
// ============================================

export interface WhatIfScenario {
  id: string;
  name: string;
  description: string;
  basePortfolio: SimulationPortfolio;
  modifications: WhatIfModification[];
  results?: WhatIfResult;
  createdAt: number;
  updatedAt: number;
}

export interface WhatIfModification {
  type: 'add_position' | 'remove_position' | 'change_size' | 'change_price' | 'add_cash' | 'withdraw_cash';
  symbol?: string;
  quantity?: number;
  price?: number;
  cashAmount?: number;
  date: number;
}

export interface WhatIfResult {
  projectedValue: number;
  projectedPnl: number;
  projectedPnlPercent: number;
  newAllocation: AllocationData[];
  riskMetrics: Partial<SimulationMetrics>;
  comparison: {
    valueDiff: number;
    pnlDiff: number;
    riskDiff: number;
  };
}

// ============================================
// SIMULATION STATE
// ============================================

export interface SimulationState {
  portfolios: SimulationPortfolio[];
  activePortfolioId: string | null;
  config: SimulationConfig;
  isRunning: boolean;
  currentDate: number;         // For backtesting/replay
  speedMultiplier: number;
  journalEntries: TradeJournalEntry[];
  whatIfScenarios: WhatIfScenario[];
  backtestResults: BacktestResult[];
}

// ============================================
// DEFAULT CONFIG
// ============================================

export const DEFAULT_SIMULATION_CONFIG: SimulationConfig = {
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
  slippagePercent: 0.05,
  maxPositionSize: 20,
  maxSectorExposure: 30,
};

export const INDIAN_BROKERAGE_PRESETS = {
  zerodha: {
    name: 'Zerodha',
    brokeragePercent: 0.03,
    brokerageMin: 20,
    sttPercent: 0.1,
    stampDutyPercent: 0.015,
    exchangeTxnChargesPercent: 0.00345,
    sebiChargesPercent: 0.0001,
  },
  groww: {
    name: 'Groww',
    brokeragePercent: 0.05,
    brokerageMin: 20,
    sttPercent: 0.1,
    stampDutyPercent: 0.015,
    exchangeTxnChargesPercent: 0.00345,
    sebiChargesPercent: 0.0001,
  },
  upstox: {
    name: 'Upstox',
    brokeragePercent: 0.02,
    brokerageMin: 20,
    sttPercent: 0.1,
    stampDutyPercent: 0.015,
    exchangeTxnChargesPercent: 0.00345,
    sebiChargesPercent: 0.0001,
  },
  angelone: {
    name: 'Angel One',
    brokeragePercent: 0.05,
    brokerageMin: 20,
    sttPercent: 0.1,
    stampDutyPercent: 0.015,
    exchangeTxnChargesPercent: 0.00345,
    sebiChargesPercent: 0.0001,
  },
  icici_direct: {
    name: 'ICICI Direct',
    brokeragePercent: 0.55,
    brokerageMin: 25,
    sttPercent: 0.1,
    stampDutyPercent: 0.015,
    exchangeTxnChargesPercent: 0.00345,
    sebiChargesPercent: 0.0001,
  },
  hdfc_sec: {
    name: 'HDFC Securities',
    brokeragePercent: 0.50,
    brokerageMin: 25,
    sttPercent: 0.1,
    stampDutyPercent: 0.015,
    exchangeTxnChargesPercent: 0.00345,
    sebiChargesPercent: 0.0001,
  },
} as const;