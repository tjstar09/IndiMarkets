/**
 * TopLosers - Table of top losing stocks
 * Shows top N stocks sorted by negative change percentage
 */

import { TrendingDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WidgetCard } from './WidgetCard';
import { StockQuoteRow } from './StockQuoteRow';
import { useStockQuotes } from '@/services/hooks';
import { POPULAR_STOCKS } from '@/config/constants';
import type { StockQuote as ApiQuote } from '@/services/stockService';
import type { StockQuote } from '@/types/dashboard';

interface TopLosersProps {
  limit?: number;
  loading?: boolean;
}

// Mock data fallback when API is unavailable
const MOCK_LOSERS: StockQuote[] = [
  { symbol: 'ADANIPORTS', name: 'Adani Ports', exchange: 'NSE', ltp: 1123.45, change: -78.90, changePct: -6.56, high: 1210, low: 1118, open: 1200, prevClose: 1202.35, volume: 15600000, timestamp: Date.now() },
  { symbol: 'ULTRACEMCO', name: 'UltraTech Cement', exchange: 'NSE', ltp: 9876.30, change: -456.20, changePct: -4.42, high: 10400, low: 9850, open: 10350, prevClose: 10332.50, volume: 2300000, timestamp: Date.now() },
  { symbol: 'NTPC', name: 'NTPC Ltd', exchange: 'NSE', ltp: 345.60, change: -12.80, changePct: -3.58, high: 362, low: 343, open: 360, prevClose: 358.40, volume: 22100000, timestamp: Date.now() },
  { symbol: 'POWERGRID', name: 'Power Grid Corp', exchange: 'NSE', ltp: 278.90, change: -8.45, changePct: -2.95, high: 290, low: 277, open: 288, prevClose: 287.35, volume: 16800000, timestamp: Date.now() },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corp', exchange: 'NSE', ltp: 234.15, change: -6.30, changePct: -2.62, high: 242, low: 232, open: 240, prevClose: 240.45, volume: 19500000, timestamp: Date.now() },
  { symbol: 'COALINDIA', name: 'Coal India', exchange: 'NSE', ltp: 456.70, change: -11.20, changePct: -2.39, high: 470, low: 454, open: 468, prevClose: 467.90, volume: 12400000, timestamp: Date.now() },
  { symbol: 'DRREDDY', name: "Dr. Reddy's Labs", exchange: 'NSE', ltp: 5678.90, change: -123.40, changePct: -2.13, high: 5820, low: 5660, open: 5800, prevClose: 5802.30, volume: 1800000, timestamp: Date.now() },
  { symbol: 'CIPLA', name: 'Cipla Ltd', exchange: 'NSE', ltp: 1456.30, change: -28.70, changePct: -1.93, high: 1490, low: 1450, open: 1485, prevClose: 1485.00, volume: 3900000, timestamp: Date.now() },
  { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals', exchange: 'NSE', ltp: 6234.50, change: -112.80, changePct: -1.78, high: 6370, low: 6220, open: 6350, prevClose: 6347.30, volume: 1200000, timestamp: Date.now() },
  { symbol: 'BRITANNIA', name: 'Britannia Industries', exchange: 'NSE', ltp: 5123.40, change: -89.60, changePct: -1.72, high: 5230, low: 5110, open: 5220, prevClose: 5213.00, volume: 900000, timestamp: Date.now() },
];

export function TopLosers({ limit = 10, loading = false }: TopLosersProps) {
  const { data: quotes, isLoading, error } = useStockQuotes(POPULAR_STOCKS);

  // Use API data if available and has losers, otherwise fall back to mock
  const apiLosers = (quotes || [])
    .filter((q: ApiQuote) => q.changePercent < 0)
    .map((q: ApiQuote): StockQuote => ({
      symbol: q.symbol,
      name: q.name,
      exchange: (q.exchange === 'BSE' ? 'BSE' : 'NSE') as 'NSE' | 'BSE',
      ltp: q.ltp,
      change: q.change,
      changePct: q.changePercent,
      high: q.high,
      low: q.low,
      open: q.open,
      prevClose: q.prevClose,
      volume: q.volume,
      timestamp: Date.now(),
    }))
    .sort((a, b) => a.changePct - b.changePct);

  const losers = apiLosers.length > 0
    ? apiLosers.slice(0, limit)
    : MOCK_LOSERS.slice(0, limit);

  return (
    <WidgetCard
      title="Top Losers"
      subtitle={`Top ${limit} by loss %`}
      icon={<TrendingDown size={16} className="text-red-500" />}
      loading={loading || isLoading}
      error={error?.message || null}
      action={
        <Link
          to="/screener?sort=losers"
          className="flex items-center gap-1 text-xs text-primary hover:underline"
        >
          View all <ArrowUpRight size={12} />
        </Link>
      }
      skeletonType="table"
      maxHeight="400px"
    >
      <div>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
          <span className="text-xs font-medium text-muted-foreground w-1/3">Stock</span>
          <span className="text-xs font-medium text-muted-foreground text-right w-1/3">LTP</span>
          <span className="text-xs font-medium text-muted-foreground text-right w-1/3">Change</span>
        </div>
        {/* Rows */}
        {losers.map((stock) => (
          <StockQuoteRow
            key={stock.symbol}
            symbol={stock.symbol}
            name={stock.name}
            exchange={stock.exchange}
            ltp={stock.ltp}
            change={stock.change}
            changePercent={stock.changePct}
            volume={'volume' in stock ? stock.volume : undefined}
          />
        ))}
        {losers.length === 0 && !loading && !isLoading && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No data available
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
