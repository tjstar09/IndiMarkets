/**
 * React Query Hooks
 * Conservative data fetching — mock data is primary, live data is bonus
 */

import { useQuery } from '@tanstack/react-query';
import {
  getQuote,
  getQuotes,
  getHistory,
  getFundamentals,
  searchStocks,
  getIndices,
  getHeatmap,
  getIpoCalendar,
} from './stockService';
import { getGeneralNews } from './newsService';
import { runScreener } from './screenerService';
import type { ScreenerFilter } from '@/types/stock';

export function useStockQuote(symbol: string, enabled = true) {
  return useQuery({
    queryKey: ['quote', symbol],
    queryFn: () => getQuote(symbol),
    enabled,
    staleTime: 300_000,    // 5 min — don't refetch often
    retry: false,
  });
}

export function useStockQuotes(symbols: string[], enabled = true) {
  return useQuery({
    queryKey: ['quotes', symbols.join(',')],
    queryFn: () => getQuotes(symbols),
    enabled: enabled && symbols.length > 0,
    staleTime: 300_000,    // 5 min
    retry: false,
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
    staleTime: 600_000, // 10 min for historical
    retry: false,
  });
}

export function useStockFundamentals(symbol: string, enabled = true) {
  return useQuery({
    queryKey: ['fundamentals', symbol],
    queryFn: () => getFundamentals(symbol),
    enabled,
    staleTime: 600_000, // 10 min
    retry: false,
  });
}

export function useStockSearch(query: string, enabled = true) {
  return useQuery({
    queryKey: ['search', query],
    queryFn: () => searchStocks(query),
    enabled: enabled && query.length >= 2,
    staleTime: 600_000, // 10 min
    retry: false,
  });
}

export function useIndices(enabled = true) {
  return useQuery({
    queryKey: ['indices'],
    queryFn: getIndices,
    enabled,
    staleTime: 300_000, // 5 min
    retry: false,
  });
}

export function useNews(enabled = true) {
  return useQuery({
    queryKey: ['news'],
    queryFn: getGeneralNews,
    enabled,
    staleTime: 600_000, // 10 min
    retry: false,
  });
}

export function useScreenerQuery(filters: ScreenerFilter, enabled = true) {
  return useQuery({
    queryKey: ['screener', JSON.stringify(filters)],
    queryFn: () => runScreener(filters),
    enabled,
    staleTime: 600_000, // 10 min
    retry: false,
  });
}

export function useHeatmap(enabled = true) {
  return useQuery({
    queryKey: ['heatmap'],
    queryFn: getHeatmap,
    enabled,
    staleTime: 300_000,
    retry: false,
  });
}

export function useIpoCalendar(exchange = 'NSE', enabled = true) {
  return useQuery({
    queryKey: ['ipoCalendar', exchange],
    queryFn: () => getIpoCalendar(exchange),
    enabled,
    staleTime: 600_000,
    retry: false,
  });
}
