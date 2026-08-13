/**
 * Stock Service
 * API calls for stock data
 */

import api from './api';

export interface StockQuote {
  symbol: string;
  name: string;
  exchange: string;
  ltp: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  volume: number;
  marketCap: number;
  pe: number;
  pb: number;
  week52High: number;
  week52Low: number;
  dividendYield: number;
  beta: number;
}

export interface StockFundamentals {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  description: string;
  marketCap: number;
  pe: number;
  pb: number;
  roe: number;
  roce: number;
  dividendYield: number;
  debtToEquity: number;
  revenue: number;
  profit: number;
  eps: number;
  bookValue: number;
  priceToSales: number;
  enterpriseValue: number;
  pegRatio: number;
  week52High: number;
  week52Low: number;
  avgVolume: number;
  beta: number;
  exDividendDate: number;
  payoutRatio: number;
  freeCashflow: number;
  operatingCashflow: number;
}

export interface HistoricalCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

export interface IndexData {
  symbol: string;
  name: string;
  ltp: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  volume: number;
}

export async function getQuote(symbol: string): Promise<StockQuote> {
  const { data } = await api.get(`/stock/quote?symbol=${encodeURIComponent(symbol)}`);
  return data;
}

export async function getQuotes(symbols: string[]): Promise<StockQuote[]> {
  const { data } = await api.get(`/stock/quotes?symbols=${symbols.join(',')}`);
  return data;
}

export async function getHistory(
  symbol: string,
  interval = '1d',
  range = '1y'
): Promise<{ candles: HistoricalCandle[]; meta: Record<string, unknown> }> {
  const { data } = await api.get(
    `/stock/history?symbol=${encodeURIComponent(symbol)}&interval=${interval}&range=${range}`
  );
  return data;
}

export async function getFundamentals(symbol: string): Promise<StockFundamentals> {
  const { data } = await api.get(`/stock/fundamentals?symbol=${encodeURIComponent(symbol)}`);
  return data;
}

export async function searchStocks(query: string): Promise<SearchResult[]> {
  const { data } = await api.get(`/stock/search?q=${encodeURIComponent(query)}`);
  return data;
}

export async function getIndices(): Promise<IndexData[]> {
  const { data } = await api.get('/indices');
  return data;
}

export interface HeatmapStock {
  symbol: string;
  name: string;
  sector: string;
  marketCap: number;
  changePercent: number;
  ltp: number;
}

export interface SectorHeatmap {
  name: string;
  sector: string;
  changePercent: number;
  changePct: number;
  marketCap: number;
  stocksCount: number;
  advanceCount: number;
  declineCount: number;
  unchangedCount: number;
  topGainer?: { symbol: string; changePct: number };
  topLoser?: { symbol: string; changePct: number };
  stocks: HeatmapStock[];
}

export interface IPOItem {
  id: string;
  name: string;
  symbol: string;
  exchange: 'NSE' | 'BSE';
  priceBandLow: number;
  priceBandHigh: number;
  lotSize: number;
  issueSize: number;
  issueSizeUnit: string;
  openDate: number;
  closeDate: number;
  allotmentDate: number;
  listingDate: number;
  status: 'upcoming' | 'open' | 'closed' | 'listed' | 'cancelled';
  gmp: number;
  subscription: number;
  sector: string;
  companyDescription: string;
  minInvestment: number;
  maxInvestment: number;
}

export async function getHeatmap(): Promise<SectorHeatmap[]> {
  const { data } = await api.get('/heatmap');
  return data;
}

export async function getIpoCalendar(): Promise<IPOItem[]> {
  const { data } = await api.get('/ipo');
  return data;
}

export interface TrendingTop5 {
  topGainers: StockQuote[];
  topLosers: StockQuote[];
  timestamp: number;
}

export async function getTrendingTop5(): Promise<TrendingTop5> {
  const { data } = await api.get('/trending/top5');
  return data;
}

export interface UsageStats {
  total: number;
  byEndpoint: Record<string, number>;
  byDay: Record<string, number>;
  limit: number;
  remaining: number;
  reset: string;
  lastReset: string;
}

export async function getUsageStats(): Promise<UsageStats> {
  const { data } = await api.get('/usage');
  return data;
}
