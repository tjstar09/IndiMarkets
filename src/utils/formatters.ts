/**
 * Formatters Utility
 * Number, currency, percentage, and date formatting for Indian markets
 */

import { INDIAN_COMPACT_FORMAT } from '../config/constants';

// ============================================
// NUMBER FORMATTING
// ============================================

/**
 * Format number with Indian numbering system (Lakhs, Crores)
 */
export function formatIndianNumber(num: number | null | undefined, decimals: number = 2): string {
  if (num === null || num === undefined || isNaN(num)) return '-';
  
  const absNum = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  
  if (absNum >= 1e7) {
    return `${sign}₹${(absNum / 1e7).toFixed(decimals)} Cr`;
  }
  if (absNum >= 1e5) {
    return `${sign}₹${(absNum / 1e5).toFixed(decimals)} L`;
  }
  if (absNum >= 1e3) {
    return `${sign}₹${(absNum / 1e3).toFixed(decimals)} K`;
  }
  return `${sign}₹${absNum.toFixed(decimals)}`;
}

/**
 * Format number in compact notation
 */
export function formatCompactNumber(num: number | null | undefined): string {
  if (num === null || num === undefined || isNaN(num)) return '-';
  return INDIAN_COMPACT_FORMAT.format(num);
}

/**
 * Format plain number with commas
 */
export function formatNumber(num: number | null | undefined, decimals: number = 2): string {
  if (num === null || num === undefined || isNaN(num)) return '-';
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

/**
 * Format integer with commas
 */
export function formatInteger(num: number | null | undefined): string {
  if (num === null || num === undefined || isNaN(num)) return '-';
  return new Intl.NumberFormat('en-IN').format(Math.round(num));
}

/**
 * Format volume with Indian notation
 */
export function formatVolume(volume: number | null | undefined): string {
  if (volume === null || volume === undefined || isNaN(volume)) return '-';
  return formatIndianNumber(volume, 0);
}

// ============================================
// CURRENCY FORMATTING
// ============================================

/**
 * Format currency in INR
 */
export function formatINR(amount: number | null | undefined, decimals: number = 2): string {
  if (amount === null || amount === undefined || isNaN(amount)) return '-';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

/**
 * Format currency in USD
 */
export function formatUSD(amount: number | null | undefined, decimals: number = 2): string {
  if (amount === null || amount === undefined || isNaN(amount)) return '-';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

/**
 * Format price with appropriate decimals based on value
 */
export function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined || isNaN(price)) return '-';
  
  if (price >= 10000) return formatNumber(price, 0);
  if (price >= 1000) return formatNumber(price, 1);
  if (price >= 100) return formatNumber(price, 2);
  if (price >= 10) return formatNumber(price, 3);
  if (price >= 1) return formatNumber(price, 4);
  return formatNumber(price, 5);
}

/**
 * Format price change (absolute)
 */
export function formatPriceChange(change: number | null | undefined): string {
  if (change === null || change === undefined || isNaN(change)) return '-';
  const sign = change >= 0 ? '+' : '';
  return `${sign}${formatNumber(Math.abs(change), 2)}`;
}

/**
 * Format price change percentage
 */
export function formatPriceChangePercent(changePercent: number | null | undefined): string {
  if (changePercent === null || changePercent === undefined || isNaN(changePercent)) return '-';
  const sign = changePercent >= 0 ? '+' : '';
  return `${sign}${changePercent.toFixed(2)}%`;
}

// ============================================
// PERCENTAGE FORMATTING
// ============================================

/**
 * Format percentage
 */
export function formatPercent(value: number | null | undefined, decimals: number = 2): string {
  if (value === null || value === undefined || isNaN(value)) return '-';
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Format percentage without sign
 */
export function formatPercentAbsolute(value: number | null | undefined, decimals: number = 2): string {
  if (value === null || value === undefined || isNaN(value)) return '-';
  return `${Math.abs(value).toFixed(decimals)}%`;
}

/**
 * Format basis points
 */
export function formatBasisPoints(bps: number | null | undefined): string {
  if (bps === null || bps === undefined || isNaN(bps)) return '-';
  return `${(bps / 100).toFixed(2)}%`;
}

// ============================================
// RATIO FORMATTING
// ============================================

/**
 * Format ratio (P/E, P/B, etc.)
 */
export function formatRatio(ratio: number | null | undefined, decimals: number = 2): string {
  if (ratio === null || ratio === undefined || isNaN(ratio) || !isFinite(ratio)) return '-';
  return ratio.toFixed(decimals);
}

/**
 * Format debt/equity ratio
 */
export function formatDebtEquity(ratio: number | null | undefined): string {
  return formatRatio(ratio, 2);
}

// ============================================
// DATE & TIME FORMATTING
// ============================================

/**
 * Format timestamp to date string
 */
export function formatDate(timestamp: number | string | Date, options?: Intl.DateTimeFormatOptions): string {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  if (isNaN(date.getTime())) return '-';
  
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(date);
}

/**
 * Format timestamp to date time string
 */
export function formatDateTime(timestamp: number | string | Date): string {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  if (isNaN(date.getTime())) return '-';
  
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Format time only
 */
export function formatTime(timestamp: number | string | Date): string {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  if (isNaN(date.getTime())) return '-';
  
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Format relative time (e.g., "2 minutes ago")
 */
export function formatRelativeTime(timestamp: number | string | Date): string {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  if (isNaN(date.getTime())) return '-';
  
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSecs < 60) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

/**
 * Format market hours time
 */
export function formatMarketTime(timestamp: number | string | Date): string {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  if (isNaN(date.getTime())) return '-';
  
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

/**
 * Check if market is open
 */
export function isMarketOpen(timestamp: number | string | Date = new Date()): boolean {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  if (isNaN(date.getTime())) return false;
  
  const day = date.getDay(); // 0 = Sunday, 6 = Saturday
  if (day === 0 || day === 6) return false; // Weekend
  
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const timeInMinutes = hours * 60 + minutes;
  
  // Market hours: 9:15 AM to 3:30 PM IST
  const marketOpen = 9 * 60 + 15; // 555 minutes
  const marketClose = 15 * 60 + 30; // 930 minutes
  
  return timeInMinutes >= marketOpen && timeInMinutes <= marketClose;
}

/**
 * Get market status
 */
export function getMarketStatus(timestamp: number | string | Date = new Date()): 'open' | 'closed' | 'pre-open' | 'post-close' {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  if (isNaN(date.getTime())) return 'closed';
  
  const day = date.getDay();
  if (day === 0 || day === 6) return 'closed';
  
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const timeInMinutes = hours * 60 + minutes;
  
  const preOpenStart = 9 * 60; // 9:00 AM
  const marketOpen = 9 * 60 + 15; // 9:15 AM
  const marketClose = 15 * 60 + 30; // 3:30 PM
  const postCloseEnd = 16 * 60; // 4:00 PM
  
  if (timeInMinutes < preOpenStart) return 'closed';
  if (timeInMinutes < marketOpen) return 'pre-open';
  if (timeInMinutes <= marketClose) return 'open';
  if (timeInMinutes <= postCloseEnd) return 'post-close';
  return 'closed';
}

// ============================================
// FINANCIAL SPECIFIC FORMATTING
// ============================================

/**
 * Format market cap
 */
export function formatMarketCap(marketCap: number | null | undefined): string {
  return formatIndianNumber(marketCap, 2);
}

/**
 * Format turnover
 */
export function formatTurnover(turnover: number | null | undefined): string {
  return formatIndianNumber(turnover, 2);
}

/**
 * Format dividend yield
 */
export function formatDividendYield(yield_: number | null | undefined): string {
  if (yield_ === null || yield_ === undefined || isNaN(yield_)) return '-';
  return `${yield_.toFixed(2)}%`;
}

/**
 * Format EPS
 */
export function formatEPS(eps: number | null | undefined): string {
  if (eps === null || eps === undefined || isNaN(eps)) return '-';
  return `₹${eps.toFixed(2)}`;
}

/**
 * Format face value
 */
export function formatFaceValue(fv: number | null | undefined): string {
  if (fv === null || fv === undefined || isNaN(fv)) return '-';
  return `₹${fv.toFixed(0)}`;
}

/**
 * Format 52-week high/low
 */
export function format52WeekRange(high: number, low: number, current: number): string {
  if (isNaN(high) || isNaN(low) || isNaN(current)) return '-';
  const fromHigh = ((high - current) / high * 100).toFixed(1);
  const fromLow = ((current - low) / low * 100).toFixed(1);
  return `${formatPrice(low)} - ${formatPrice(high)} (${fromLow}% from low, ${fromHigh}% from high)`;
}

/**
 * Format percentage from 52-week high/low
 */
export function formatFrom52Week(current: number, high: number, low: number): { fromHigh: string; fromLow: string } {
  if (isNaN(current) || isNaN(high) || isNaN(low)) return { fromHigh: '-', fromLow: '-' };
  const fromHigh = ((high - current) / high * 100).toFixed(1);
  const fromLow = ((current - low) / low * 100).toFixed(1);
  return { fromHigh: `${fromHigh}%`, fromLow: `${fromLow}%` };
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Parse Indian number string to number
 */
export function parseIndianNumber(str: string): number {
  if (!str) return 0;
  const clean = str.replace(/[₹,\s]/g, '');
  const match = clean.match(/^([\d.]+)\s*(Cr|L|K)?$/i);
  if (!match) return parseFloat(clean) || 0;
  
  const value = parseFloat(match[1]);
  const unit = match[2]?.toUpperCase();
  
  switch (unit) {
    case 'CR': return value * 1e7;
    case 'L': return value * 1e5;
    case 'K': return value * 1e3;
    default: return value;
  }
}

/**
 * Round to significant figures
 */
export function roundToSignificantFigures(num: number, figures: number = 3): number {
  if (num === 0) return 0;
  const magnitude = Math.floor(Math.log10(Math.abs(num)));
  const factor = Math.pow(10, figures - 1 - magnitude);
  return Math.round(num * factor) / factor;
}

/**
 * Clamp number between min and max
 */
export function clamp(num: number, min: number, max: number): number {
  return Math.min(Math.max(num, min), max);
}

/**
 * Format large numbers with SI prefixes
 */
export function formatSI(num: number | null | undefined): string {
  if (num === null || num === undefined || isNaN(num)) return '-';
  
  const units = ['', 'K', 'M', 'B', 'T'];
  const tier = Math.floor(Math.log10(Math.abs(num)) / 3);
  
  if (tier === 0) return num.toString();
  
  const suffix = units[tier];
  const scale = Math.pow(10, tier * 3);
  const scaled = num / scale;
  
  return `${scaled.toFixed(1)}${suffix}`;
}

// ============================================
// EXPORT ALL
// ============================================

export default {
  formatIndianNumber,
  formatCompactNumber,
  formatNumber,
  formatInteger,
  formatVolume,
  formatINR,
  formatUSD,
  formatPrice,
  formatPriceChange,
  formatPriceChangePercent,
  formatPercent,
  formatPercentAbsolute,
  formatBasisPoints,
  formatRatio,
  formatDebtEquity,
  formatDate,
  formatDateTime,
  formatTime,
  formatRelativeTime,
  formatMarketTime,
  isMarketOpen,
  getMarketStatus,
  formatMarketCap,
  formatTurnover,
  formatDividendYield,
  formatEPS,
  formatFaceValue,
  format52WeekRange,
  formatFrom52Week,
  parseIndianNumber,
  roundToSignificantFigures,
  clamp,
  formatSI,
};