/**
 * TopGainers - Table of top gaining stocks
 * Shows top N stocks sorted by positive change percentage
 */

import { TrendingUp, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WidgetCard } from './WidgetCard';
import { StockQuoteRow } from './StockQuoteRow';
import { useStockQuotes } from '@/services/hooks';
import { POPULAR_STOCKS } from '@/config/constants';
import type { StockQuote as ApiQuote } from '@/services/stockService';
import type { StockQuote } from '@/types/dashboard';

interface TopGainersProps {
  limit?: number;
  loading?: boolean;
}

// Mock data fallback when API is unavailable
const MOCK_GAINERS: StockQuote[] = [
  { symbol: 'ADANIENT', name: 'Adani Enterprises', exchange: 'NSE', ltp: 3245.80, change: 156.30, changePct: 5.06, high: 3280, low: 3100, open: 3120, prevClose: 3089.50, volume: 12500000, timestamp: Date.now() },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', exchange: 'NSE', ltp: 7890.45, change: 234.60, changePct: 3.07, high: 7920, low: 7680, open: 7700, prevClose: 7655.85, volume: 8900000, timestamp: Date.now() },
  { symbol: 'TATASTEEL', name: 'Tata Steel', exchange: 'NSE', ltp: 167.85, change: 4.70, changePct: 2.88, high: 169.50, low: 163.20, open: 164, prevClose: 163.15, volume: 25600000, timestamp: Date.now() },
  { symbol: 'HCLTECH', name: 'HCL Technologies', exchange: 'NSE', ltp: 1789.30, change: 42.15, changePct: 2.41, high: 1798, low: 1750, open: 1755, prevClose: 1747.15, volume: 6700000, timestamp: Date.now() },
  { symbol: 'TATAMOTORS', name: 'Tata Motors', exchange: 'NSE', ltp: 987.60, change: 21.45, changePct: 2.22, high: 995, low: 968, open: 970, prevClose: 966.15, volume: 18900000, timestamp: Date.now() },
  { symbol: 'SUNPHARMA', name: 'Sun Pharma', exchange: 'NSE', ltp: 1654.20, change: 32.80, changePct: 2.02, high: 1665, low: 1625, open: 1630, prevClose: 1621.40, volume: 5400000, timestamp: Date.now() },
  { symbol: 'WIPRO', name: 'Wipro Ltd', exchange: 'NSE', ltp: 567.40, change: 10.25, changePct: 1.84, high: 572, low: 558, open: 560, prevClose: 557.15, volume: 9200000, timestamp: Date.now() },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', exchange: 'NSE', ltp: 1567.90, change: 25.60, changePct: 1.66, high: 1575, low: 1545, open: 1550, prevClose: 1542.30, volume: 7800000, timestamp: Date.now() },
  { symbol: 'INFY', name: 'Infosys Ltd', exchange: 'NSE', ltp: 1876.50, change: 28.40, changePct: 1.54, high: 1885, low: 1850, open: 1855, prevClose: 1848.10, volume: 11200000, timestamp: Date.now() },
  { symbol: 'TECHM', name: 'Tech Mahindra', exchange: 'NSE', ltp: 1432.75, change: 18.90, changePct: 1.34, high: 1440, low: 1415, open: 1418, prevClose: 1413.85, volume: 4500000, timestamp: Date.now() },
];

export function TopGainers({ limit = 10, loading = false }: TopGainersProps) {
  const { data: quotes, isLoading, error } = useStockQuotes(POPULAR_STOCKS);

  // Use API data if available and has gainers, otherwise fall back to mock
  const apiGainers = (quotes || [])
    .filter((q: ApiQuote) => q.changePercent > 0)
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
    .sort((a, b) => b.changePct - a.changePct);

  const gainers = apiGainers.length > 0
    ? apiGainers.slice(0, limit)
    : MOCK_GAINERS.slice(0, limit);

  return (
    <WidgetCard
      title="Top Gainers"
      subtitle={`Top ${limit} by gain %`}
      icon={<TrendingUp size={16} className="text-green-500" />}
      loading={loading || isLoading}
      error={error?.message || null}
      action={
        <Link
          to="/screener?sort=gainers"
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
        {gainers.map((stock) => (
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
        {gainers.length === 0 && !loading && !isLoading && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No data available
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
