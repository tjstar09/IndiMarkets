/**
 * Alert Type Definitions
 * Types for price alerts, technical alerts, and notification system
 */

import type { Exchange } from '../config/constants';
import type { AlertType } from '../config/constants';

// ============================================
// ALERT TYPES
// ============================================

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
  notificationChannels: ('browser' | 'email' | 'webhook' | 'sound')[];
  webhookUrl?: string;
  emailAddresses?: string[];
  cooldownMinutes: number;
  lastTriggered?: number;
  triggerCount: number;
  expiresAt?: number;
  tags?: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: number;
  updatedAt: number;
}

export interface AlertTrigger {
  id: string;
  alertId: string;
  symbol: string;
  exchange: Exchange;
  price: number;
  condition: AlertCondition;
  message: string;
  channels: ('browser' | 'email' | 'webhook' | 'sound')[];
  acknowledged: boolean;
  acknowledgedAt?: number;
  timestamp: number;
}

export interface AlertNotification {
  id: string;
  alertId: string;
  triggerId: string;
  type: 'triggered' | 'expired' | 'error' | 'acknowledged';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  read: boolean;
  archived: boolean;
  actionUrl?: string;
  actionLabel?: string;
  createdAt: number;
  readAt?: number;
}

export interface AlertRule {
  id: string;
  name: string;
  description: string;
  conditionTemplate: AlertCondition;
  defaultChannels: ('browser' | 'email' | 'webhook' | 'sound')[];
  defaultCooldown: number;
  defaultPriority: 'low' | 'medium' | 'high' | 'critical';
  isTemplate: boolean;
  category: 'price' | 'technical' | 'volume' | 'news' | 'fundamental' | 'custom';
  createdAt: number;
  updatedAt: number;
}

// ============================================
// PREDEFINED ALERT RULES
// ============================================

export const ALERT_RULES: AlertRule[] = [
  // Price Alerts
  {
    id: 'price_above',
    name: 'Price Above',
    description: 'Alert when price goes above a specified level',
    conditionTemplate: { type: 'price_above', value: 0 },
    defaultChannels: ['browser', 'sound'],
    defaultCooldown: 60,
    defaultPriority: 'medium',
    isTemplate: true,
    category: 'price',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'price_below',
    name: 'Price Below',
    description: 'Alert when price goes below a specified level',
    conditionTemplate: { type: 'price_below', value: 0 },
    defaultChannels: ['browser', 'sound'],
    defaultCooldown: 60,
    defaultPriority: 'medium',
    isTemplate: true,
    category: 'price',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'price_change_pct_above',
    name: 'Price Change % Above',
    description: 'Alert when price change percentage exceeds threshold',
    conditionTemplate: { type: 'price_change_pct_above', value: 5 },
    defaultChannels: ['browser'],
    defaultCooldown: 300,
    defaultPriority: 'medium',
    isTemplate: true,
    category: 'price',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'price_change_pct_below',
    name: 'Price Change % Below',
    description: 'Alert when price change percentage falls below threshold',
    conditionTemplate: { type: 'price_change_pct_below', value: -5 },
    defaultChannels: ['browser'],
    defaultCooldown: 300,
    defaultPriority: 'medium',
    isTemplate: true,
    category: 'price',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },

  // Volume Alerts
  {
    id: 'volume_above',
    name: 'Volume Above',
    description: 'Alert when volume exceeds specified level',
    conditionTemplate: { type: 'volume_above', value: 0 },
    defaultChannels: ['browser'],
    defaultCooldown: 300,
    defaultPriority: 'low',
    isTemplate: true,
    category: 'volume',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'volume_spike',
    name: 'Volume Spike',
    description: 'Alert when volume is X times average volume',
    conditionTemplate: { type: 'volume_above', value: 2, parameters: { ratioToAverage: true } },
    defaultChannels: ['browser', 'sound'],
    defaultCooldown: 300,
    defaultPriority: 'high',
    isTemplate: true,
    category: 'volume',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },

  // Technical Alerts
  {
    id: 'rsi_above',
    name: 'RSI Above',
    description: 'Alert when RSI goes above overbought level',
    conditionTemplate: { type: 'rsi_above', value: 70, timeframe: '1d' },
    defaultChannels: ['browser'],
    defaultCooldown: 3600,
    defaultPriority: 'medium',
    isTemplate: true,
    category: 'technical',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'rsi_below',
    name: 'RSI Below',
    description: 'Alert when RSI goes below oversold level',
    conditionTemplate: { type: 'rsi_below', value: 30, timeframe: '1d' },
    defaultChannels: ['browser'],
    defaultCooldown: 3600,
    defaultPriority: 'medium',
    isTemplate: true,
    category: 'technical',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'macd_crossover_bullish',
    name: 'MACD Bullish Crossover',
    description: 'Alert when MACD line crosses above signal line',
    conditionTemplate: { type: 'macd_crossover_bullish', timeframe: '1d' },
    defaultChannels: ['browser', 'sound'],
    defaultCooldown: 3600,
    defaultPriority: 'high',
    isTemplate: true,
    category: 'technical',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'macd_crossover_bearish',
    name: 'MACD Bearish Crossover',
    description: 'Alert when MACD line crosses below signal line',
    conditionTemplate: { type: 'macd_crossover_bearish', timeframe: '1d' },
    defaultChannels: ['browser', 'sound'],
    defaultCooldown: 3600,
    defaultPriority: 'high',
    isTemplate: true,
    category: 'technical',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bb_squeeze',
    name: 'Bollinger Band Squeeze',
    description: 'Alert when Bollinger Bands squeeze (volatility contraction)',
    conditionTemplate: { type: 'bb_squeeze', timeframe: '1d' },
    defaultChannels: ['browser'],
    defaultCooldown: 3600,
    defaultPriority: 'medium',
    isTemplate: true,
    category: 'technical',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bb_breakout_up',
    name: 'Bollinger Band Breakout Up',
    description: 'Alert when price breaks above upper Bollinger Band',
    conditionTemplate: { type: 'bb_breakout_up', timeframe: '1d' },
    defaultChannels: ['browser', 'sound'],
    defaultCooldown: 3600,
    defaultPriority: 'high',
    isTemplate: true,
    category: 'technical',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bb_breakout_down',
    name: 'Bollinger Band Breakout Down',
    description: 'Alert when price breaks below lower Bollinger Band',
    conditionTemplate: { type: 'bb_breakout_down', timeframe: '1d' },
    defaultChannels: ['browser', 'sound'],
    defaultCooldown: 3600,
    defaultPriority: 'high',
    isTemplate: true,
    category: 'technical',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'sma_crossover_golden',
    name: 'Golden Cross (SMA 50/200)',
    description: 'Alert when SMA 50 crosses above SMA 200',
    conditionTemplate: { type: 'sma_crossover_golden', timeframe: '1d' },
    defaultChannels: ['browser', 'sound', 'email'],
    defaultCooldown: 86400,
    defaultPriority: 'critical',
    isTemplate: true,
    category: 'technical',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'sma_crossover_death',
    name: 'Death Cross (SMA 50/200)',
    description: 'Alert when SMA 50 crosses below SMA 200',
    conditionTemplate: { type: 'sma_crossover_death', timeframe: '1d' },
    defaultChannels: ['browser', 'sound', 'email'],
    defaultCooldown: 86400,
    defaultPriority: 'critical',
    isTemplate: true,
    category: 'technical',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },

  // News Alerts
  {
    id: 'news_sentiment',
    name: 'News Sentiment Change',
    description: 'Alert when news sentiment changes significantly',
    conditionTemplate: { type: 'news_sentiment', value: 0.5 },
    defaultChannels: ['browser'],
    defaultCooldown: 3600,
    defaultPriority: 'medium',
    isTemplate: true,
    category: 'news',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'news_keyword',
    name: 'News Keyword Match',
    description: 'Alert when news contains specified keywords',
    conditionTemplate: { type: 'news_keyword', parameters: { keywords: [] } },
    defaultChannels: ['browser', 'email'],
    defaultCooldown: 3600,
    defaultPriority: 'high',
    isTemplate: true,
    category: 'news',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'earnings_announcement',
    name: 'Earnings Announcement',
    description: 'Alert when earnings are announced for tracked stocks',
    conditionTemplate: { type: 'earnings_announcement' },
    defaultChannels: ['browser', 'email'],
    defaultCooldown: 0,
    defaultPriority: 'high',
    isTemplate: true,
    category: 'news',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'dividend_declaration',
    name: 'Dividend Declaration',
    description: 'Alert when dividend is declared for tracked stocks',
    conditionTemplate: { type: 'dividend_declaration' },
    defaultChannels: ['browser', 'email'],
    defaultCooldown: 0,
    defaultPriority: 'medium',
    isTemplate: true,
    category: 'news',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

// ============================================
// ALERT STATE
// ============================================

export interface AlertState {
  alerts: Alert[];
  triggers: AlertTrigger[];
  notifications: AlertNotification[];
  rules: AlertRule[];
  unreadCount: number;
  soundEnabled: boolean;
  browserNotificationsEnabled: boolean;
  permissionGranted: boolean;
}

export interface AlertSettings {
  soundEnabled: boolean;
  browserNotifications: boolean;
  emailNotifications: boolean;
  defaultCooldown: number;
  defaultChannels: ('browser' | 'email' | 'webhook' | 'sound')[];
  maxAlertsPerSymbol: number;
  maxTotalAlerts: number;
  autoAcknowledgeAfter: number; // hours
  groupSimilarAlerts: boolean;
  showInChart: boolean;
}

// ============================================
// ALERT FORM TYPES
// ============================================

export interface AlertFormData {
  name: string;
  symbol: string;
  exchange: Exchange;
  ruleId: string;
  condition: AlertCondition;
  isActive: boolean;
  channels: ('browser' | 'email' | 'webhook' | 'sound')[];
  webhookUrl?: string;
  emailAddresses?: string[];
  cooldownMinutes: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  expiresAt?: number;
  tags?: string[];
}

export interface AlertFormValidation {
  name: string | null;
  symbol: string | null;
  condition: string | null;
  channels: string | null;
  webhookUrl: string | null;
  emailAddresses: string | null;
  cooldownMinutes: string | null;
}

// ============================================
// ALERT STATISTICS
// ============================================

export interface AlertStatistics {
  totalAlerts: number;
  activeAlerts: number;
  triggeredToday: number;
  triggeredThisWeek: number;
  triggeredThisMonth: number;
  byCategory: Record<string, number>;
  byPriority: Record<string, number>;
  bySymbol: Record<string, number>;
  averageTriggersPerAlert: number;
  mostTriggeredAlert: Alert | null;
  leastTriggeredAlert: Alert | null;
}

export interface AlertPerformance {
  alertId: string;
  symbol: string;
  totalTriggers: number;
  accurateTriggers: number;      // Price moved in predicted direction
  falsePositives: number;        // Price moved opposite direction
  accuracy: number;              // 0-1
  averageMoveAfterTrigger: number; // % move in next 24h
  bestTimeframe: string;
  worstTimeframe: string;
}

// ============================================
// WEBSOCKET ALERT EVENTS
// ============================================

export interface AlertWebSocketMessage {
  type: 'alert_triggered' | 'alert_acknowledged' | 'alert_expired' | 'alert_created' | 'alert_updated' | 'alert_deleted';
  payload: AlertTrigger | Alert | { alertId: string };
  timestamp: number;
}

export interface AlertSubscription {
  id: string;
  userId?: string;
  symbols: string[];
  alertTypes: AlertType[];
  channels: ('websocket' | 'email' | 'push')[];
  isActive: boolean;
  createdAt: number;
}