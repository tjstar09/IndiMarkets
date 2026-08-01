/**
 * React Query Hooks
 * Data fetching hooks with caching
 */

import { useQuery } from '@tanstack/react-query';
import {
  getQuote,
  getQuotes,
  getHistory,
  getFundamentals,
  searchStocks,
  getIndices,
} from './stockService';
import { getGeneralNews } from './newsService';

export function useStockQuote(symbol: string, enabled = true) {
  return useQuery({
    queryKey: ['quote', symbol],
    queryFn: () => getQuote(symbol),
    enabled,
    staleTime: 60_000,       // 1 min
    refetchInterval: 30_000,  // 30 sec during market hours
  });
}

export function useStockQuotes(symbols: string[], enabled = true) {
  return useQuery({
    queryKey: ['quotes', symbols],
    queryFn: () => getQuotes(symbols),
    enabled: enabled && symbols.length > 0,
    staleTime: 60_000,
    refetchInterval: 30_000,
  });
}

export function useStockHistory(
  symbol: string,
  interval = '1d',
  range = '1y',
  enabled = true
) {
  return useQuery({
    queryKey: ['history', symbol, interval, range],
    queryFn: () => getHistory(symbol, interval, range),
    enabled,
    staleTime: 300_000, // 5 min for historical
  });
}

export function useStockFundamentals(symbol: string, enabled = true) {
  return useQuery({
    queryKey: ['fundamentals', symbol],
    queryFn: () => getFundamentals(symbol),
    enabled,
    staleTime: 600_000, // 10 min
  });
}

export function useStockSearch(query: string, enabled = true) {
  return useQuery({
    queryKey: ['search', query],
    queryFn: () => searchStocks(query),
    enabled: enabled && query.length >= 2,
    staleTime: 300_000,
  });
}

export function useIndices(enabled = true) {
  return useQuery({
    queryKey: ['indices'],
    queryFn: getIndices,
    enabled,
    staleTime: 60_000,
    refetchInterval: 30_000,
  });
}

export function useNews(enabled = true) {
  return useQuery({
    queryKey: ['news'],
    queryFn: getGeneralNews,
    enabled,
    staleTime: 300_000, // 5 min
  });
}
