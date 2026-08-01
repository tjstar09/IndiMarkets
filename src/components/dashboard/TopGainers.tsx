/**
 * TopGainers - Table of top gaining stocks
 * Shows top N stocks sorted by positive change percentage
 */

import { TrendingUp, ArrowUpRight } from 'lucide-react';
import { WidgetCard } from './WidgetCard';
import { StockQuoteRow } from './StockQuoteRow';
import { useStockQuotes } from '@/services/hooks';
import { POPULAR_STOCKS } from '@/config/constants';
import type { StockQuote as ApiQuote } from '@/services/stockService';

interface TopGainersProps {
  limit?: number;
  loading?: boolean;
}

export function TopGainers({ limit = 10, loading = false }: TopGainersProps) {
  const { data: quotes, isLoading, error } = useStockQuotes(POPULAR_STOCKS);

  const gainers = (quotes || [])
    .filter((q: ApiQuote) => q.changePercent > 0)
    .sort((a: ApiQuote, b: ApiQuote) => b.changePercent - a.changePercent)
    .slice(0, limit);

  return (
    <WidgetCard
      title="Top Gainers"
      subtitle={`Top ${limit} by gain %`}
      icon={<TrendingUp size={16} className="text-green-500" />}
      loading={loading || isLoading}
      error={error?.message || null}
      action={
        <a
          href="/screener?sort=gainers"
          className="flex items-center gap-1 text-xs text-primary hover:underline"
        >
          View all <ArrowUpRight size={12} />
        </a>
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
        {gainers.map((stock: ApiQuote) => (
          <StockQuoteRow
            key={stock.symbol}
            symbol={stock.symbol}
            name={stock.name}
            exchange={stock.exchange as 'NSE' | 'BSE'}
            ltp={stock.ltp}
            change={stock.change}
            changePercent={stock.changePercent}
            volume={stock.volume}
          />
        ))}
        {gainers.length === 0 && !isLoading && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No gaining stocks right now
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
