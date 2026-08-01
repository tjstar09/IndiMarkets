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
