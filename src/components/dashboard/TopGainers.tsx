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

export function TopGainers({ limit = 10, loading = false }: TopGainersProps) {
  const { data: quotes, isLoading, error } = useStockQuotes(POPULAR_STOCKS);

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

  const gainers = apiGainers.slice(0, limit);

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
            No live gainer data available. Ensure backend server is running.
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
