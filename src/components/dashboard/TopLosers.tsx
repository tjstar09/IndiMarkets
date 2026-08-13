/**
 * TopLosers - Table of top losing stocks
 * Shows top 5 stocks sorted by negative change percentage
 */

import { TrendingDown, ArrowUpRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WidgetCard } from './WidgetCard';
import { StockQuoteRow } from './StockQuoteRow';
import { useTrendingTop5 } from '@/services/hooks';

interface TopLosersProps {
  limit?: number;
  loading?: boolean;
}

export function TopLosers({ limit = 5, loading = false }: TopLosersProps) {
  const { data, isLoading, error, refetch } = useTrendingTop5();

  const losers = (data?.topLosers || []).slice(0, limit);

  return (
    <WidgetCard
      title="Top Losers"
      subtitle={`Top ${limit} by loss %`}
      icon={<TrendingDown size={16} className="text-red-500" />}
      loading={loading || isLoading}
      error={error?.message || null}
      action={
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="flex items-center gap-1 text-xs text-primary hover:underline disabled:opacity-50"
            title="Refresh data"
          >
            <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link
            to="/screener?sort=losers"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            View all <ArrowUpRight size={12} />
          </Link>
        </div>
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
            exchange={stock.exchange as 'NSE' | 'BSE'}
            ltp={stock.ltp}
            change={stock.change}
            changePercent={stock.changePercent}
            volume={stock.volume}
          />
        ))}
        {losers.length === 0 && !loading && !isLoading && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No live loser data available. Ensure backend server is running.
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
